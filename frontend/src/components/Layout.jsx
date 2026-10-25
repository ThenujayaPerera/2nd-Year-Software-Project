import Navbar from './Navbar';
import Footer from './Footer';
import SupportBot from './SupportBot';
import ComparisonFloatingButton from './ComparisonFloatingButton';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100 transition-colors duration-200">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
      <ComparisonFloatingButton />
      <SupportBot />
    </div>
  );
}
