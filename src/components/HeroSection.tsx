import {
  ArrowRight,
  Mail,
  MessageCircle,
  Moon,
  Pause,
  Play,
  Search,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useRef, useState } from 'react';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  TEQUNORA_IDENTITY,
} from '../data/tequnoraData';

interface HeroSectionProps {
  isDark: boolean;
  onToggleTheme: () => void;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  ambientIntensity: 'subtle' | 'balanced' | 'immersive';
  onChangeAmbientIntensity: (val: 'subtle' | 'balanced' | 'immersive') => void;
  onOpenSearch: () => void;
  onNavigateSection: (id: string) => void;
  onOpenWorkspace: () => void;
}

export function HeroSection({
  isDark,
  onToggleTheme,
  reducedMotion,
  onToggleReducedMotion,
  ambientIntensity,
  onChangeAmbientIntensity,
  onOpenSearch,
  onNavigateSection,
  onOpenWorkspace,
}: HeroSectionProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setIsMuted(v.muted);
  };

  return (
    <section id="overview" className="relative z-10 pt-10 pb-14 md:pt-14 md:pb-20">
      <div className="mx-auto max-w-[1280px] px-6">
        {/* Environment & Accessibility Experience Controls */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#0D1322]/85 px-4 py-3 backdrop-blur-sm">
          <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-slate-900 dark:text-white">
              TEQUNORA Digital Ecosystem
            </span>
            <span aria-hidden="true">·</span>
            <span>Global Multi-Service Platform</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenSearch}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors whitespace-nowrap shrink-0"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search Platform</span>
            </button>

            <div
              role="group"
              aria-label="Ambient UI intensity"
              className="hidden sm:flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-900 p-1"
            >
              {(['subtle', 'balanced', 'immersive'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => onChangeAmbientIntensity(level)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                    ambientIntensity === level
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleReducedMotion}
              aria-pressed={reducedMotion}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                reducedMotion
                  ? 'border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-400'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{reducedMotion ? 'Motion: Reduced' : 'Motion: Live'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors whitespace-nowrap shrink-0"
            >
              {isDark ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-blue-600" />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>

        {/* Split-Screen Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:items-stretch">
          {/* Left Column */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <p className="text-xs font-semibold tracking-wider text-blue-600 dark:text-blue-400 uppercase">
                One Global Platform · Countless Possibilities
              </p>

              <h1
                className="font-display font-bold tracking-tight text-slate-900 dark:text-white leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)', textWrap: 'balance' }}
              >
                Live Interfaces, Intelligent Systems & Creative Media Under One Platform.
              </h1>

              <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300 max-w-xl">
                {TEQUNORA_IDENTITY.overviewParagraphs[0]}{' '}
                {TEQUNORA_IDENTITY.overviewParagraphs[2]}
              </p>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-[#0D1322]/75 p-4">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  “{TEQUNORA_IDENTITY.philosophy}”
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Our Vision: {TEQUNORA_IDENTITY.vision}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigateSection('services')}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Explore Services</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <a
                href={buildWhatsAppUrl(
                  'Hello TEQUNORA MEDIA, I would like to inquire about your services.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>

              <a
                href={buildMailtoUrl(
                  'TEQUNORA MEDIA — Service Inquiry',
                  'Hello TEQUNORA MEDIA Team,\n\nI would like to discuss a project inquiry.'
                )}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1322] px-4 py-3 text-sm font-semibold text-slate-900 dark:text-slate-100 hover:border-blue-500 transition-colors whitespace-nowrap shrink-0"
              >
                <Mail className="h-4 w-4" />
                <span>Email Us</span>
              </a>

              <button
                type="button"
                onClick={onOpenWorkspace}
                className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                Create Free Account
              </button>
            </div>
          </div>

          {/* Right Column: Featured Live Media Showcase */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="relative flex-1 min-h-[340px] lg:min-h-[460px] overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950">
              <video
                ref={videoRef}
                src="/assets/aistudio/videoplayback__7__-_Copy_31ef37d8.mp4"
                autoPlay={!reducedMotion}
                loop
                muted={isMuted}
                playsInline
                preload="metadata"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/20" />

              {/* Top Right Brand Emblem */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 rounded-xl bg-black/55 backdrop-blur-md px-3 py-2 border border-white/10">
                  <img
                    src={TEQUNORA_IDENTITY.mediaLogoSrc}
                    alt="Tequnora Channel Media Production Logo"
                    referrerPolicy="no-referrer"
                    className="h-9 w-9 rounded-full object-cover shrink-0"
                  />
                  <div className="text-left">
                    <p className="text-xs font-semibold text-white leading-tight">
                      Tequnora Channel Media Production
                    </p>
                    <p className="text-[11px] text-slate-300">
                      Video · Cinema · Image · Music Production
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'Pause showcase video' : 'Play showcase video'}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-black/60 text-white hover:bg-black/80 border border-white/15 backdrop-blur-sm transition-colors"
                  >
                    {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Unmute showcase video' : 'Mute showcase video'}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-black/60 text-white hover:bg-black/80 border border-white/15 backdrop-blur-sm transition-colors"
                  >
                    {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Bottom Caption */}
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-amber-300 font-medium">
                    Featured Project Evidence · The Vision 2030 Series
                  </p>
                  <h2 className="mt-0.5 font-display text-lg font-semibold text-white">
                    Global Digital Ecosystem & AI Cinema Showcase
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateSection('guidelines')}
                  className="rounded-lg bg-white/95 px-3.5 py-2 text-xs font-semibold text-slate-900 hover:bg-white transition-colors whitespace-nowrap shrink-0"
                >
                  Request Similar Project
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Platform Summary Strip (Claim-to-Proof & Architecture Overview) */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-5">
            <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
              12
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
              Live UI Technologies
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Dynamic, Ambient, Reactive, Fluid, Generative & VFX motion architecture.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-5">
            <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
              13
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
              Core Client Services
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Cinematography, web & app development, software engineering, UI/UX & production.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-5">
            <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
              19
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
              Verified Portfolio Works
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              YouTube cinema, Vision 2030 reels, brand visuals & deployed web portals.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-5">
            <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
              8
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
              Guided Project Steps
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Structured intake from project identification through live deployment.
            </p>
          </div>
        </div>

        {/* Platform Overview Deep Narrative */}
        <div className="mt-10 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-6 md:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                About TEQUNORA
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Where Creativity Meets Technology, Software, and Storytelling
              </h2>
              <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                {TEQUNORA_IDENTITY.creativeMantra}
              </p>
            </div>
            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              <p>{TEQUNORA_IDENTITY.overviewParagraphs[1]}</p>
              <p>{TEQUNORA_IDENTITY.overviewParagraphs[3]}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
