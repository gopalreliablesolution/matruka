const mongoose = require('mongoose');

const pageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    heroTitle: { type: String, default: '' },
    heroSubtitle: { type: String, default: '' },
    content: { type: String, default: '' },
    sections: [
      {
        title: { type: String, default: '' },
        subtitle: { type: String, default: '' },
        content: { type: String, default: '' },
        imageUrl: { type: String, default: '' },
        sortOrder: { type: Number, default: 0 },
      },
    ],
    aboutConfig: {
      type: {
        badgeText: { type: String },
        visionHeading: { type: String },
        highlights: [
          {
            title: { type: String },
            description: { type: String },
          },
        ],
        promiseTitle: { type: String },
        promiseItems: [{ type: String }],
        promiseButtonText: { type: String },
        promiseButtonUrl: { type: String },
      },
      default: undefined,
    },
    isPublished: { type: Boolean, default: true },
    seoTitle: { type: String, default: '' },
    seoDescription: { type: String, default: '' },
  },
  { timestamps: true }
);


module.exports = mongoose.model('Page', pageSchema);

