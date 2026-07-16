import { MotionConfig } from 'motion/react';
import { AuthProvider } from './context/AuthContext.jsx';
import { WorkspaceProvider } from './context/WorkspaceContext.jsx';
import { HistoryProvider } from './context/HistoryContext.jsx';
import { FavoritesProvider } from './context/FavoritesContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import Navbar from './components/Navbar/Navbar.jsx';
import Hero from './components/Hero/Hero.jsx';
import Footer from './components/Footer/Footer.jsx';
import Modules from './components/Modules/Modules.jsx';
import Workspaces from './components/Workspaces/Workspaces.jsx';
import Workspace from './components/Workspace/Workspace.jsx';
import CTA from './components/CTA/CTA.jsx';
import SiteFooter from './components/SiteFooter/SiteFooter.jsx';
import WorkspaceOverlay from './components/WorkspaceOverlay/WorkspaceOverlay.jsx';
import AuthModal from './components/AuthModal/AuthModal.jsx';
import HistoryBar from './components/HistoryBar/HistoryBar.jsx';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
      <AuthProvider>
        <WorkspaceProvider>
        <HistoryProvider>
        <FavoritesProvider>
          <Navbar />

          {/* Phase 1 — full-viewport hero */}
          <div className="page">
            <Hero />
            <Footer />
          </div>

          {/* Phase 2 — content below the fold */}
          <Modules />
          <Workspaces />
          <Workspace />
          <CTA />
          <SiteFooter />

          {/* Phase 3 — floating workspace overlay */}
          <WorkspaceOverlay />

          {/* Phase 4 — auth form overlay */}
          <AuthModal />

          {/* Phase 5 — global AI history */}
          <HistoryBar />
        </FavoritesProvider>
        </HistoryProvider>
      </WorkspaceProvider>
      </AuthProvider>
      </ToastProvider>
    </MotionConfig>
  );
}
