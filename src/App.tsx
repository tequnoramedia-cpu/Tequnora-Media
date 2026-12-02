/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { AmbientCanvas } from './components/AmbientCanvas';
import { ClientGuidelines } from './components/ClientGuidelines';
import { FaqSection } from './components/FaqSection';
import { FeaturedProjectShowcase } from './components/FeaturedProjectShowcase';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LiveUISection } from './components/LiveUISection';
import { ProjectGallery } from './components/ProjectGallery';
import { ServicesCatalogue } from './components/ServicesCatalogue';
import { SocialPlatformsSection } from './components/SocialPlatformsSection';
import type { AuthUser } from './components/WorkspacePortal';
import { SERVICE_HUBS, type PortfolioItem, type ServiceHub } from './data/tequnoraData';

const WorkspacePortal = lazy(() =>
  import('./components/WorkspacePortal').then((m) => ({ default: m.WorkspacePortal }))
);
const ServiceDetailView = lazy(() =>
  import('./components/ServiceDetailView').then((m) => ({ default: m.ServiceDetailView }))
);
const SearchCommandModal = lazy(() =>
  import('./components/SearchCommandModal').then((m) => ({ default: m.SearchCommandModal }))
);
const PrivacyPolicyModal = lazy(() =>
  import('./components/PrivacyPolicyModal').then((m) => ({ default: m.PrivacyPolicyModal }))
);

interface CmsState {
  serviceOverrides: Record<string, { tagline?: string; description?: string }>;
  customPortfolio: PortfolioItem[];
}

function parseInitialRoute(): {
  view: 'platform' | 'workspace' | 'service-detail';
  serviceSlug: string | null;
  sectionId: string | null;
} {
  if (typeof window === 'undefined') {
    return { view: 'platform', serviceSlug: null, sectionId: null };
  }
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  if (pathname.startsWith('/services/')) {
    const slug = pathname.slice('/services/'.length);
    const matched = SERVICE_HUBS.find((h) => h.slug === slug);
    if (matched) {
      return { view: 'service-detail', serviceSlug: matched.slug, sectionId: null };
    }
  }
  if (pathname === '/portal') {
    return { view: 'workspace', serviceSlug: null, sectionId: null };
  }
  if (pathname === '/services') {
    return { view: 'platform', serviceSlug: null, sectionId: 'services' };
  }
  if (pathname === '/portfolio') {
    return { view: 'platform', serviceSlug: null, sectionId: 'projects' };
  }
  if (pathname === '/workflow') {
    return { view: 'platform', serviceSlug: null, sectionId: 'guidelines' };
  }
  if (pathname === '/contact') {
    return { view: 'platform', serviceSlug: null, sectionId: 'contact' };
  }
  if (pathname === '/faq') {
    return { view: 'platform', serviceSlug: null, sectionId: 'faq' };
  }
  return { view: 'platform', serviceSlug: null, sectionId: null };
}

function LazyFallback() {
  return (
    <div className="mx-auto max-w-[1280px] px-6 py-20 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
      Loading view...
    </div>
  );
}

export default function App() {
  const initialRoute = parseInitialRoute();
  const [activeView, setActiveView] = useState<'platform' | 'workspace' | 'service-detail'>(
    initialRoute.view
  );
  const [activeServiceSlug, setActiveServiceSlug] = useState<string | null>(
    initialRoute.serviceSlug
  );
  const [isDark, setIsDark] = useState<boolean>(true);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [ambientIntensity, setAmbientIntensity] = useState<'subtle' | 'balanced' | 'immersive'>(
    'balanced'
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const [selectedServices, setSelectedServices] = useState<string[]>(['01', '04', '10']);
  const [selectedLiveUi, setSelectedLiveUi] = useState<string[]>([
    'Dynamic UI',
    'Ambient UI',
    'Immersive UI',
  ]);
  const [prefilledProjectNote, setPrefilledProjectNote] = useState('');

  // Session token kept strictly in React memory; browser persistence uses HttpOnly cookie
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  const [cmsState, setCmsState] = useState<CmsState>({
    serviceOverrides: {},
    customPortfolio: [],
  });

  const refreshCms = useCallback(() => {
    fetch('/api/cms')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data === 'object') {
          setCmsState({
            serviceOverrides: data.serviceOverrides || {},
            customPortfolio: Array.isArray(data.customPortfolio) ? data.customPortfolio : [],
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    refreshCms();
  }, [refreshCms]);

  const effectiveServiceHubs = useMemo<ServiceHub[]>(() => {
    return SERVICE_HUBS.map((hub) => {
      const ov = cmsState.serviceOverrides[hub.code];
      if (!ov) return hub;
      return {
        ...hub,
        tagline: ov.tagline || hub.tagline,
        description: ov.description || hub.description,
      };
    });
  }, [cmsState.serviceOverrides]);

  const activeHub: ServiceHub | null =
    activeServiceSlug
      ? effectiveServiceHubs.find((h) => h.slug === activeServiceSlug) ?? null
      : null;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', reducedMotion);
  }, [reducedMotion]);

  // Dynamic SEO Title, Meta Description, Canonical URL & Optional Google Verification Tag
  useEffect(() => {
    const metaDesc = document.querySelector('meta[name="description"]');
    if (activeView === 'service-detail' && activeHub) {
      document.title = `${activeHub.title} | TEQUNORA MEDIA`;
      if (metaDesc) {
        metaDesc.setAttribute(
          'content',
          `${activeHub.tagline}. ${activeHub.description.slice(0, 120)}`
        );
      }
    } else if (activeView === 'workspace') {
      document.title = 'Client & Admin Portal | TEQUNORA MEDIA';
      if (metaDesc) {
        metaDesc.setAttribute(
          'content',
          'Access your TEQUNORA MEDIA client portal to manage inquiries, deliverables, and project milestones.'
        );
      }
    } else {
      document.title = 'TEQUNORA MEDIA — Creative Media, Software & Live UI Platform';
      if (metaDesc) {
        metaDesc.setAttribute(
          'content',
          'TEQUNORA MEDIA connects video production, photography, filmmaking, web & app development, software engineering, and UI/UX into one global platform.'
        );
      }
    }

    if (typeof window !== 'undefined' && window.location.protocol.startsWith('http')) {
      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
      }
      canonical.setAttribute(
        'href',
        `${window.location.origin}${window.location.pathname === '/' ? '/' : window.location.pathname}`
      );
    }

    const verificationToken = import.meta.env.VITE_GOOGLE_SITE_VERIFICATION as string | undefined;
    if (verificationToken && verificationToken.trim()) {
      let tag = document.querySelector('meta[name="google-site-verification"]');
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('name', 'google-site-verification');
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', verificationToken.trim());
    }
  }, [activeView, activeHub]);

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const next = parseInitialRoute();
      setActiveView(next.view);
      setActiveServiceSlug(next.serviceSlug);
      if (next.sectionId) {
        window.setTimeout(() => {
          document
            .getElementById(next.sectionId!)
            ?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        }, 60);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [reducedMotion]);

  // Initial scroll if visited via clean section path
  useEffect(() => {
    if (initialRoute.sectionId) {
      window.setTimeout(() => {
        document
          .getElementById(initialRoute.sectionId!)
          ?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }, 100);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Restore session via HttpOnly cookie or in-memory Bearer token
  useEffect(() => {
    const headers: Record<string, string> = {};
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    fetch('/api/auth/me', {
      credentials: 'include',
      headers,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setCurrentUser(data.user);
        } else {
          setCurrentUser(null);
          if (authToken) setAuthToken(null);
        }
      })
      .catch(() => {});
  }, [authToken]);

  const navigateToSection = useCallback(
    (sectionId: string) => {
      if (sectionId === 'top') {
        if (window.location.pathname !== '/') {
          window.history.pushState({}, '', '/');
        }
        setActiveView('platform');
        setActiveServiceSlug(null);
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        return;
      }

      const pathMap: Record<string, string> = {
        services: '/services',
        projects: '/portfolio',
        guidelines: '/workflow',
        contact: '/contact',
        faq: '/faq',
      };
      const targetPath = pathMap[sectionId] || '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }

      if (activeView !== 'platform') {
        setActiveView('platform');
        setActiveServiceSlug(null);
        window.setTimeout(() => {
          document
            .getElementById(sectionId)
            ?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        }, 80);
        return;
      }
      document
        .getElementById(sectionId)
        ?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    },
    [activeView, reducedMotion]
  );

  const openServiceHub = useCallback(
    (hub: ServiceHub, focusForm = false) => {
      const targetPath = `/services/${hub.slug}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
      setSelectedServices((prev) => Array.from(new Set([...prev, ...hub.mappedServiceCodes])));
      setActiveServiceSlug(hub.slug);
      setActiveView('service-detail');
      if (focusForm) {
        window.setTimeout(() => {
          document
            .getElementById('service-inquiry-form')
            ?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        }, 90);
      } else {
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    },
    [reducedMotion]
  );

  const openWorkspace = useCallback(() => {
    if (window.location.pathname !== '/portal') {
      window.history.pushState({}, '', '/portal');
    }
    setActiveView('workspace');
    setActiveServiceSlug(null);
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [reducedMotion]);

  const toggleService = (code: string) => {
    setSelectedServices((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const toggleLiveUi = (name: string) => {
    setSelectedLiveUi((prev) =>
      prev.includes(name) ? prev.filter((m) => m !== name) : [...prev, name]
    );
  };

  const handleAuthSuccess = (user: AuthUser, token: string) => {
    setAuthToken(token);
    setCurrentUser(user);
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'X-Requested-With': 'TEQUNORA-Web',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
    }).catch(() => {});
    setAuthToken(null);
    setCurrentUser(null);
  };

  return (
    <div
      id="top"
      className="relative min-h-screen overflow-x-hidden bg-slate-50 text-slate-900 dark:bg-[#060913] dark:text-slate-100"
    >
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          <div className="animate-ambient-float absolute -top-48 -left-32 h-[540px] w-[540px] rounded-full bg-blue-600/10 blur-[120px] dark:bg-blue-500/12" />
          <div className="animate-ambient-float absolute top-1/3 -right-32 h-[480px] w-[480px] rounded-full bg-amber-500/8 blur-[120px] dark:bg-amber-500/10" />
        </div>
      )}

      <AmbientCanvas enabled={!reducedMotion} intensity={ambientIntensity} isDark={isDark} />

      <Header
        activeView={activeView}
        onSelectView={(v) => {
          if (v === 'workspace') {
            openWorkspace();
          } else {
            navigateToSection('top');
          }
        }}
        onNavigateSection={navigateToSection}
        isAuthenticated={Boolean(currentUser)}
      />

      <main className="relative z-10">
        {activeView === 'workspace' ? (
          <Suspense fallback={<LazyFallback />}>
            <WorkspacePortal
              currentUser={currentUser}
              authToken={authToken}
              onAuthSuccess={handleAuthSuccess}
              onLogout={handleLogout}
              onNewRequestClick={() => navigateToSection('contact')}
              onBackToPlatform={() => navigateToSection('top')}
              serviceHubs={effectiveServiceHubs}
              customPortfolio={cmsState.customPortfolio}
              onCmsUpdated={refreshCms}
            />
          </Suspense>
        ) : activeView === 'service-detail' && activeHub ? (
          <Suspense fallback={<LazyFallback />}>
            <ServiceDetailView
              hub={activeHub}
              extraPortfolioItems={cmsState.customPortfolio}
              onSelectHub={(nextHub) => openServiceHub(nextHub, false)}
              onBackToServices={() => navigateToSection('services')}
              onOpenPortfolio={() => navigateToSection('projects')}
              selectedServices={selectedServices}
              onToggleService={toggleService}
              selectedLiveUi={selectedLiveUi}
              onToggleLiveUi={toggleLiveUi}
              authToken={authToken}
              currentUser={currentUser}
              onEnquirySubmitted={() => {}}
              onOpenWorkspace={openWorkspace}
              onOpenPrivacyPolicy={() => setPrivacyOpen(true)}
            />
          </Suspense>
        ) : (
          <>
            <HeroSection
              isDark={isDark}
              onToggleTheme={() => setIsDark((d) => !d)}
              reducedMotion={reducedMotion}
              onToggleReducedMotion={() => setReducedMotion((r) => !r)}
              ambientIntensity={ambientIntensity}
              onChangeAmbientIntensity={setAmbientIntensity}
              onOpenSearch={() => setSearchOpen(true)}
              onNavigateSection={navigateToSection}
              onOpenWorkspace={openWorkspace}
            />

            {/* Subtle Marquee Section Divider */}
            <div
              aria-hidden="true"
              className="overflow-hidden border-y border-slate-200 dark:border-slate-800/80 bg-white/60 dark:bg-[#0D1322]/60 py-2.5"
            >
              <div className="flex w-max animate-marquee gap-8 text-xs font-medium tracking-wider text-slate-500 dark:text-slate-400 uppercase">
                <span>Code. Create. Capture. Build. Innovate. Inspire.</span>
                <span>·</span>
                <span>One Global Platform · Countless Possibilities</span>
                <span>·</span>
                <span>Live UI &amp; Digital Experiences</span>
                <span>·</span>
                <span>The Vision 2030 Media Productions</span>
                <span>·</span>
                <span>Code. Create. Capture. Build. Innovate. Inspire.</span>
                <span>·</span>
                <span>One Global Platform · Countless Possibilities</span>
                <span>·</span>
                <span>Live UI &amp; Digital Experiences</span>
                <span>·</span>
                <span>The Vision 2030 Media Productions</span>
              </div>
            </div>

            <FeaturedProjectShowcase
              onRequestSimilar={(projectTitle) => {
                setPrefilledProjectNote(projectTitle);
                navigateToSection('contact');
              }}
              onExploreGallery={() => navigateToSection('projects')}
            />

            <LiveUISection
              selectedModules={selectedLiveUi}
              onToggleModule={toggleLiveUi}
              reducedMotion={reducedMotion}
            />

            <ServicesCatalogue
              selectedServices={selectedServices}
              onToggleService={toggleService}
              onJumpToGuidelines={() => navigateToSection('contact')}
              onOpenServiceHub={openServiceHub}
              serviceHubs={effectiveServiceHubs}
            />

            <ProjectGallery
              extraPortfolioItems={cmsState.customPortfolio}
              onRequestSimilar={(projectTitle) => {
                setPrefilledProjectNote(projectTitle);
                navigateToSection('contact');
              }}
            />

            <ClientGuidelines
              selectedServices={selectedServices}
              onToggleService={toggleService}
              selectedLiveUi={selectedLiveUi}
              onToggleLiveUi={toggleLiveUi}
              prefilledProjectNote={prefilledProjectNote}
              authToken={authToken}
              currentUser={currentUser}
              onEnquirySubmitted={() => {}}
              onOpenWorkspace={openWorkspace}
              onOpenPrivacyPolicy={() => setPrivacyOpen(true)}
            />

            <FaqSection
              onRequestConsultation={(prefillNote) => {
                setPrefilledProjectNote(prefillNote);
                navigateToSection('contact');
              }}
              onJumpToGuidelines={() => navigateToSection('guidelines')}
              onOpenWorkspace={openWorkspace}
            />

            <SocialPlatformsSection />
          </>
        )}
      </main>

      <Footer
        onNavigateSection={navigateToSection}
        onOpenWorkspace={openWorkspace}
        onOpenServiceHub={(hub) => openServiceHub(hub, false)}
        onOpenPrivacyPolicy={() => setPrivacyOpen(true)}
      />

      {searchOpen && (
        <Suspense fallback={null}>
          <SearchCommandModal
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            onJumpToSection={navigateToSection}
            onOpenServiceHub={(hub) => openServiceHub(hub, false)}
            serviceHubs={effectiveServiceHubs}
            extraPortfolioItems={cmsState.customPortfolio}
          />
        </Suspense>
      )}

      {privacyOpen && (
        <Suspense fallback={null}>
          <PrivacyPolicyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
