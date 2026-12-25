import { useEffect } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import Navigation from './components/Navigation';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import StoryConfig from './pages/StoryConfig';
import StoryFlow from './pages/StoryFlow';
import ComicConfig from './pages/ComicConfig';
import ComicStudio from './pages/ComicStudio';
import Profile from './pages/Profile';
import Vault from './pages/Vault';

function AppLayout() {
  const location = useLocation();
  const isStudio =
    location.pathname.startsWith('/story/') ||
    (location.pathname.startsWith('/comic/') && location.pathname !== '/comic/new');
  const isLanding = location.pathname === '/';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className={`app-shell ${isStudio ? 'is-studio' : ''} ${isLanding ? 'is-landing' : ''}`}>
      {!isStudio && <Navigation />}
      <main className={isStudio ? 'studio-main' : isLanding ? 'landing-main' : 'page-main'}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/vault" element={<Vault />} />
          <Route path="/config" element={<StoryConfig />} />
          <Route path="/story/:storyId" element={<StoryFlow />} />
          <Route path="/comic/new" element={<ComicConfig />} />
          <Route path="/comic/:comicId" element={<ComicStudio />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <HashRouter>
      <AppLayout />
    </HashRouter>
  );
}

export default App;
