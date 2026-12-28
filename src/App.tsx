import { useEffect, useState } from 'react';
import { FirebaseProvider, useFirebase } from './components/FirebaseProvider';
import { Layout } from './components/Layout';
import { MonumentShowcase3D, type MonumentId } from './components/MonumentShowcase3D';
import { SavedTripsDrawer } from './components/SavedTripsDrawer';
import { getRegionBySlug } from './data/atlas';
import { buildHref, parseRoute, type RouteState } from './lib/router';
import { AboutPage } from './pages/AboutPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { ExplorePage } from './pages/ExplorePage';
import { HomePage } from './pages/HomePage';
import { StateDossierPage } from './pages/StateDossierPage';
import { StoriesPage } from './pages/StoriesPage';

function AppShell() {
  const { user, favorites, itineraries } = useFirebase();
  const [route, setRoute] = useState<RouteState>(() => parseRoute(window.location));
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [showcaseMonument, setShowcaseMonument] = useState<MonumentId | null>(null);
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoute(window.location));
    };
    const onQuotaExceeded = () => {
      setQuotaExceeded(true);
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
    };
  }, []);

  useEffect(() => {
    const titles: Record<RouteState['page'], string> = {
      home: 'TravelBharat — Explore India State by State',
      explore: 'Explore India — All 28 States & 8 Union Territories — TravelBharat',
      categories: 'Categories: Heritage, Nature, Adventure & Religious — TravelBharat',
      stories: 'Travel Stories & Field Notes — TravelBharat',
      dossier: `${getRegionBySlug(route.region || 'rajasthan').name} Dossier — TravelBharat`,
      about: 'About — TravelBharat',
    };
    document.title = titles[route.page];
  }, [route]);

  const handleNavigate = (nextRoute: RouteState, scrollToId?: string) => {
    const href = buildHref(nextRoute);
    if (href !== `${window.location.pathname}${window.location.search}`) {
      window.history.pushState({}, '', href);
    }
    setRoute(nextRoute);
    if (scrollToId) {
      requestAnimationFrame(() => {
        document.getElementById(scrollToId)?.scrollIntoView({ behavior: 'smooth' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Layout
        currentPage={route.page}
        onNavigate={handleNavigate}
        onOpenNotebook={() => setNotebookOpen(true)}
        savedCount={favorites.length + itineraries.length}
        isSignedIn={Boolean(user)}
      >
        {route.page === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            onOpen3D={(monument) => setShowcaseMonument(monument)}
          />
        )}
        {route.page === 'explore' && (
          <ExplorePage
            initialZone={route.zone}
            initialQuery={route.q}
            initialCat={route.cat}
            onNavigate={handleNavigate}
          />
        )}
        {route.page === 'categories' && (
          <CategoriesPage initialTheme={route.theme} onNavigate={handleNavigate} />
        )}
        {route.page === 'stories' && <StoriesPage onNavigate={handleNavigate} />}
        {route.page === 'dossier' && (
          <StateDossierPage
            slug={route.region}
            onNavigate={handleNavigate}
            onOpen3D={(monument) => setShowcaseMonument(monument)}
            onOpenNotebook={() => setNotebookOpen(true)}
          />
        )}
        {route.page === 'about' && <AboutPage />}
      </Layout>

      <SavedTripsDrawer
        open={notebookOpen}
        onClose={() => setNotebookOpen(false)}
        onNavigate={handleNavigate}
      />

      {showcaseMonument && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/65 p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Interactive 3D Landmark Showcase"
          onClick={() => setShowcaseMonument(null)}
        >
          <div className="w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <MonumentShowcase3D
              initialMonument={showcaseMonument}
              onClose={() => setShowcaseMonument(null)}
              onOpenRegion={(regionSlug) => {
                setShowcaseMonument(null);
                handleNavigate({ page: 'dossier', region: regionSlug });
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <FirebaseProvider>
      <AppShell />
    </FirebaseProvider>
  );
}
