import { Route, Routes, useLocation } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import GiftCardForm from './components/GiftCardForm';
import SharePage from './components/SharePage';
import GiftPage from './components/GiftPage';
import NotFound from './components/NotFound';
import Footer from './components/Footer';

function App() {
  const location = useLocation();
  // The recipient's page shows only the gift, without the footer of the site.
  const isGiftPage = location.pathname.startsWith('/gift/');

  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/create" element={<GiftCardForm />} />
          <Route path="/share" element={<SharePage />} />
          <Route path="/gift/:id" element={<GiftPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isGiftPage && <Footer />}
    </div>
  );
}

export default App;
