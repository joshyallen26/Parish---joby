import { Manrope } from 'next/font/google';
import './globals.css';

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-manrope',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://bahrainmarthomaparish.org';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Bahrain Mar Thoma Parish | Kingdom of Bahrain',
    template: '%s | Bahrain Mar Thoma Parish',
  },
  description:
    'Official website of Bahrain Mar Thoma Parish, Kingdom of Bahrain. A community of worship, fellowship, and service.',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: 'Bahrain Mar Thoma Parish',
    title: 'Bahrain Mar Thoma Parish | Kingdom of Bahrain',
    description:
      'United in Faith. Growing in Grace. A community of worship, fellowship, and service in the Kingdom of Bahrain.',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={manrope.variable}>
      <body className="font-sans bg-[#FAFAF8] text-[#505B63] antialiased selection:bg-[#C5A46D]/20 selection:text-[#263746]">
        {children}
      </body>
    </html>
  );
}
