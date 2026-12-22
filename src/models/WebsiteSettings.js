import mongoose from 'mongoose';

const WebsiteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    parishName: { type: String, default: 'Bahrain Mar Thoma Parish' },
    subtitle: { type: String, default: 'Kingdom of Bahrain' },
    logoUrl: { type: String, default: '' },
    address: {
      type: String,
      default: 'P.O. Box 1234, Manama, Kingdom of Bahrain',
    },
    phone: { type: String, default: '+973 1700 0000' },
    alternatePhone: { type: String, default: '' },
    email: { type: String, default: 'parish@bahrainmarthomaparish.org' },
    officeHours: { type: String, default: '' },
    tickerEnabled: { type: Boolean, default: true },
    googleMapsEmbedUrl: { type: String, default: '' },
    googleMapsLink: { type: String, default: '' },
    facebookUrl: { type: String, default: '' },
    youtubeUrl: { type: String, default: '' },
    instagramUrl: { type: String, default: '' },
    footerIntro: {
      type: String,
      default:
        'A vibrant Christian community in the Kingdom of Bahrain rooted in the faith, worship, and witness of the Mar Thoma Syrian Church.',
    },
    copyrightText: {
      type: String,
      default: 'Bahrain Mar Thoma Parish. All rights reserved.',
    },
    welcomeTitle: { type: String, default: 'Welcome to Our Parish' },
    welcomeMessage: {
      type: String,
      default:
        'We are a welcoming community of believers gathered in the Kingdom of Bahrain, united in liturgy, fellowship, and service to God and our neighbours.',
    },
    welcomeImageUrl: { type: String, default: '' },
    aboutSummary: {
      type: String,
      default:
        'Bahrain Mar Thoma Parish serves the spiritual and community needs of Mar Thoma families across the Kingdom of Bahrain.',
    },
    historySummary: {
      type: String,
      default:
        'Established decades ago by faithful pioneers, our parish has grown into a vibrant spiritual home nurturing generations in faith and service.',
    },
    aboutImageUrl: { type: String, default: '' },
    newsletterSubscribers: [{ type: String }],
  },
  { timestamps: true, collection: 'websiteSettings' }
);

export default mongoose.models.WebsiteSettings ||
  mongoose.model('WebsiteSettings', WebsiteSettingsSchema);
