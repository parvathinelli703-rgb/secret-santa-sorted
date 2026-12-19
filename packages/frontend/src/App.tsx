import { useCallback, useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import { clearSession, getStoredSession, type OrganiserSession } from './lib/auth';
import { CreateGroupWizard } from './pages/CreateGroupWizard';
import { DashboardPage } from './pages/DashboardPage';
import { JoinPage } from './pages/JoinPage';
import { LandingPage } from './pages/LandingPage';
import { RevealPage } from './pages/RevealPage';
import { WaitingRoomPage } from './pages/WaitingRoomPage';

export function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [session, setSession] = useState<OrganiserSession | null>(() => getStoredSession());

  useEffect(() => {
    const onPop = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
      setPathname(nextPath);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleSignOut = () => {
    clearSession();
    setSession(null);
    navigate('/');
  };

  // Match routes cleanly without extra router bundle overhead
  const dashboardMatch = pathname.match(/^\/dashboard\/([^/]+)\/?$/);
  const joinMatch = pathname.match(/^\/join\/([^/]+)\/?$/);
  const waitingMatch = pathname.match(/^\/waiting\/([^/]+)\/?$/);
  const revealMatch = pathname.match(/^\/reveal\/([^/]+)\/?$/);

  const isParticipantRoute = Boolean(joinMatch || waitingMatch || revealMatch);
  const isLandingRoute =
    !dashboardMatch &&
    !joinMatch &&
    !waitingMatch &&
    !revealMatch &&
    pathname !== '/create' &&
    pathname !== '/create/' &&
    pathname !== '/dashboard' &&
    pathname !== '/dashboard/';

  let screen: React.ReactNode;
  if (pathname === '/create' || pathname === '/create/') {
    screen = (
      <CreateGroupWizard
        session={session}
        onAuthenticated={setSession}
        onNavigate={navigate}
      />
    );
  } else if (pathname === '/dashboard' || pathname === '/dashboard/') {
    screen = (
      <DashboardPage
        session={session}
        onAuthenticated={setSession}
        onNavigate={navigate}
      />
    );
  } else if (dashboardMatch) {
    screen = (
      <DashboardPage
        groupId={decodeURIComponent(dashboardMatch[1])}
        session={session}
        onAuthenticated={setSession}
        onNavigate={navigate}
      />
    );
  } else if (joinMatch) {
    screen = (
      <JoinPage
        inviteCode={decodeURIComponent(joinMatch[1])}
        onNavigate={navigate}
      />
    );
  } else if (waitingMatch) {
    screen = (
      <WaitingRoomPage
        token={decodeURIComponent(waitingMatch[1])}
        onNavigate={navigate}
      />
    );
  } else if (revealMatch) {
    screen = (
      <RevealPage
        token={decodeURIComponent(revealMatch[1])}
        onNavigate={navigate}
      />
    );
  } else {
    screen = <LandingPage onNavigate={navigate} />;
  }

  return (
    <Layout
      session={session}
      onNavigate={navigate}
      onSignOut={handleSignOut}
      minimal={isParticipantRoute}
      overlayHeader={isLandingRoute}
    >
      {screen}
    </Layout>
  );
}
export default App;
