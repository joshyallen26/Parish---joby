import connectDB from './db';
import {
  WebsiteSettings,
  Banner,
  WorshipSchedule,
  Ministry,
  Leadership,
  Event,
  Announcement,
  Message,
  BibleReflection,
  GalleryAlbum,
  GalleryItem,
  Newsletter,
  ParishForm,
  CalendarEvent,
  LiveStream,
  Page,
} from '@/models';

const DEFAULT_SETTINGS = {
  parishName: 'Bahrain Mar Thoma Parish',
  subtitle: 'Kingdom of Bahrain',
  logoUrl: '',
  address: 'Building 45, Road 1901, Block 319, Manama, Kingdom of Bahrain',
  phone: '+973 1700 0000',
  email: 'parish@bahrainmarthomaparish.org',
  googleMapsEmbedUrl: '',
  googleMapsLink: 'https://maps.google.com/?q=Manama+Bahrain',
  facebookUrl: '',
  youtubeUrl: '',
  instagramUrl: '',
  footerIntro:
    'A vibrant Christian community in the Kingdom of Bahrain rooted in the faith, worship, and witness of the Mar Thoma Syrian Church.',
  copyrightText: 'Bahrain Mar Thoma Parish. All rights reserved.',
  welcomeTitle: 'Welcome to Our Parish',
  welcomeMessage:
    'We are a welcoming community of believers gathered in the Kingdom of Bahrain, united in liturgy, fellowship, and service to God and our neighbours.',
  welcomeImageUrl: '',
  aboutSummary:
    'Bahrain Mar Thoma Parish serves the spiritual and community needs of Mar Thoma families across the Kingdom of Bahrain.',
  historySummary:
    'Established decades ago by faithful pioneers, our parish has grown into a vibrant spiritual home nurturing generations in faith and service.',
  aboutImageUrl: '',
};

function serialize(data) {
  return JSON.parse(JSON.stringify(data));
}

export async function getWebsiteSettings() {
  try {
    await connectDB();
    const settings = await WebsiteSettings.findOne({ key: 'main' }).lean();
    return serialize({ ...DEFAULT_SETTINGS, ...(settings || {}) });
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function getHomePageData() {
  try {
    await connectDB();
    const now = new Date();

    const [
      settingsDoc,
      banners,
      schedules,
      ministries,
      vicarMessage,
      vicarProfile,
      upcomingEvents,
      announcements,
      latestReflection,
      galleryItems,
    ] = await Promise.all([
      WebsiteSettings.findOne({ key: 'main' }).lean(),
      Banner.find({ isActive: true }).sort({ order: 1, createdAt: -1 }).lean(),
      WorshipSchedule.find({ isPublished: true }).sort({ order: 1 }).lean(),
      Ministry.find({ isPublished: true, isFeatured: true }).sort({ order: 1 }).limit(6).lean(),
      Message.findOne({ isPublished: true, category: 'vicar_message' }).sort({ date: -1 }).lean(),
      Leadership.findOne({ isPublished: true, category: 'vicar' }).sort({ order: 1 }).lean(),
      Event.find({ isPublished: true, date: { $gte: new Date(now.setHours(0, 0, 0, 0)) } })
        .sort({ date: 1 })
        .limit(3)
        .lean(),
      Announcement.find({
        isPublished: true,
        $or: [{ expiryDate: null }, { expiryDate: { $gte: new Date() } }],
      })
        .sort({ priority: -1, publishDate: -1 })
        .limit(4)
        .lean(),
      BibleReflection.findOne({ isPublished: true }).sort({ date: -1 }).lean(),
      GalleryItem.find({ isPublished: true, type: 'image' }).sort({ createdAt: -1 }).limit(6).lean(),
    ]);

    return serialize({
      settings: { ...DEFAULT_SETTINGS, ...(settingsDoc || {}) },
      banners,
      schedules,
      ministries,
      vicarMessage,
      vicarProfile,
      upcomingEvents,
      announcements,
      latestReflection,
      galleryItems,
    });
  } catch {
    return {
      settings: DEFAULT_SETTINGS,
      banners: [],
      schedules: [],
      ministries: [],
      vicarMessage: null,
      vicarProfile: null,
      upcomingEvents: [],
      announcements: [],
      latestReflection: null,
      galleryItems: [],
    };
  }
}

export async function getPageBySlug(slug) {
  try {
    await connectDB();
    const page = await Page.findOne({ slug, isPublished: true }).lean();
    return page ? serialize(page) : null;
  } catch {
    return null;
  }
}

export async function getLeadershipList(category = null) {
  try {
    await connectDB();
    const query = { isPublished: true };
    if (category) query.category = category;
    const items = await Leadership.find(query).sort({ order: 1, name: 1 }).lean();
    return serialize(items);
  } catch {
    return [];
  }
}

export async function getMinistriesList() {
  try {
    await connectDB();
    const items = await Ministry.find({ isPublished: true }).sort({ order: 1, name: 1 }).lean();
    return serialize(items);
  } catch {
    return [];
  }
}

export async function getMinistryBySlug(slug) {
  try {
    await connectDB();
    const ministry = await Ministry.findOne({ slug, isPublished: true }).lean();
    if (!ministry) return null;

    const [leaders, events] = await Promise.all([
      Leadership.find({ ministry: ministry._id, isPublished: true }).sort({ order: 1 }).lean(),
      Event.find({ ministry: ministry._id, isPublished: true }).sort({ date: -1 }).limit(6).lean(),
    ]);

    return serialize({ ministry, leaders, events });
  } catch {
    return null;
  }
}

export async function getEventsList() {
  try {
    await connectDB();
    const items = await Event.find({ isPublished: true })
      .populate('ministry', 'name slug')
      .sort({ date: -1 })
      .lean();
    return serialize(items);
  } catch {
    return [];
  }
}

export async function getEventBySlug(slug) {
  try {
    await connectDB();
    const event = await Event.findOne({ slug, isPublished: true })
      .populate('ministry', 'name slug')
      .lean();
    return event ? serialize(event) : null;
  } catch {
    return null;
  }
}

export async function getGalleryData() {
  try {
    await connectDB();
    const [albums, items] = await Promise.all([
      GalleryAlbum.find({ isPublished: true }).sort({ eventDate: -1 }).lean(),
      GalleryItem.find({ isPublished: true }).populate('album', 'title slug').sort({ order: 1, createdAt: -1 }).lean(),
    ]);
    return serialize({ albums, items });
  } catch {
    return { albums: [], items: [] };
  }
}

export async function getMessagesList() {
  try {
    await connectDB();
    const items = await Message.find({ isPublished: true }).sort({ date: -1 }).lean();
    return serialize(items);
  } catch {
    return [];
  }
}

export async function getReflectionsList() {
  try {
    await connectDB();
    const items = await BibleReflection.find({ isPublished: true }).sort({ date: -1 }).lean();
    return serialize(items);
  } catch {
    return [];
  }
}

export async function getNewslettersList() {
  try {
    await connectDB();
    const items = await Newsletter.find({ isPublished: true }).sort({ publishDate: -1 }).lean();
    return serialize(items);
  } catch {
    return [];
  }
}

export async function getParishFormsList() {
  try {
    await connectDB();
    const items = await ParishForm.find({ isPublished: true }).sort({ category: 1, createdAt: -1 }).lean();
    return serialize(items);
  } catch {
    return [];
  }
}

export async function getCalendarEventsList() {
  try {
    await connectDB();
    const items = await CalendarEvent.find({ isPublished: true }).sort({ date: 1 }).lean();
    return serialize(items);
  } catch {
    return [];
  }
}

export async function getLiveStreamsData() {
  try {
    await connectDB();
    const items = await LiveStream.find({ isPublished: true }).sort({ isLive: -1, scheduledDate: -1 }).lean();
    return serialize(items);
  } catch {
    return [];
  }
}
