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
  NavigationItem,
} from '@/models';

export const DEFAULT_NAV_ITEMS = [
  { label: 'Home', href: '/', type: 'link', order: 1, isEnabled: true, children: [] },
  {
    label: 'About',
    href: '/about',
    type: 'dropdown',
    order: 2,
    isEnabled: true,
    children: [
      { label: 'About Our Parish', href: '/about', order: 1, isEnabled: true },
      { label: 'Parish History', href: '/about#history', order: 2, isEnabled: true },
      { label: 'Vicar', href: '/leadership?category=vicar', order: 3, isEnabled: true },
      { label: 'Assistant Vicar', href: '/leadership?category=assistant_vicar', order: 4, isEnabled: true },
      { label: 'Bishops', href: '/leadership?category=bishops', order: 5, isEnabled: true },
      { label: 'Office Bearers', href: '/leadership?category=office_bearers', order: 6, isEnabled: true },
    ],
  },
  {
    label: 'Ministries',
    href: '/ministries',
    type: 'dropdown',
    order: 3,
    isEnabled: true,
    children: [
      { label: 'Yuvajana Sakhyam', href: '/ministries/yuvajana-sakhyam', order: 1, isEnabled: true },
      { label: 'Sunday School', href: '/ministries/sunday-school', order: 2, isEnabled: true },
      { label: 'Sevika Sangham', href: '/ministries/sevika-sangham', order: 3, isEnabled: true },
      { label: 'Edavaka Mission', href: '/ministries/edavaka-mission', order: 4, isEnabled: true },
      { label: 'Choir', href: '/ministries/choir', order: 5, isEnabled: true },
      { label: 'Senior Citizens', href: '/ministries/senior-citizens', order: 6, isEnabled: true },
    ],
  },
  { label: 'Word of God', href: '/word-of-god', type: 'link', order: 4, isEnabled: true, children: [] },
  { label: 'Events', href: '/events', type: 'link', order: 5, isEnabled: true, children: [] },
  { label: 'Gallery', href: '/gallery', type: 'link', order: 6, isEnabled: true, children: [] },
  {
    label: 'Member Zone',
    href: '/newsletters',
    type: 'dropdown',
    order: 7,
    isEnabled: true,
    children: [
      { label: 'Parish Newsletters', href: '/newsletters', order: 1, isEnabled: true },
      { label: 'Parish Forms', href: '/parish-forms', order: 2, isEnabled: true },
      { label: 'Upcoming Church Calendar', href: '/church-calendar', order: 3, isEnabled: true },
      { label: 'Member Directory', href: '/member-directory', order: 4, isEnabled: true },
    ],
  },
  { label: 'Contact', href: '/contact', type: 'link', order: 8, isEnabled: true, children: [] },
];

const DEFAULT_SETTINGS = {
  parishName: 'Bahrain Mar Thoma Parish',
  subtitle: 'Kingdom of Bahrain',
  logoUrl: '',
  address: 'Building 45, Road 1901, Block 319, Manama, Kingdom of Bahrain',
  phone: '+973 1700 0000',
  alternatePhone: '',
  email: 'parish@bahrainmarthomaparish.org',
  officeHours: '',
  tickerEnabled: true,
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

export async function getNavigationItems() {
  try {
    await connectDB();
    const docs = await NavigationItem.find({ isEnabled: true }).sort({ order: 1, createdAt: 1 }).lean();
    if (!docs || docs.length === 0) {
      return DEFAULT_NAV_ITEMS;
    }
    return serialize(
      docs.map((item) => ({
        ...item,
        children: (item.children || [])
          .filter((c) => c.isEnabled !== false)
          .sort((a, b) => (a.order || 0) - (b.order || 0)),
      }))
    );
  } catch {
    return DEFAULT_NAV_ITEMS;
  }
}

export async function getWebsiteSettings() {
  try {
    await connectDB();
    const [settings, liveStream, navItems] = await Promise.all([
      WebsiteSettings.findOne({ key: 'main' }).lean(),
      LiveStream.exists({ isPublished: true, isLive: true }),
      getNavigationItems(),
    ]);
    return serialize({
      ...DEFAULT_SETTINGS,
      ...(settings || {}),
      isLiveActive: Boolean(liveStream),
      navItems,
    });
  } catch (err) {
    console.warn('getWebsiteSettings warning:', err?.message || err);
    return { ...DEFAULT_SETTINGS, isLiveActive: false, navItems: DEFAULT_NAV_ITEMS };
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
      tickerAnnouncements,
      latestReflection,
      galleryItems,
      liveStream,
      navItems,
    ] = await Promise.all([
      WebsiteSettings.findOne({ key: 'main' }).lean(),
      Banner.find({ isActive: true }).sort({ order: 1, createdAt: -1 }).lean(),
      WorshipSchedule.find({ isPublished: true }).sort({ order: 1 }).lean(),
      Ministry.find({ isPublished: true, isFeatured: true }).sort({ order: 1 }).limit(6).lean(),
      Message.findOne({ isPublished: true, category: 'vicar_message' }).sort({ date: -1 }).lean(),
      Leadership.findOne({ isPublished: true, category: 'vicar' }).sort({ order: 1 }).lean(),
      Event.find({ isPublished: true, date: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) } })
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
      Announcement.find({
        isPublished: true,
        showInTicker: true,
        $or: [{ publishDate: null }, { publishDate: { $lte: new Date() } }],
        $and: [
          {
            $or: [
              { expiryDate: null },
              { expiryDate: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) } },
            ],
          },
        ],
      })
        .sort({ displayOrder: 1, priority: -1, publishDate: -1 })
        .limit(12)
        .lean(),
      BibleReflection.findOne({ isPublished: true })
        .sort({ isFeatured: -1, displayOrder: 1, date: -1 })
        .lean(),
      GalleryItem.find({ isPublished: true, type: 'image' }).sort({ createdAt: -1 }).limit(6).lean(),
      LiveStream.exists({ isPublished: true, isLive: true }),
      getNavigationItems(),
    ]);

    return serialize({
      settings: {
        ...DEFAULT_SETTINGS,
        ...(settingsDoc || {}),
        isLiveActive: Boolean(liveStream),
        navItems,
      },
      banners,
      schedules,
      ministries,
      vicarMessage,
      vicarProfile,
      upcomingEvents,
      announcements,
      tickerAnnouncements,
      latestReflection,
      galleryItems,
    });
  } catch (err) {
    console.warn('getHomePageData warning:', err?.message || err);
    return {
      settings: { ...DEFAULT_SETTINGS, isLiveActive: false, navItems: DEFAULT_NAV_ITEMS },
      banners: [],
      schedules: [],
      ministries: [],
      vicarMessage: null,
      vicarProfile: null,
      upcomingEvents: [],
      announcements: [],
      tickerAnnouncements: [],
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
  } catch (err) {
    console.warn('getHomePageData warning:', err?.message || err);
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
    const items = await BibleReflection.find({ isPublished: true })
      .sort({ isFeatured: -1, displayOrder: 1, date: -1 })
      .lean();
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

export async function getPublicDirectoryMembers() {
  try {
    await connectDB();
    const members = await Member.find({ isActive: true, isDirectoryVisible: true })
      .select('fullName familyName area membershipId phone email showPhonePublic showEmailPublic')
      .sort({ fullName: 1 })
      .lean();

    return serialize(
      members.map((m) => ({
        _id: m._id,
        fullName: m.fullName,
        familyName: m.familyName || '',
        area: m.area || '',
        membershipId: m.membershipId || '',
        phone: m.showPhonePublic ? m.phone || '' : '',
        email: m.showEmailPublic ? m.email || '' : '',
      }))
    );
  } catch {
    return [];
  }
}
