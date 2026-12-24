import { Outlet } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import { useScrollToHash } from '../hooks/useScrollToHash';

const RootLayout = () => {
  useScrollToHash();

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="absolute left-4 top-2 z-[60] -translate-y-20 bg-signal px-4 py-3 font-semibold text-ink focus:translate-y-0"
      >
        Skip to content
      </a>
      <Header />
      <main id="main-content" className="w-full flex-grow outline-none" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default RootLayout;
