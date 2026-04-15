import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AppShell from './components/layout/AppShell.tsx';
import OfflineBanner from './components/layout/OfflineBanner.tsx';
import HomePage from './pages/HomePage.tsx';
import ChatPage from './pages/ChatPage.tsx';
import BookingPage from './pages/BookingPage.tsx';
import ConfirmationPage from './pages/ConfirmationPage.tsx';
import { useSessionStore } from './store/sessionStore.ts';
import { useOfflineStatus } from './hooks/useOfflineStatus.ts';

function App() {
  const { i18n } = useTranslation();
  const initSession = useSessionStore((s) => s.initSession);
  const restoreSession = useSessionStore((s) => s.restoreSession);
  const detectedLanguage = useSessionStore((s) => s.detectedLanguage);
  useOfflineStatus(); // Initializes global online/offline event listeners

  // Sync i18n language whenever sessionStore language changes
  useEffect(() => {
    if (detectedLanguage && i18n.language !== detectedLanguage) {
      i18n.changeLanguage(detectedLanguage);
    }
  }, [detectedLanguage, i18n]);

  useEffect(() => {
    const init = async () => {
      // Try to restore existing session first
      const restored = await restoreSession();
      if (!restored) {
        // Create new session
        await initSession();
      }
    };
    init();
  }, [initSession, restoreSession]);

  return (
    <BrowserRouter>
      <OfflineBanner />
      <AppShell>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/book" element={<BookingPage />} />
          <Route path="/confirm" element={<ConfirmationPage />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}

export default App;
