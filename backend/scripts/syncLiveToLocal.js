const mongoose = require('mongoose');

const LIVE_BASE = 'https://matruka.onrender.com/api/v1/public';
const LOCAL_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/matruka';

async function fetchJson(path) {
  const res = await fetch(`${LIVE_BASE}${path}`);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${path}`);
  }
  const json = await res.json();
  return json.data;
}

function toObjectIdIfValid(val) {
  if (val && typeof val === 'string' && /^[a-f\d]{24}$/i.test(val)) {
    return new mongoose.Types.ObjectId(val);
  }
  return val;
}

function normalizeDoc(doc) {
  if (!doc || typeof doc !== 'object') return doc;
  const copy = { ...doc };
  if (copy._id) copy._id = toObjectIdIfValid(copy._id);
  for (const key of ['category', 'categoryId', 'album', 'albumId', 'parentId']) {
    if (copy[key] && typeof copy[key] === 'object' && copy[key]._id) {
      copy[key] = toObjectIdIfValid(copy[key]._id);
    } else if (typeof copy[key] === 'string') {
      copy[key] = toObjectIdIfValid(copy[key]);
    }
  }
  return copy;
}

async function replaceCollection(db, name, docs) {
  if (!Array.isArray(docs) || docs.length === 0) {
    console.log(`- ${name}: skipped (0 live records)`);
    return;
  }
  const col = db.collection(name);
  await col.deleteMany({});
  await col.insertMany(docs.map(normalizeDoc), { ordered: false });
  console.log(`+ ${name}: synced ${docs.length} records`);
}

async function run() {
  await mongoose.connect(LOCAL_URI);
  const db = mongoose.connection.db;
  console.log('Connected to local MongoDB:', LOCAL_URI);

  const [
    homeData,
    settings,
    navigation,
    doctors,
    servicesData,
    facilities,
    blogsData,
    galleryData,
    testimonials,
    faqs,
    videos,
    hospitalLocations,
  ] = await Promise.all([
    fetchJson('/home-data'),
    fetchJson('/settings'),
    fetchJson('/navigation'),
    fetchJson('/doctors'),
    fetchJson('/services'),
    fetchJson('/facilities'),
    fetchJson('/blogs?limit=100'),
    fetchJson('/gallery'),
    fetchJson('/testimonials'),
    fetchJson('/faqs'),
    fetchJson('/videos').catch(() => []),
    fetchJson('/hospital-locations').catch(() => []),
  ]);

  if (settings) {
    await replaceCollection(db, 'settings', [settings]);
  }
  if (homeData?.sections) {
    await replaceCollection(db, 'homepagesections', homeData.sections);
  }
  if (homeData?.banners) {
    await replaceCollection(db, 'banners', homeData.banners);
  }
  await replaceCollection(db, 'doctors', doctors);
  if (servicesData?.categories) {
    await replaceCollection(db, 'servicecategories', servicesData.categories);
  }
  if (servicesData?.services) {
    await replaceCollection(db, 'services', servicesData.services);
  }
  await replaceCollection(db, 'facilities', facilities);
  if (blogsData?.categories) {
    await replaceCollection(db, 'blogcategories', blogsData.categories);
  }
  if (blogsData?.blogs) {
    await replaceCollection(db, 'blogs', blogsData.blogs);
  }
  if (galleryData?.albums) {
    await replaceCollection(db, 'galleryalbums', galleryData.albums);
  }
  if (galleryData?.items) {
    await replaceCollection(db, 'galleryitems', galleryData.items);
  }
  await replaceCollection(db, 'testimonials', testimonials);
  await replaceCollection(db, 'faqs', faqs);
  await replaceCollection(db, 'videos', videos);
  await replaceCollection(db, 'hospitallocations', hospitalLocations);

  // Merge header + footer menus by _id
  const menuMap = new Map();
  for (const m of [...(navigation?.headerMenus || []), ...(navigation?.footerMenus || [])]) {
    if (m && m._id) menuMap.set(String(m._id), m);
  }
  if (menuMap.size > 0) {
    await replaceCollection(db, 'menuitems', Array.from(menuMap.values()));
  }

  // Sync known pages
  const pageDocs = [];
  for (const slug of ['about', 'privacy-policy', 'terms', 'contact']) {
    try {
      const p = await fetchJson(`/pages/${slug}`);
      if (p) pageDocs.push(p);
    } catch (_) {}
  }
  if (pageDocs.length > 0) {
    await replaceCollection(db, 'pages', pageDocs);
  }

  console.log('Sync complete!');
  process.exit(0);
}

run().catch((err) => {
  console.error('Sync failed:', err);
  process.exit(1);
});
