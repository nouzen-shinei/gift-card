import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { GiftCardProvider } from './context/GiftCardContext';
import LandingPage from './components/LandingPage';
import GiftCardForm from './components/GiftCardForm';
import GiftPreview from './components/GiftPreview';
import ShareLink from './components/ShareLink';
import NotFound from './components/NotFound';

function App() {
  return (
    <GiftCardProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/create" element={<GiftCardForm />} />
          <Route path="/preview" element={<ShareLink />} />
          <Route path="/gift/:id" element={<GiftPreview />} />
          <Route path="/not-found" element={<NotFound />} />
          <Route path="*" element={<Navigate to="/not-found" replace />} />
        </Routes>
      </Router>
    </GiftCardProvider>
  );
}

export default App;