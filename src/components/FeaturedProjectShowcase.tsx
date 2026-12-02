import { ArrowRight, ExternalLink, Film } from 'lucide-react';
import { TEQUNORA_IDENTITY } from '../data/tequnoraData';

interface FeaturedProjectShowcaseProps {
  onRequestSimilar: (projectTitle: string) => void;
  onExploreGallery: () => void;
}

const YOUTUBE_EMBED_URL = 'https://www.youtube.com/embed/3C2N5W9Scjw?rel=0';
const YOUTUBE_SHARE_URL = 'https://youtu.be/3C2N5W9Scjw?si=P9A_D6gQG-GUz0n4';

export function FeaturedProjectShowcase({
  onRequestSimilar,
  onExploreGallery,
}: FeaturedProjectShowcaseProps) {
  return (
    <section
      id="featured-showcase"
      aria-labelledby="featured-showcase-heading"
      className="relative z-10 py-14 md:py-20"
    >
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Editorial Context & Core Evidence Description */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Film className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
              <span className="font-semibold text-blue-600 dark:text-blue-400">
                Featured Project Showcase
              </span>
              <span aria-hidden="true">·</span>
              <span>Core Evidence</span>
            </div>

            <h2
              id="featured-showcase-heading"
              className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Verified Creative & Technology Production on YouTube
            </h2>

            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Explore this featured TEQUNORA Channel production as core project evidence of our
              videography, cinematography, storytelling, and digital media direction—bringing
              creative media and modern technology together in practice.
            </p>

            <div className="flex items-center gap-3 pt-1">
              <img
                src={TEQUNORA_IDENTITY.mediaLogoSrc}
                alt="Tequnora Channel Media Production"
                referrerPolicy="no-referrer"
                className="h-10 w-10 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
              />
              <div className="text-xs">
                <p className="font-semibold text-slate-900 dark:text-white">
                  Tequnora Channel Media Production
                </p>
                <p className="text-slate-500 dark:text-slate-400">
                  {TEQUNORA_IDENTITY.creativeMantra}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  onRequestSimilar('TEQUNORA Featured YouTube Production (3C2N5W9Scjw)')
                }
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Request Similar Project</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={onExploreGallery}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1322] px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-blue-500 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Full Video Archive</span>
              </button>
            </div>
          </div>

          {/* Responsive Rounded Iframe Container with Cinematic Overlay & Caption */}
          <div className="lg:col-span-8">
            <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 shadow-sm">
              <div className="relative aspect-video w-full bg-black">
                <iframe
                  src={YOUTUBE_EMBED_URL}
                  title="TEQUNORA Featured Project Showcase — Core Project Evidence"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
                {/* Top-left subtle cinematic framing gradient (pointer-events-none so video controls remain 100% interactive) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/70 via-black/25 to-transparent"
                />
                <div className="pointer-events-none absolute top-3.5 left-4 right-4 flex items-center justify-between gap-4">
                  <p className="text-xs font-medium text-white/95 drop-shadow">
                    TEQUNORA · Core Project Evidence
                  </p>
                  <p className="font-mono text-[11px] text-amber-300 drop-shadow tabular-nums">
                    YouTube Production
                  </p>
                </div>
              </div>

              {/* Cinematic Caption Strip */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-800 bg-[#0A0F1D] px-5 py-4">
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-white">
                    Core Project Evidence — Videography, Storytelling & Digital Production
                  </p>
                  <p className="text-xs text-slate-400">
                    Official TEQUNORA production stream embedded directly for immediate project
                    evaluation.
                  </p>
                </div>

                <a
                  href={YOUTUBE_SHARE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-100 hover:border-blue-500 transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
                >
                  <span>Watch on YouTube</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
