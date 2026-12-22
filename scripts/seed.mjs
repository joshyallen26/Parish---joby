import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Load .env.local if present
const envPath = path.resolve(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex > -1) {
      const key = trimmed.slice(0, eqIndex).trim();
      const val = trimmed.slice(eqIndex + 1).trim();
      if (!process.env[key]) process.env[key] = val;
    }
  }
}

const MONGODB_URI = process.env.MONGODB_URI;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const ADMIN_USERNAME = process.env.ADMIN_USERNAME;

if (!MONGODB_URI) {
  console.error('Error: MONGODB_URI is not set in environment or .env.local');
  process.exit(1);
}

async function runSeed() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB Atlas.');

  const db = mongoose.connection.db;

  // 1. Seed Super Admin if credentials are provided
  if (ADMIN_EMAIL && ADMIN_PASSWORD && ADMIN_USERNAME) {
    const existing = await db.collection('admins').findOne({
      $or: [{ email: ADMIN_EMAIL.toLowerCase() }, { username: ADMIN_USERNAME.toLowerCase() }],
    });
    if (!existing) {
      const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
      await db.collection('admins').insertOne({
        username: ADMIN_USERNAME.toLowerCase(),
        email: ADMIN_EMAIL.toLowerCase(),
        name: 'Parish Super Admin',
        passwordHash,
        role: 'super_admin',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      console.log(`Created Super Admin: ${ADMIN_EMAIL}`);
    } else {
      console.log('Super Admin already exists, skipping.');
    }
  } else {
    console.log('ADMIN_EMAIL or ADMIN_PASSWORD not set; skipping Super Admin creation.');
  }

  // 2. Seed WebsiteSettings
  await db.collection('websiteSettings').updateOne(
    { key: 'main' },
    {
      $setOnInsert: {
        key: 'main',
        parishName: 'Bahrain Mar Thoma Parish',
        subtitle: 'Kingdom of Bahrain',
        address: 'Manama, Kingdom of Bahrain',
        phone: '+973 1700 0000',
        email: 'parish@bahrainmarthomaparish.org',
        welcomeTitle: 'Welcome to Our Parish',
        welcomeMessage:
          'We are a welcoming community of believers gathered in the Kingdom of Bahrain, united in liturgy, fellowship, and service to God and our neighbours.',
        aboutSummary:
          'Bahrain Mar Thoma Parish serves the spiritual and community needs of Mar Thoma families across the Kingdom of Bahrain.',
        historySummary:
          'Established decades ago by faithful pioneers, our parish has grown into a vibrant spiritual home nurturing generations in faith and service.',
        footerIntro:
          'A vibrant Christian community in the Kingdom of Bahrain rooted in the faith, worship, and witness of the Mar Thoma Syrian Church.',
        copyrightText: 'Bahrain Mar Thoma Parish. All rights reserved.',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    },
    { upsert: true }
  );

  // 3. Seed Default Hero Banner
  const bannerCount = await db.collection('banners').countDocuments();
  if (bannerCount === 0) {
    await db.collection('banners').insertOne({
      smallHeading: 'BAHRAIN MAR THOMA PARISH',
      mainHeading: 'United in Faith. Growing in Grace.',
      description: 'A community of worship, fellowship and service.',
      imageUrl: 'https://images.unsplash.com/photo-1548625149-fc4a29cf7092?auto=format&fit=crop&w=1920&q=85',
      primaryButtonLabel: 'Discover Our Parish',
      primaryButtonLink: '/about',
      secondaryButtonLabel: 'Watch Live',
      secondaryButtonLink: '/watch-live',
      order: 1,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log('Seeded default hero banner.');
  }

  // 4. Seed Worship Schedules
  const scheduleCount = await db.collection('worshipSchedules').countDocuments();
  if (scheduleCount === 0) {
    await db.collection('worshipSchedules').insertMany([
      {
        serviceName: 'Holy Communion (Malayalam)',
        day: 'Friday',
        time: '07:30 AM',
        location: 'Main Sanctuary',
        description: 'Weekly Holy Qurbana service in Malayalam.',
        order: 1,
        isPublished: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        serviceName: 'Sunday Worship Service',
        day: 'Sunday',
        time: '08:00 AM',
        location: 'Main Sanctuary',
        description: 'Parish Sunday worship and scripture reflection.',
        order: 2,
        isPublished: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        serviceName: 'Area Prayer Meetings',
        day: 'Weekdays',
        time: '07:30 PM',
        location: 'Area Prayer Groups',
        description: 'Weekly fellowship and intercessory prayer across Bahrain.',
        order: 3,
        isPublished: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
    console.log('Seeded worship schedules.');
  }

  // 5. Seed Ministries
  const ministries = [
    {
      name: 'Yuvajana Sakhyam',
      slug: 'yuvajana-sakhyam',
      shortDescription: 'Empowering parish youth through worship, Bible study, and social outreach.',
      imageUrl: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=80',
      order: 1,
    },
    {
      name: 'Sunday School',
      slug: 'sunday-school',
      shortDescription: 'Nurturing children and young minds in Christian faith and Mar Thoma heritage.',
      imageUrl: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1000&q=80',
      order: 2,
    },
    {
      name: 'Sevika Sangham',
      slug: 'sevika-sangham',
      shortDescription: 'Women’s fellowship dedicated to prayer, charity, and family ministry.',
      imageUrl: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1000&q=80',
      order: 3,
    },
    {
      name: 'Edavaka Mission',
      slug: 'edavaka-mission',
      shortDescription: 'Evangelism, intercessory prayer, and mission support within and beyond Bahrain.',
      imageUrl: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1000&q=80',
      order: 4,
    },
    {
      name: 'Choir',
      slug: 'choir',
      shortDescription: 'Leading the congregation in liturgical hymns and sacred music.',
      imageUrl: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=1000&q=80',
      order: 5,
    },
    {
      name: 'Senior Citizens',
      slug: 'senior-citizens',
      shortDescription: 'Fellowship, pastoral care, and wisdom-sharing among senior parish members.',
      imageUrl: 'https://images.unsplash.com/photo-1516307365426-bea591f05011?auto=format&fit=crop&w=1000&q=80',
      order: 6,
    },
  ];

  for (const m of ministries) {
    await db.collection('ministries').updateOne(
      { slug: m.slug },
      {
        $setOnInsert: {
          ...m,
          introduction: `${m.name} is an active ministry of Bahrain Mar Thoma Parish.`,
          objectives: ['Deepen spiritual life', 'Foster Christian fellowship', 'Serve the wider community'],
          activities: ['Regular fellowship meetings', 'Annual parish programmes', 'Charity and outreach'],
          isFeatured: true,
          isPublished: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );
  }
  console.log('Seeded parish ministries.');

  // 6. Seed Word of God reflection
  const reflCount = await db.collection('bibleReflections').countDocuments();
  if (reflCount === 0) {
    await db.collection('bibleReflections').insertOne({
      title: 'Walking in Grace',
      verse: 'For where two or three gather in my name, there am I with them.',
      reference: 'Matthew 18:20',
      reflection:
        'As a parish family gathered in the Kingdom of Bahrain, Christ promises His abiding presence whenever we unite in worship, prayer, and love for one another.',
      author: 'Parish Spiritual Desk',
      category: 'daily_verse',
      date: new Date(),
      isPublished: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log('Seeded initial Bible reflection.');
  }

  await mongoose.disconnect();
  console.log('Database seeding completed.');
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
