import {
  ArrowRight,
  Camera,
  Check,
  Clapperboard,
  Code2,
  Film,
  Globe,
  Layers,
  Mail,
  MessageCircle,
  Palette,
  Plus,
  Search,
  Smartphone,
} from 'lucide-react';
import { useState, type ComponentType } from 'react';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  SERVICE_CATALOGUE,
  SERVICE_HUBS,
  TEQUNORA_IDENTITY,
  type ServiceHub,
} from '../data/tequnoraData';

interface ServicesCatalogueProps {
  selectedServices: string[];
  onToggleService: (code: string) => void;
  onJumpToGuidelines: () => void;
  onOpenServiceHub: (hub: ServiceHub, focusForm?: boolean) => void;
  serviceHubs?: ServiceHub[];
}

const HUB_ICONS: Record<ServiceHub['code'], ComponentType<{ className?: string }>> = {
  A: Film,
  B: Camera,
  C: Clapperboard,
  D: Globe,
  E: Code2,
  F: Smartphone,
  G: Palette,
  H: Layers,
};

export function ServicesCatalogue({
  selectedServices,
  onToggleService,
  onJumpToGuidelines,
  onOpenServiceHub,
  serviceHubs = SERVICE_HUBS,
}: ServicesCatalogueProps) {
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();

  const filteredHubs = serviceHubs.filter((hub) => {
    if (!q) return true;
    const mappedTitles = SERVICE_CATALOGUE.filter((s) =>
      hub.mappedServiceCodes.includes(s.code)
    ).map((s) => s.title.toLowerCase());
    return (
      hub.title.toLowerCase().includes(q) ||
      hub.description.toLowerCase().includes(q) ||
      hub.servicesOffered.some((s) => s.toLowerCase().includes(q)) ||
      mappedTitles.some((t) => t.includes(q))
    );
  });

  const filteredSpecializations = SERVICE_CATALOGUE.filter((cat) => {
    if (!q) return true;
    return (
      cat.title.toLowerCase().includes(q) ||
      cat.summary.toLowerCase().includes(q) ||
      cat.items.some((item) => item.toLowerCase().includes(q))
    );
  });

  return (
    <section
      id="services"
      className="relative z-10 border-t border-slate-200 dark:border-slate-800/80 py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-6">
        {/* Creative & Tech Journey Featured Banner + Official Poster */}
        <div className="mb-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-6 md:p-8">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Our Creative & Tech Journey · TEQUNORA MEDIA
            </p>
            <h2
              className="font-display text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              {TEQUNORA_IDENTITY.creativeJourneyTitle}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {TEQUNORA_IDENTITY.creativeJourneyIntro}
            </p>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {TEQUNORA_IDENTITY.creativeJourneyDetail}
            </p>
            <div className="pt-2 space-y-1">
              <p className="font-display text-sm font-bold tracking-wide text-amber-600 dark:text-amber-400">
                {TEQUNORA_IDENTITY.creativeMantra}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                All 13 specialized Creative & Tech services are organized across the 8 interactive A–H service divisions below. Click any service to open its dedicated detail view and inquiry form.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950">
              <img
                src={TEQUNORA_IDENTITY.creativeJourneyBannerSrc}
                alt="Tequnora Channel — Welcome to My Creative and Tech Journey Services Poster"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
        </div>

        {/* Filter & Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Dedicated Service Hubs (A–H) · Organizing Core Services (01–13)
            </p>
            <h3 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Interactive Creative Media & Technology Services
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Every service card opens a complete dedicated service page with matching portfolio projects, client benefits, instant inquiry submission, WhatsApp chat, and email options.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search services A–H or 01–13..."
                aria-label="Filter TEQUNORA services"
                className="w-64 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1322] pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            {selectedServices.length > 0 && (
              <button
                type="button"
                onClick={onJumpToGuidelines}
                className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                Request Selected ({selectedServices.length})
              </button>
            )}
          </div>
        </div>

        {/* 8 Interactive A–H Service Hubs */}
        {filteredHubs.length === 0 && filteredSpecializations.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-8 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              No services matched “{query}”.
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-3 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Show all services
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {filteredHubs.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredHubs.map((hub) => {
                  const Icon = HUB_ICONS[hub.code] ?? Globe;
                  const mappedNames = SERVICE_CATALOGUE.filter((s) =>
                    hub.mappedServiceCodes.includes(s.code)
                  );
                  const waHref = buildWhatsAppUrl(
                    `Hello TEQUNORA MEDIA, I would like to inquire about Service ${hub.code}: ${hub.title}.`
                  );
                  const mailHref = buildMailtoUrl(
                    `Service Inquiry: ${hub.code}. ${hub.title}`,
                    `Hello TEQUNORA MEDIA Team,\n\nI am interested in Service ${hub.code}: ${hub.title}. Please share consultation details.`
                  );

                  return (
                    <article
                      key={hub.code}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-6 transition-colors hover:border-blue-500/70"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
                            <Icon className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                            <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                              Division {hub.code}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              Includes {hub.mappedServiceCodes.join(', ')}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => onOpenServiceHub(hub, false)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
                          >
                            <span>Open Service Page</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <h4 className="mt-3 font-display text-xl font-bold text-slate-900 dark:text-white">
                          <button
                            type="button"
                            onClick={() => onOpenServiceHub(hub, false)}
                            className="text-left hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                          >
                            {hub.code}. {hub.title}
                          </button>
                        </h4>

                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {hub.description}
                        </p>

                        <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                          {hub.servicesOffered.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
                            >
                              <span className="mt-1.5 h-1 w-1 rounded-full bg-blue-500 shrink-0" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>

                        <p className="mt-4 text-[11px] text-slate-500 dark:text-slate-400">
                          Core specializations:{' '}
                          {mappedNames.map((s) => `${s.code}. ${s.title}`).join(' · ')}
                        </p>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 dark:border-slate-800 pt-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenServiceHub(hub, true)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
                          >
                            <span>Request This Service</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenServiceHub(hub, false)}
                            className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-blue-500 transition-colors whitespace-nowrap shrink-0"
                          >
                            Details & Portfolio
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`WhatsApp about ${hub.title}`}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-emerald-300 dark:border-emerald-800 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors whitespace-nowrap shrink-0"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            <span>WhatsApp</span>
                          </a>

                          <a
                            href={mailHref}
                            aria-label={`Email about ${hub.title}`}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors whitespace-nowrap shrink-0"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            <span>Email</span>
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Complete 13-Service Scope Selector Index */}
            {filteredSpecializations.length > 0 && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      Quick Scope Builder (Services 01–13)
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Toggle individual specializations to attach them to your multi-service inquiry, or open the matching A–H division page.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onJumpToGuidelines}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                  >
                    <span>Proceed to Inquiry ({selectedServices.length})</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredSpecializations.map((category) => {
                    const isSelected = selectedServices.includes(category.code);
                    const parentHub = serviceHubs.find((h) =>
                      h.mappedServiceCodes.includes(category.code)
                    );
                    return (
                      <div
                        key={category.code}
                        className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/40 dark:border-blue-500 dark:bg-blue-950/20'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#060913]'
                        }`}
                      >
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => parentHub && onOpenServiceHub(parentHub, false)}
                            className="text-left text-xs font-semibold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 truncate block max-w-full"
                          >
                            <span className="font-mono text-blue-600 dark:text-blue-400 mr-1.5">
                              {category.code}.
                            </span>
                            {category.title}
                          </button>
                          {parentHub && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              Division {parentHub.code} · {parentHub.title}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleService(category.code)}
                          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            isSelected
                              ? 'bg-blue-600 text-white'
                              : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-500'
                          }`}
                        >
                          {isSelected ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                          <span>{isSelected ? 'Added' : 'Select'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
