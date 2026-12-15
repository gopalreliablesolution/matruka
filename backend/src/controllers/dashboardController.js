const Doctor = require('../models/Doctor');
const { Service } = require('../models/Service');
const Facility = require('../models/Facility');
const { Blog } = require('../models/Blog');
const { GalleryAlbum, GalleryItem } = require('../models/GalleryAlbum');
const Testimonial = require('../models/Testimonial');
const FAQ = require('../models/FAQ');
const Media = require('../models/Media');
const ActivityLog = require('../models/ActivityLog');
const Appointment = require('../models/Appointment');
const Video = require('../models/Video');

// Short-lived in-memory cache for dashboard stats (15s TTL)
let cachedStats = null;
let cachedAt = 0;
const STATS_CACHE_TTL_MS = 15000;

exports.getStats = async (req, res) => {
  try {
    const now = Date.now();
    if (cachedStats && now - cachedAt < STATS_CACHE_TTL_MS && !req.query.refresh) {
      return res.json({ success: true, data: cachedStats });
    }

    const [
      doctorAgg,
      serviceAgg,
      blogAgg,
      appointmentAgg,
      facilitiesTotal,
      albumsTotal,
      galleryItemsTotal,
      testimonialsTotal,
      faqsTotal,
      mediaTotal,
      videosTotal,
      recentActivity,
      recentAppointments,
    ] = await Promise.all([
      Doctor.aggregate([
        { $group: { _id: null, total: { $sum: 1 }, published: { $sum: { $cond: ['$isPublished', 1, 0] } } } },
      ]),
      Service.aggregate([
        { $group: { _id: null, total: { $sum: 1 }, published: { $sum: { $cond: ['$isPublished', 1, 0] } } } },
      ]),
      Blog.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            published: { $sum: { $cond: [{ $eq: ['$status', 'published'] }, 1, 0] } },
            draft: { $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] } },
          },
        },
      ]),
      Appointment.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            pending: { $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] } },
          },
        },
      ]),
      Facility.estimatedDocumentCount(),
      GalleryAlbum.estimatedDocumentCount(),
      GalleryItem.estimatedDocumentCount(),
      Testimonial.estimatedDocumentCount(),
      FAQ.estimatedDocumentCount(),
      Media.estimatedDocumentCount(),
      Video.estimatedDocumentCount(),
      ActivityLog.find()
        .select('userName action module description timestamp')
        .sort({ timestamp: -1 })
        .limit(10)
        .lean(),
      Appointment.find()
        .select('patientName phone department status preferredDate createdAt')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    const d = doctorAgg[0] || { total: 0, published: 0 };
    const s = serviceAgg[0] || { total: 0, published: 0 };
    const b = blogAgg[0] || { total: 0, published: 0, draft: 0 };
    const a = appointmentAgg[0] || { total: 0, pending: 0 };

    const data = {
      counts: {
        doctors: { total: d.total, published: d.published },
        services: { total: s.total, published: s.published },
        facilities: { total: facilitiesTotal },
        blogs: { total: b.total, published: b.published, draft: b.draft },
        gallery: { albums: albumsTotal, items: galleryItemsTotal },
        testimonials: { total: testimonialsTotal },
        faqs: { total: faqsTotal },
        media: { total: mediaTotal },
        appointments: { total: a.total, pending: a.pending },
        videos: { total: videosTotal },
      },
      recentActivity,
      recentAppointments,
    };

    cachedStats = data;
    cachedAt = now;

    res.json({ success: true, data });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ success: false, error: 'Failed to retrieve dashboard stats' });
  }
};
