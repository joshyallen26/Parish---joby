import Header from './Header';
import Footer from './Footer';

export default function PublicLayout({ settings, children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header settings={settings} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
    </div>
  );
}
