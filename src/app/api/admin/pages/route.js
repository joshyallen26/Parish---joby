import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import connectDB from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { recordAuditLog } from '@/lib/audit';
import { Page, WebsiteSettings } from '@/models';

const REVALIDATE_PATHS = [
  '/',
  '/about',
  '/leadership',
  '/ministries',
  '/word-of-god',
  '/events',
  '/gallery',
  '/messages',
  '/newsletters',
  '/parish-forms',
  '/church-calendar',
  '/member-directory',
  '/contact',
  '/watch-live',
];

function revalidateAll() {
  REVALIDATE_PATHS.forEach((p) => {
    try {
      revalidatePath(p);
    } catch {
      // ignore
    }
  });
}

async function ensureDefaultAboutPage() {
  const existingAbout = await Page.findOne({ slug: 'about' });
  if (existingAbout && Array.isArray(existingAbout.sections) && existingAbout.sections.length > 0) {
    return;
  }

  const [settings, historyDoc, visionDoc] = await Promise.all([
    WebsiteSettings.findOne({ key: 'main' }).lean(),
    Page.findOne({ slug: 'history' }).lean(),
    Page.findOne({ slug: 'vision-mission' }).lean(),
  ]);

  const initialSections = [
    {
      sectionId: 'who-we-are',
      sectionType: 'split',
      eyebrow: 'Who We Are',
      heading: 'Our Parish & Community',
      subtitle: '',
      description:
        existingAbout?.content ||
        settings?.aboutSummary ||
        'Bahrain Mar Thoma Parish serves the spiritual and community needs of Mar Thoma families across the Kingdom of Bahrain.',
      body: '',
      imageUrl: existingAbout?.imageUrl || settings?.aboutImageUrl || '',
      imageAlt: existingAbout?.imageAlt || 'Bahrain Mar Thoma Parish',
      imageCaption: existingAbout?.imageCaption || '',
      imagePosition: 'right',
      buttonLabel: '',
      buttonLink: '',
      backgroundStyle: 'white',
      order: 1,
      isEnabled: true,
    },
    {
      sectionId: 'heritage',
      sectionType: 'card',
      eyebrow: 'Heritage',
      heading: historyDoc?.title || 'Parish History',
      subtitle: '',
      description:
        historyDoc?.content ||
        settings?.historySummary ||
        'Established decades ago by faithful pioneers, our parish has grown into a vibrant spiritual home nurturing generations in faith and service.',
      body: '',
      imageUrl: historyDoc?.imageUrl || '',
      imageAlt: historyDoc?.imageAlt || 'Parish History',
      imageCaption: '',
      imagePosition: 'none',
      buttonLabel: '',
      buttonLink: '',
      backgroundStyle: 'offwhite',
      order: 2,
      isEnabled: true,
    },
    {
      sectionId: 'purpose',
      sectionType: 'card',
      eyebrow: 'Purpose',
      heading: visionDoc?.title || 'Vision & Mission',
      subtitle: '',
      description:
        visionDoc?.content ||
        'To nurture a Christ-centred community in Bahrain through faithful liturgy, scriptural teaching, ecumenical fellowship, and compassionate outreach.',
      body: '',
      imageUrl: visionDoc?.imageUrl || '',
      imageAlt: visionDoc?.imageAlt || 'Vision & Mission',
      imageCaption: '',
      imagePosition: 'none',
      buttonLabel: '',
      buttonLink: '',
      backgroundStyle: 'offwhite',
      order: 3,
      isEnabled: true,
    },
  ];

  if (existingAbout) {
    existingAbout.sections = initialSections;
    if (!existingAbout.eyebrow) existingAbout.eyebrow = 'Our Heritage';
    await existingAbout.save();
  } else {
    await Page.create({
      slug: 'about',
      eyebrow: 'Our Heritage',
      title: 'About Bahrain Mar Thoma Parish',
      subtitle:
        'Rooted in the apostolic heritage of the Mar Thoma Syrian Church, serving families across the Kingdom of Bahrain.',
      metaTitle: 'About Our Parish | Bahrain Mar Thoma Parish',
      metaDescription:
        'Learn about the heritage, history, vision, and mission of Bahrain Mar Thoma Parish.',
      content: '',
      imageUrl: settings?.aboutImageUrl || '',
      imageAlt: 'Bahrain Mar Thoma Parish',
      sections: initialSections,
      isPublished: true,
      hasUnpublishedChanges: false,
      draftData: null,
    });
  }
}

async function ensureDefaultHomePage() {
  const existingHome = await Page.findOne({ slug: 'home' });
  if (existingHome && Array.isArray(existingHome.sections) && existingHome.sections.length > 0) {
    return;
  }

  const settings = await WebsiteSettings.findOne({ key: 'main' }).lean();

  const homeSections = [
    {
      sectionId: 'ticker',
      sectionType: 'banner',
      eyebrow: 'Flash Ticker',
      heading: 'Homepage Flash Announcement Bar',
      subtitle: 'Managed in Announcements & Ticker',
      description: 'Displays active ticker announcements below the main navbar.',
      order: 1,
      isEnabled: true,
    },
    {
      sectionId: 'hero',
      sectionType: 'banner',
      eyebrow: 'BAHRAIN MAR THOMA PARISH',
      heading: 'Hero Slideshow & Worship Timings Box',
      subtitle: 'Managed via Hero Slideshow & Worship Schedules tabs',
      description: 'Full-width photographic hero slideshow with floating worship timings.',
      order: 2,
      isEnabled: true,
    },
    {
      sectionId: 'welcome',
      sectionType: 'split',
      eyebrow: 'Welcome',
      heading: settings?.welcomeTitle || 'Welcome to Our Parish',
      subtitle: '',
      description:
        settings?.welcomeMessage ||
        'We are a welcoming community of believers gathered in the Kingdom of Bahrain, united in liturgy, fellowship, and service to God and our neighbours.',
      body: '',
      imageUrl:
        settings?.welcomeImageUrl ||
        'https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&w=1200&q=80',
      imageAlt: 'Bahrain Mar Thoma Parish Sanctuary',
      imageCaption: '',
      imagePosition: 'right',
      buttonLabel: 'Learn More',
      buttonLink: '/about',
      backgroundStyle: 'white',
      order: 3,
      isEnabled: true,
    },
    {
      sectionId: 'worship-schedules',
      sectionType: 'card',
      eyebrow: 'Liturgical Life',
      heading: 'Worship & Service Schedules',
      subtitle: 'Join us in Holy Communion, prayer meetings, and regular parish worship.',
      description: 'Schedules are loaded dynamically from Worship Schedules.',
      backgroundStyle: 'grey',
      order: 4,
      isEnabled: true,
    },
    {
      sectionId: 'about',
      sectionType: 'split',
      eyebrow: 'Our Heritage',
      heading: 'About Our Parish',
      subtitle: '',
      description:
        settings?.aboutSummary ||
        'Bahrain Mar Thoma Parish serves the spiritual and community needs of Mar Thoma families across the Kingdom of Bahrain.',
      body:
        settings?.historySummary ||
        'Established decades ago by faithful pioneers, our parish has grown into a vibrant spiritual home nurturing generations in faith and service.',
      imageUrl:
        settings?.aboutImageUrl ||
        'https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=1200&q=80',
      imageAlt: 'About Bahrain Mar Thoma Parish',
      imageCaption: '',
      imagePosition: 'left',
      buttonLabel: 'Read More About Our History',
      buttonLink: '/about',
      backgroundStyle: 'white',
      order: 5,
      isEnabled: true,
    },
    {
      sectionId: 'ministries',
      sectionType: 'card',
      eyebrow: 'Fellowship & Service',
      heading: 'Parish Ministries',
      subtitle: 'Growing together in faith across every generation.',
      buttonLabel: 'All Ministries',
      buttonLink: '/ministries',
      backgroundStyle: 'offwhite',
      order: 6,
      isEnabled: true,
    },
    {
      sectionId: 'vicar-message',
      sectionType: 'split',
      eyebrow: "Vicar's Message",
      heading: 'Pastoral Greetings',
      subtitle: '',
      description: 'Displays the latest published Vicar message and leadership profile.',
      buttonLabel: 'Read More',
      buttonLink: '/messages',
      backgroundStyle: 'slate',
      order: 7,
      isEnabled: true,
    },
    {
      sectionId: 'events-announcements',
      sectionType: 'card',
      eyebrow: 'Parish Life',
      heading: 'Upcoming Events',
      subtitle: 'Updates',
      description: 'Announcements',
      buttonLabel: 'All Events',
      buttonLink: '/events',
      backgroundStyle: 'white',
      order: 8,
      isEnabled: true,
    },
    {
      sectionId: 'word-of-god',
      sectionType: 'richtext',
      eyebrow: 'Word of God',
      heading: 'Daily Scripture & Reflection',
      subtitle: '',
      description: 'Displays the featured or latest published Bible reflection.',
      buttonLabel: 'Explore Daily Reflections',
      buttonLink: '/word-of-god',
      backgroundStyle: 'grey',
      order: 9,
      isEnabled: true,
    },
    {
      sectionId: 'gallery',
      sectionType: 'card',
      eyebrow: 'Moments of Grace',
      heading: 'Parish Gallery',
      subtitle: 'Highlights from our worship services, feasts, and community gatherings.',
      buttonLabel: 'View Gallery',
      buttonLink: '/gallery',
      backgroundStyle: 'white',
      order: 10,
      isEnabled: true,
    },
    {
      sectionId: 'newsletter',
      sectionType: 'card',
      eyebrow: 'Stay Connected',
      heading: 'Subscribe to Parish Updates',
      subtitle:
        'Receive weekly worship notices, parish newsletters, and upcoming event announcements.',
      backgroundStyle: 'offwhite',
      order: 11,
      isEnabled: true,
    },
    {
      sectionId: 'contact',
      sectionType: 'split',
      eyebrow: 'Visit or Reach Us',
      heading: settings?.parishName || 'Bahrain Mar Thoma Parish',
      subtitle: 'We welcome your prayers, enquiries, and fellowship.',
      buttonLabel: 'Send a Message',
      buttonLink: '/contact',
      backgroundStyle: 'white',
      order: 12,
      isEnabled: true,
    },
  ];

  if (existingHome) {
    existingHome.sections = homeSections;
    await existingHome.save();
  } else {
    await Page.create({
      slug: 'home',
      eyebrow: 'Bahrain Mar Thoma Parish',
      title: 'Home',
      subtitle: 'United in Faith. Growing in Grace.',
      metaTitle: 'Bahrain Mar Thoma Parish | Kingdom of Bahrain',
      metaDescription:
        'Official website of Bahrain Mar Thoma Parish, Kingdom of Bahrain.',
      content: '',
      sections: homeSections,
      isPublished: true,
      hasUnpublishedChanges: false,
      draftData: null,
    });
  }
}

function sanitizeSections(sections) {
  if (!Array.isArray(sections)) return [];
  return sections.map((s, idx) => ({
    sectionId: (s.sectionId || `section-${idx + 1}`).trim(),
    sectionType: ['split', 'card', 'banner', 'richtext'].includes(s.sectionType)
      ? s.sectionType
      : 'split',
    eyebrow: s.eyebrow || '',
    heading: s.heading || '',
    subtitle: s.subtitle || '',
    description: s.description || '',
    body: s.body || '',
    imageUrl: s.imageUrl || '',
    imageAlt: s.imageAlt || '',
    imageCaption: s.imageCaption || '',
    imagePosition: ['right', 'left', 'top', 'none'].includes(s.imagePosition)
      ? s.imagePosition
      : 'right',
    buttonLabel: s.buttonLabel || '',
    buttonLink: s.buttonLink || '',
    backgroundStyle: ['white', 'offwhite', 'grey', 'slate'].includes(s.backgroundStyle)
      ? s.backgroundStyle
      : 'white',
    order: Number(s.order ?? idx + 1),
    isEnabled: s.isEnabled !== false,
  }));
}

export async function GET(request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    await Promise.all([ensureDefaultAboutPage(), ensureDefaultHomePage()]);

    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q')?.trim() || '';
    const slug = searchParams.get('slug')?.trim().toLowerCase() || '';
    const query = slug
      ? { slug }
      : q
      ? {
          $or: [
            { slug: { $regex: q, $options: 'i' } },
            { title: { $regex: q, $options: 'i' } },
          ],
        }
      : {};

    const items = await Page.find(query).sort({ slug: 1 }).lean();
    return NextResponse.json({ items, total: items.length });
  } catch (err) {
    console.error('Pages GET error:', err);
    return NextResponse.json({ error: 'Failed to load pages.' }, { status: 500 });
  }
}

export async function POST(request) {
  const { admin, errorResponse } = await requireAdmin([
    'super_admin',
    'admin',
    'content_editor',
  ]);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const body = await request.json();
    const slug = (body.slug || '').trim().toLowerCase();
    if (!slug || !body.title?.trim()) {
      return NextResponse.json({ error: 'Page slug and title are required.' }, { status: 400 });
    }

    const mode = body.mode === 'draft' ? 'draft' : 'publish';
    const cleanPayload = {
      eyebrow: body.eyebrow || '',
      title: body.title.trim(),
      subtitle: body.subtitle || '',
      metaTitle: body.metaTitle || '',
      metaDescription: body.metaDescription || '',
      content: body.content || '',
      imageUrl: body.imageUrl || '',
      imageAlt: body.imageAlt || '',
      imageCaption: body.imageCaption || '',
      sections: sanitizeSections(body.sections),
    };

    const created = await Page.create(
      mode === 'draft'
        ? {
            slug,
            ...cleanPayload,
            isPublished: false,
            hasUnpublishedChanges: true,
            draftData: cleanPayload,
          }
        : {
            slug,
            ...cleanPayload,
            isPublished: body.isPublished !== false,
            hasUnpublishedChanges: false,
            draftData: null,
          }
    );

    await recordAuditLog({
      admin,
      action: 'CREATE',
      module: 'pages',
      targetId: created._id,
      details: `${mode === 'draft' ? 'Saved draft' : 'Published'} page "${created.slug}"`,
      request,
    });

    if (mode === 'publish') revalidateAll();
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error('Pages POST error:', err);
    return NextResponse.json({ error: err.message || 'Failed to create page.' }, { status: 400 });
  }
}

export async function PUT(request) {
  const { admin, errorResponse } = await requireAdmin([
    'super_admin',
    'admin',
    'content_editor',
  ]);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const body = await request.json();
    const id = body.id || body._id;
    const slug = (body.slug || '').trim().toLowerCase();
    if (!id && !slug) {
      return NextResponse.json({ error: 'Page ID or slug is required.' }, { status: 400 });
    }

    const mode = body.mode === 'draft' ? 'draft' : 'publish';
    const cleanPayload = {
      eyebrow: body.eyebrow || '',
      title: (body.title || '').trim(),
      subtitle: body.subtitle || '',
      metaTitle: body.metaTitle || '',
      metaDescription: body.metaDescription || '',
      content: body.content || '',
      imageUrl: body.imageUrl || '',
      imageAlt: body.imageAlt || '',
      imageCaption: body.imageCaption || '',
      sections: sanitizeSections(body.sections),
    };

    if (!cleanPayload.title) {
      return NextResponse.json({ error: 'Page title is required.' }, { status: 400 });
    }

    const filter = id ? { _id: id } : { slug };
    const updateDoc =
      mode === 'draft'
        ? {
            $set: {
              hasUnpublishedChanges: true,
              draftData: cleanPayload,
            },
          }
        : {
            $set: {
              ...cleanPayload,
              isPublished: body.isPublished !== false,
              hasUnpublishedChanges: false,
              draftData: null,
            },
          };

    const updated = await Page.findOneAndUpdate(filter, updateDoc, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return NextResponse.json({ error: 'Page not found.' }, { status: 404 });
    }

    await recordAuditLog({
      admin,
      action: 'UPDATE',
      module: 'pages',
      targetId: updated._id,
      details: `${mode === 'draft' ? 'Saved draft for' : 'Published'} page "${updated.slug}"`,
      request,
    });

    if (mode === 'publish') revalidateAll();
    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error('Pages PUT error:', err);
    return NextResponse.json({ error: err.message || 'Failed to update page.' }, { status: 400 });
  }
}

export async function DELETE(request) {
  const { admin, errorResponse } = await requireAdmin(['super_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Page ID is required.' }, { status: 400 });
    }

    const deleted = await Page.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Page not found.' }, { status: 404 });
    }

    await recordAuditLog({
      admin,
      action: 'DELETE',
      module: 'pages',
      targetId: id,
      details: `Deleted page "${deleted.slug}"`,
      request,
    });

    revalidateAll();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Pages DELETE error:', err);
    return NextResponse.json({ error: 'Failed to delete page.' }, { status: 500 });
  }
}
