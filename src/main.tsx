import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
// The Inter font is bundled with the app instead of being loaded from Google Fonts.
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import './index.css';
import App from './App';
import { CreatedGiftProvider } from './context/CreatedGiftProvider';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <CreatedGiftProvider>
        <App />
      </CreatedGiftProvider>
    </BrowserRouter>
  </StrictMode>,
);
