import {
  Bell,
  Briefcase,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FolderKanban,
  FolderPlus,
  LayoutDashboard,
  Lock,
  LogOut,
  Plus,
  Search,
  Shield,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  PORTFOLIO_CATEGORIES,
  PROJECT_EVIDENCE_VIDEOS,
  safeHttpUrl,
  SERVICE_CATALOGUE,
  SERVICE_HUBS,
  type PortfolioCategory,
  type PortfolioItem,
  type ServiceHub,
} from '../data/tequnoraData';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  organization: string;
  role: 'client' | 'admin';
  createdAt: string;
}

interface EnquiryItem {
  id: string;
  referenceCode: string;
  clientName: string;
  clientEmail: string;
  phoneNumber?: string;
  organization: string;
  serviceRequested?: string;
  projectTitle?: string;
  projectDescription?: string;
  expectedBudget?: string;
  preferredCompletionDate?: string;
  additionalRequirements?: string;
  projectLink: string;
  objective: string;
  attachedFiles: string[];
  requirements: string;
  serviceCategories: string[];
  liveUiModules: string[];
  status: 'Submitted' | 'Assessment' | 'In Development' | 'Preview & Refinement' | 'Deployed';
  priority: 'Standard' | 'Priority' | 'Enterprise';
  progressNotes?: string;
  emailDispatchStatus?: 'sent' | 'not_configured' | 'failed';
  emailDispatchNote?: string;
  createdAt: string;
  updatedAt: string;
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: 'project' | 'platform' | 'security';
  read: boolean;
  createdAt: string;
}

interface WorkspacePortalProps {
  currentUser: AuthUser | null;
  authToken: string | null;
  onAuthSuccess: (user: AuthUser, token: string) => void;
  onLogout: () => void;
  onNewRequestClick: () => void;
  onBackToPlatform: () => void;
  serviceHubs: ServiceHub[];
  customPortfolio: PortfolioItem[];
  onCmsUpdated: () => void;
}

const STATUS_OPTIONS: EnquiryItem['status'][] = [
  'Submitted',
  'Assessment',
  'In Development',
  'Preview & Refinement',
  'Deployed',
];

const TABLE_PAGE_SIZE = 10;

function getStatusTextClass(status: EnquiryItem['status']): string {
  switch (status) {
    case 'Deployed':
      return 'text-emerald-600 dark:text-emerald-400';
    case 'Preview & Refinement':
      return 'text-amber-600 dark:text-amber-400';
    case 'In Development':
      return 'text-blue-600 dark:text-blue-400';
    case 'Assessment':
      return 'text-indigo-600 dark:text-indigo-400';
    default:
      return 'text-slate-600 dark:text-slate-300';
  }
}

export function WorkspacePortal({
  currentUser,
  authToken,
  onAuthSuccess,
  onLogout,
  onNewRequestClick,
  onBackToPlatform,
  serviceHubs,
  customPortfolio,
  onCmsUpdated,
}: WorkspacePortalProps) {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Admin Console Auth / First-Run Claim State
  const [adminStatus, setAdminStatus] = useState<{
    envConfigured: boolean;
    claimed: boolean;
    configured: boolean;
  } | null>(null);
  const [adminPasscode, setAdminPasscode] = useState('');
  const [adminConfirmPasscode, setAdminConfirmPasscode] = useState('');
  const [adminAuthError, setAdminAuthError] = useState<string | null>(null);
  const [adminAuthLoading, setAdminAuthLoading] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<
    'overview' | 'projects' | 'notifications' | 'cms-services' | 'cms-portfolio'
  >('overview');
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | EnquiryItem['status']>('All');
  const [serviceFilter, setServiceFilter] = useState<string>('All');
  const [tablePage, setTablePage] = useState(1);
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryItem | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [notesSavedMsg, setNotesSavedMsg] = useState<string | null>(null);

  // Admin Services Editor state
  const [editingHubCode, setEditingHubCode] = useState<ServiceHub['code']>('A');
  const [hubTaglineDraft, setHubTaglineDraft] = useState('');
  const [hubDescDraft, setHubDescDraft] = useState('');
  const [cmsFeedback, setCmsFeedback] = useState<string | null>(null);
  const [cmsBusy, setCmsBusy] = useState(false);

  // Admin Portfolio Manager state
  const [newPortTitle, setNewPortTitle] = useState('');
  const [newPortSeries, setNewPortSeries] = useState('TEQUNORA Production');
  const [newPortCategory, setNewPortCategory] = useState<PortfolioCategory>('Web development');
  const [newPortMediaType, setNewPortMediaType] = useState<'portal' | 'image' | 'youtube'>('portal');
  const [newPortSrc, setNewPortSrc] = useState('');
  const [newPortYoutubeId, setNewPortYoutubeId] = useState('');
  const [newPortExternalUrl, setNewPortExternalUrl] = useState('');
  const [newPortYear, setNewPortYear] = useState('2026');
  const [newPortSummary, setNewPortSummary] = useState('');

  const buildHeaders = useCallback(
    (includeJson = false): Record<string, string> => {
      const headers: Record<string, string> = {
        'X-Requested-With': 'TEQUNORA-Web',
      };
      if (includeJson) {
        headers['Content-Type'] = 'application/json';
      }
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }
      return headers;
    },
    [authToken]
  );

  useEffect(() => {
    if (currentUser) return;
    fetch('/api/auth/admin-status', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setAdminStatus(data);
      })
      .catch(() => {});
  }, [currentUser]);

  const loadWorkspaceData = useCallback(async () => {
    if (!currentUser) return;
    setLoadingData(true);
    try {
      const headers = buildHeaders(false);
      const [enqRes, notifRes] = await Promise.all([
        fetch('/api/enquiries?limit=100', { headers, credentials: 'include' }),
        fetch('/api/notifications', { headers, credentials: 'include' }),
      ]);
      if (enqRes.ok) {
        const enqData = await enqRes.json();
        const list = (enqData.enquiries || []) as EnquiryItem[];
        setEnquiries(list);
        setSelectedEnquiry((prev) => {
          if (prev) {
            const refreshed = list.find((item) => item.id === prev.id);
            if (refreshed) return refreshed;
          }
          return list[0] ?? null;
        });
      }
      if (notifRes.ok) {
        const notifData = await notifRes.json();
        setNotifications(notifData.notifications || []);
      }
    } finally {
      setLoadingData(false);
    }
  }, [currentUser, buildHeaders]);

  useEffect(() => {
    loadWorkspaceData();
  }, [loadWorkspaceData]);

  useEffect(() => {
    if (selectedEnquiry) {
      setNotesDraft(selectedEnquiry.progressNotes || '');
      setNotesSavedMsg(null);
    }
  }, [selectedEnquiry]);

  useEffect(() => {
    const matched = serviceHubs.find((h) => h.code === editingHubCode);
    if (matched) {
      setHubTaglineDraft(matched.tagline);
      setHubDescDraft(matched.description);
    }
  }, [editingHubCode, serviceHubs]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const endpoint = authMode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const body =
        authMode === 'register'
          ? { name, email, organization, password }
          : { email, password };
      const res = await fetch(endpoint, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'TEQUNORA-Web',
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
      } else {
        onAuthSuccess(data.user, data.token);
      }
    } catch {
      setAuthError('Unable to reach authentication server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleClientDemoSignIn = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/demo', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'TEQUNORA-Web',
        },
        body: JSON.stringify({ role: 'client' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Client preview sign-in unavailable.');
      } else {
        onAuthSuccess(data.user, data.token);
      }
    } catch {
      setAuthError('Network error signing into client preview workspace.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAdminSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAdminAuthError(null);

    if (!adminStatus?.configured) {
      if (adminPasscode.trim().length < 8) {
        setAdminAuthError('Choose a passcode with at least 8 characters.');
        return;
      }
      if (adminPasscode !== adminConfirmPasscode) {
        setAdminAuthError('Passcodes do not match.');
        return;
      }
    }

    setAdminAuthLoading(true);
    try {
      const endpoint = adminStatus?.configured
        ? '/api/auth/admin-login'
        : '/api/auth/admin-claim';
      const res = await fetch(endpoint, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'TEQUNORA-Web',
        },
        body: JSON.stringify({ passcode: adminPasscode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAdminAuthError(data.error || 'Administrator authentication failed.');
      } else {
        setAdminPasscode('');
        setAdminConfirmPasscode('');
        onAuthSuccess(data.user, data.token);
      }
    } catch {
      setAdminAuthError('Unable to verify administrator credentials.');
    } finally {
      setAdminAuthLoading(false);
    }
  };

  const handleEnquiryPatch = async (
    id: string,
    payload: { status?: EnquiryItem['status']; progressNotes?: string }
  ) => {
    setUpdatingId(id);
    setNotesSavedMsg(null);
    try {
      const res = await fetch(`/api/enquiries/${id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: buildHeaders(true),
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        setEnquiries((prev) => prev.map((item) => (item.id === id ? data.enquiry : item)));
        if (selectedEnquiry?.id === id) {
          setSelectedEnquiry(data.enquiry);
        }
        if (payload.progressNotes !== undefined) {
          setNotesSavedMsg('Progress note saved.');
        }
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleMarkAllRead = async () => {
    await fetch('/api/notifications/read-all', {
      method: 'POST',
      credentials: 'include',
      headers: buildHeaders(false),
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleSaveServiceOverride = async (e: FormEvent) => {
    e.preventDefault();
    setCmsFeedback(null);
    setCmsBusy(true);
    try {
      const res = await fetch(`/api/cms/services/${editingHubCode}`, {
        method: 'PUT',
        credentials: 'include',
        headers: buildHeaders(true),
        body: JSON.stringify({ tagline: hubTaglineDraft, description: hubDescDraft }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCmsFeedback(data.error || 'Failed to save service update.');
      } else {
        setCmsFeedback(`Division ${editingHubCode} updated live on platform.`);
        onCmsUpdated();
      }
    } finally {
      setCmsBusy(false);
    }
  };

  const handleResetServiceOverride = async () => {
    setCmsFeedback(null);
    setCmsBusy(true);
    try {
      const res = await fetch(`/api/cms/services/${editingHubCode}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: buildHeaders(false),
      });
      if (res.ok) {
        setCmsFeedback(`Division ${editingHubCode} restored to default copy.`);
        onCmsUpdated();
      }
    } finally {
      setCmsBusy(false);
    }
  };

  const handleAddPortfolio = async (e: FormEvent) => {
    e.preventDefault();
    setCmsFeedback(null);
    setCmsBusy(true);
    try {
      const res = await fetch('/api/cms/portfolio', {
        method: 'POST',
        credentials: 'include',
        headers: buildHeaders(true),
        body: JSON.stringify({
          title: newPortTitle,
          series: newPortSeries,
          primaryCategory: newPortCategory,
          mediaType: newPortMediaType,
          src: newPortSrc,
          youtubeId: newPortYoutubeId,
          externalUrl: newPortExternalUrl,
          year: newPortYear,
          summary: newPortSummary,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCmsFeedback(data.error || 'Could not add portfolio entry.');
      } else {
        setNewPortTitle('');
        setNewPortSrc('');
        setNewPortYoutubeId('');
        setNewPortExternalUrl('');
        setNewPortSummary('');
        setCmsFeedback('Portfolio project added and published live.');
        onCmsUpdated();
      }
    } finally {
      setCmsBusy(false);
    }
  };

  const handleDeletePortfolio = async (id: string) => {
    setCmsFeedback(null);
    const res = await fetch(`/api/cms/portfolio/${id}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: buildHeaders(false),
    });
    if (res.ok) {
      setCmsFeedback('Custom portfolio item removed.');
      onCmsUpdated();
    }
  };

  // Unauthenticated View
  if (!currentUser) {
    return (
      <section className="relative z-10 py-14 md:py-20">
        <div className="mx-auto max-w-[1080px] px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                TEQUNORA Account Access
              </p>
              <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Client &amp; Administrator Portal
              </h1>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Create a free TEQUNORA account to track your project inquiries, view status
                milestones, and coordinate directly with our team. Administrator operations are
                protected behind dedicated administrator authentication.
              </p>

              {/* Scoped Client Demo Preview */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-5 space-y-3">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  Client Workspace Preview
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Preview the Client Dashboard experience using sample client records only (external
                  client inquiries stay private):
                </p>
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={handleClientDemoSignIn}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-blue-500 transition-colors"
                >
                  <UserCheck className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                  <span>Open Client Preview</span>
                </button>
              </div>

              {/* Protected Administrator Console Access */}
              <div className="rounded-xl border border-amber-300/60 dark:border-amber-800/70 bg-white dark:bg-[#0D1322] p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-amber-500 shrink-0" />
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    {adminStatus && !adminStatus.configured
                      ? 'First-Run Administrator Setup'
                      : 'Administrator Console Sign-In'}
                  </p>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {adminStatus && !adminStatus.configured
                    ? 'No administrator passcode is configured yet. Set the initial administrator passcode (minimum 8 characters) to lock and access the console.'
                    : 'Enter your administrator passcode (or ADMIN_PASSCODE secret) to manage client inquiries, progress notes, services, and portfolio items.'}
                </p>

                {adminAuthError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-[11px] text-red-700 dark:text-red-300"
                  >
                    {adminAuthError}
                  </p>
                )}

                <form onSubmit={handleAdminSubmit} className="space-y-2.5">
                  <div>
                    <label htmlFor="admin-passcode-input" className="sr-only">
                      Administrator Passcode
                    </label>
                    <input
                      id="admin-passcode-input"
                      type="password"
                      required
                      minLength={adminStatus && !adminStatus.configured ? 8 : 1}
                      value={adminPasscode}
                      onChange={(e) => setAdminPasscode(e.target.value)}
                      placeholder={
                        adminStatus && !adminStatus.configured
                          ? 'Create admin passcode (min 8 chars)'
                          : 'Enter administrator passcode'
                      }
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060913] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  {adminStatus && !adminStatus.configured && (
                    <div>
                      <label htmlFor="admin-passcode-confirm" className="sr-only">
                        Confirm Administrator Passcode
                      </label>
                      <input
                        id="admin-passcode-confirm"
                        type="password"
                        required
                        minLength={8}
                        value={adminConfirmPasscode}
                        onChange={(e) => setAdminConfirmPasscode(e.target.value)}
                        placeholder="Confirm administrator passcode"
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060913] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-amber-500 focus:outline-none"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={adminAuthLoading}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-amber-600 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-60 transition-colors"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    <span>
                      {adminAuthLoading
                        ? 'Verifying...'
                        : adminStatus && !adminStatus.configured
                          ? 'Claim & Open Admin Console'
                          : 'Unlock Admin Console'}
                    </span>
                  </button>
                </form>
              </div>
            </div>

            {/* Client Account Login & Registration */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-6 md:p-8">
              <div className="mb-6 flex items-center gap-2 rounded-lg bg-slate-100 dark:bg-slate-900 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError(null);
                  }}
                  className={`flex-1 rounded-md py-2 text-xs font-semibold transition-colors ${
                    authMode === 'login'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Client Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setAuthError(null);
                  }}
                  className={`flex-1 rounded-md py-2 text-xs font-semibold transition-colors ${
                    authMode === 'register'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Create Free Account
                </button>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="mb-4 rounded-lg border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-2.5 text-xs text-red-700 dark:text-red-300"
                >
                  {authError}
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {authMode === 'register' && (
                  <>
                    <div>
                      <label htmlFor="auth-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Full Name
                      </label>
                      <input
                        id="auth-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Amara Ochieng"
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060913] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="auth-org" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Organization / Studio (Optional)
                      </label>
                      <input
                        id="auth-org"
                        type="text"
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder="Organization or Creator Brand"
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060913] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label htmlFor="auth-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060913] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="auth-password" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Password
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060913] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={onBackToPlatform}
                    className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:underline"
                  >
                    Back to Platform
                  </button>
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    {authLoading
                      ? 'Authenticating...'
                      : authMode === 'register'
                        ? 'Create Free Account'
                        : 'Sign In'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Authenticated Workspace
  const filteredEnquiries = enquiries.filter((item) => {
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    const matchesService =
      serviceFilter === 'All' ||
      (item.serviceRequested || '').toLowerCase().includes(serviceFilter.toLowerCase());
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.referenceCode.toLowerCase().includes(q) ||
      item.clientName.toLowerCase().includes(q) ||
      item.organization.toLowerCase().includes(q) ||
      item.objective.toLowerCase().includes(q);
    return matchesStatus && matchesService && matchesQuery;
  });

  const totalPages = Math.max(1, Math.ceil(filteredEnquiries.length / TABLE_PAGE_SIZE));
  const safePage = Math.min(tablePage, totalPages);
  const pagedEnquiries = filteredEnquiries.slice(
    (safePage - 1) * TABLE_PAGE_SIZE,
    safePage * TABLE_PAGE_SIZE
  );

  const unreadCount = notifications.filter((n) => !n.read).length;
  const safeSelectedLink = safeHttpUrl(selectedEnquiry?.projectLink);

  return (
    <section className="relative z-10 py-8 md:py-12">
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar Navigation */}
          <aside className="lg:w-64 shrink-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-5 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  {currentUser.role === 'admin' ? 'Administrator Console' : 'Client Dashboard'}
                </p>
                <p className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white truncate">
                  {currentUser.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {currentUser.organization}
                </p>
              </div>

              <nav className="space-y-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    activeTab === 'overview'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Overview &amp; Inquiries</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('projects')}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    activeTab === 'projects'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <FolderKanban className="h-4 w-4" />
                    <span>Project Requests</span>
                  </span>
                  <span className="font-mono tabular-nums">{enquiries.length}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('notifications')}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    activeTab === 'notifications'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Bell className="h-4 w-4" />
                    <span>Notifications</span>
                  </span>
                  {unreadCount > 0 && (
                    <span className="font-mono tabular-nums text-[11px]">{unreadCount}</span>
                  )}
                </button>

                {currentUser.role === 'admin' && (
                  <>
                    <div className="pt-3 pb-1 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Content Management
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCmsFeedback(null);
                        setActiveTab('cms-services');
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                        activeTab === 'cms-services'
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                      }`}
                    >
                      <Briefcase className="h-4 w-4" />
                      <span>Services Editor</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCmsFeedback(null);
                        setActiveTab('cms-portfolio');
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                        activeTab === 'cms-portfolio'
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <FolderPlus className="h-4 w-4" />
                        <span>Portfolio Manager</span>
                      </span>
                      <span className="font-mono tabular-nums text-[11px]">
                        +{customPortfolio.length}
                      </span>
                    </button>
                  </>
                )}
              </nav>
            </div>

            <div className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-4">
              <button
                type="button"
                onClick={onNewRequestClick}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 dark:bg-slate-100 px-3 py-2 text-xs font-semibold text-white dark:text-slate-900 hover:opacity-90"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>New Project Brief</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-red-400"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>

          {/* Main Workspace Viewport */}
          <div className="flex-1 min-w-0 space-y-6">
            {/* Contextual Workspace Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] px-6 py-4">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Workspace / {currentUser.role === 'admin' ? 'Administrator' : 'Client'} /{' '}
                  <span className="capitalize text-slate-900 dark:text-white font-medium">
                    {activeTab}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onBackToPlatform}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500"
                >
                  View Public Platform
                </button>
              </div>
            </div>

            {/* KPI Metrics Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Tracked Projects</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                  {enquiries.length}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Active Build</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                  {
                    enquiries.filter(
                      (e) => e.status === 'Assessment' || e.status === 'In Development'
                    ).length
                  }
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Core Services</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                  {SERVICE_CATALOGUE.length}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Media Evidence Reels</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                  {PROJECT_EVIDENCE_VIDEOS.length + customPortfolio.length}
                </p>
              </div>
            </div>

            {activeTab === 'cms-services' && currentUser.role === 'admin' ? (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Service Division Content Editor (A–H)
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Update service division taglines and descriptions published across the
                      platform.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {SERVICE_HUBS.map((hub) => (
                    <button
                      key={hub.code}
                      type="button"
                      onClick={() => {
                        setCmsFeedback(null);
                        setEditingHubCode(hub.code);
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        editingHubCode === hub.code
                          ? 'bg-blue-600 text-white'
                          : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {hub.code}. {hub.title}
                    </button>
                  ))}
                </div>

                {cmsFeedback && (
                  <p className="rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/35 px-4 py-2 text-xs text-emerald-700 dark:text-emerald-300">
                    {cmsFeedback}
                  </p>
                )}

                <form onSubmit={handleSaveServiceOverride} className="space-y-4">
                  <div>
                    <label htmlFor="cms-hub-tagline" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Division Tagline
                    </label>
                    <input
                      id="cms-hub-tagline"
                      type="text"
                      required
                      value={hubTaglineDraft}
                      onChange={(e) => setHubTaglineDraft(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060913] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="cms-hub-desc" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Service Description
                    </label>
                    <textarea
                      id="cms-hub-desc"
                      rows={4}
                      required
                      value={hubDescDraft}
                      onChange={(e) => setHubDescDraft(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060913] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={cmsBusy}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                      {cmsBusy ? 'Saving...' : 'Publish Service Update'}
                    </button>
                    <button
                      type="button"
                      disabled={cmsBusy}
                      onClick={handleResetServiceOverride}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-amber-500"
                    >
                      Restore Default Copy
                    </button>
                  </div>
                </form>
              </div>
            ) : activeTab === 'cms-portfolio' && currentUser.role === 'admin' ? (
              <div className="space-y-6">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-6 space-y-5">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      Add Verified Portfolio Entry
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Publish new cleared photography, cinematography, software, or web showcase
                      entries into the 9-category portfolio.
                    </p>
                  </div>

                  {cmsFeedback && (
                    <p className="rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/35 px-4 py-2 text-xs text-emerald-700 dark:text-emerald-300">
                      {cmsFeedback}
                    </p>
                  )}

                  <form onSubmit={handleAddPortfolio} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="cms-port-title" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                          Project Title *
                        </label>
                        <input
                          id="cms-port-title"
                          type="text"
                          required
                          value={newPortTitle}
                          onChange={(e) => setNewPortTitle(e.target.value)}
                          placeholder="e.g. Nairobi Corporate Portrait Session"
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060913] px-3 py-2 text-xs text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label htmlFor="cms-port-cat" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                          Portfolio Category *
                        </label>
                        <select
                          id="cms-port-cat"
                          value={newPortCategory}
                          onChange={(e) =>
                            setNewPortCategory(e.target.value as PortfolioCategory)
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060913] px-3 py-2 text-xs text-slate-900 dark:text-white"
                        >
                          {PORTFOLIO_CATEGORIES.filter((c) => c !== 'All Projects').map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label htmlFor="cms-port-type" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                          Media Type
                        </label>
                        <select
                          id="cms-port-type"
                          value={newPortMediaType}
                          onChange={(e) =>
                            setNewPortMediaType(e.target.value as 'portal' | 'image' | 'youtube')
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060913] px-3 py-2 text-xs text-slate-900 dark:text-white"
                        >
                          <option value="portal">Live Web / Software Portal</option>
                          <option value="image">Verified Image / Photography</option>
                          <option value="youtube">YouTube Production Video</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="cms-port-series" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                          Series / Client Label
                        </label>
                        <input
                          id="cms-port-series"
                          type="text"
                          value={newPortSeries}
                          onChange={(e) => setNewPortSeries(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060913] px-3 py-2 text-xs text-slate-900 dark:text-white"
                        />
                      </div>

                      <div>
                        <label htmlFor="cms-port-year" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                          Year
                        </label>
                        <input
                          id="cms-port-year"
                          type="text"
                          maxLength={4}
                          value={newPortYear}
                          onChange={(e) => setNewPortYear(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060913] px-3 py-2 text-xs text-slate-900 dark:text-white font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {newPortMediaType === 'youtube' ? (
                        <div>
                          <label htmlFor="cms-port-yt" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                            YouTube Video ID *
                          </label>
                          <input
                            id="cms-port-yt"
                            type="text"
                            required
                            value={newPortYoutubeId}
                            onChange={(e) => setNewPortYoutubeId(e.target.value)}
                            placeholder="e.g. 3C2N5W9Scjw"
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060913] px-3 py-2 text-xs text-slate-900 dark:text-white font-mono"
                          />
                        </div>
                      ) : (
                        <div>
                          <label htmlFor="cms-port-src" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                            Preview Image URL or /assets/... path (Optional)
                          </label>
                          <input
                            id="cms-port-src"
                            type="text"
                            value={newPortSrc}
                            onChange={(e) => setNewPortSrc(e.target.value)}
                            placeholder="https://... or /assets/aistudio/..."
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060913] px-3 py-2 text-xs text-slate-900 dark:text-white"
                          />
                        </div>
                      )}

                      <div>
                        <label htmlFor="cms-port-url" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                          Live Project / External URL (Optional)
                        </label>
                        <input
                          id="cms-port-url"
                          type="url"
                          value={newPortExternalUrl}
                          onChange={(e) => setNewPortExternalUrl(e.target.value)}
                          placeholder="https://..."
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060913] px-3 py-2 text-xs text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="cms-port-summary" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Project Summary *
                      </label>
                      <textarea
                        id="cms-port-summary"
                        rows={2}
                        required
                        value={newPortSummary}
                        onChange={(e) => setNewPortSummary(e.target.value)}
                        placeholder="Concise description of project deliverables and outcomes..."
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060913] px-3 py-2 text-xs text-slate-900 dark:text-white"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={cmsBusy}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                      {cmsBusy ? 'Publishing...' : 'Publish Portfolio Project'}
                    </button>
                  </form>
                </div>

                {/* Existing Custom Portfolio Entries */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-6 space-y-4">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Admin-Published Portfolio Additions ({customPortfolio.length})
                  </h3>
                  {customPortfolio.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      No custom portfolio additions published yet. All 19 baseline verified works remain active.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {customPortfolio.map((item) => (
                        <div
                          key={item.id}
                          className="py-3 flex items-center justify-between gap-4 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 dark:text-white truncate">
                              {item.title}
                            </p>
                            <p className="text-slate-500 dark:text-slate-400 truncate">
                              {item.primaryCategory} · {item.mediaType} · {item.year}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeletePortfolio(item.id)}
                            aria-label={`Delete ${item.title}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 dark:border-red-900/60 px-2.5 py-1.5 text-[11px] font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : activeTab === 'notifications' ? (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Platform Notifications
                  </h2>
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <CheckCheck className="h-4 w-4" />
                    <span>Mark all read</span>
                  </button>
                </div>

                {notifications.length === 0 ? (
                  <p className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                    No notifications recorded yet.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {notifications.map((n) => (
                      <div key={n.id} className="py-3.5 flex items-start justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">
                            {n.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                            {n.message}
                          </p>
                        </div>
                        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                          {n.read ? 'Read' : 'Unread'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                {/* Filter & Search Bar (with Service Organizer) */}
                <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="relative flex-1 min-w-[220px]">
                      <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setTablePage(1);
                        }}
                        placeholder="Search reference ID, client, or objective..."
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#060913] pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <select
                      aria-label="Filter inquiries by service division"
                      value={serviceFilter}
                      onChange={(e) => {
                        setServiceFilter(e.target.value);
                        setTablePage(1);
                      }}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#060913] px-3 py-2 text-xs font-medium text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                    >
                      <option value="All">All Service Divisions</option>
                      {SERVICE_HUBS.map((hub) => (
                        <option key={hub.code} value={hub.title}>
                          {hub.code}. {hub.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {(['All', ...STATUS_OPTIONS] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          setStatusFilter(st);
                          setTablePage(1);
                        }}
                        className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                          statusFilter === st
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Enquiries Data Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322]">
                  {loadingData ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      Loading workspace records...
                    </div>
                  ) : filteredEnquiries.length === 0 ? (
                    <div className="p-10 text-center space-y-3">
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                        No project requests match your current filter.
                      </p>
                      <button
                        type="button"
                        onClick={onNewRequestClick}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        Submit Your First Project Request
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#060913] text-slate-500 dark:text-slate-400">
                            <tr>
                              <th className="px-4 py-3 font-semibold">Reference</th>
                              <th className="px-4 py-3 font-semibold">Client &amp; Organization</th>
                              <th className="px-4 py-3 font-semibold">Service &amp; Objective</th>
                              <th className="px-4 py-3 font-semibold">Priority</th>
                              <th className="px-4 py-3 font-semibold">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {pagedEnquiries.map((item) => (
                              <tr
                                key={item.id}
                                onClick={() => setSelectedEnquiry(item)}
                                className={`cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-900/60 ${
                                  selectedEnquiry?.id === item.id
                                    ? 'bg-blue-50/50 dark:bg-blue-950/20'
                                    : ''
                                }`}
                              >
                                <td className="px-4 py-3 font-mono font-semibold text-slate-900 dark:text-white whitespace-nowrap tabular-nums">
                                  {item.referenceCode}
                                </td>
                                <td className="px-4 py-3">
                                  <p className="font-semibold text-slate-900 dark:text-white">
                                    {item.clientName}
                                  </p>
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                    {item.organization}
                                  </p>
                                </td>
                                <td className="px-4 py-3 max-w-xs">
                                  <p className="text-[11px] font-medium text-blue-600 dark:text-blue-400 truncate">
                                    {item.serviceRequested || 'Custom'}
                                  </p>
                                  <p className="truncate text-slate-600 dark:text-slate-300">
                                    {item.objective}
                                  </p>
                                </td>
                                <td className="px-4 py-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                                  {item.priority}
                                </td>
                                <td
                                  className="px-4 py-3 whitespace-nowrap"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {currentUser.role === 'admin' ? (
                                    <select
                                      aria-label={`Update status for ${item.referenceCode}`}
                                      value={item.status}
                                      disabled={updatingId === item.id}
                                      onChange={(e) =>
                                        handleEnquiryPatch(item.id, {
                                          status: e.target.value as EnquiryItem['status'],
                                        })
                                      }
                                      className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#060913] px-2 py-1 text-xs font-semibold text-slate-900 dark:text-white"
                                    >
                                      {STATUS_OPTIONS.map((opt) => (
                                        <option key={opt} value={opt}>
                                          {opt}
                                        </option>
                                      ))}
                                    </select>
                                  ) : (
                                    <span className={`font-semibold ${getStatusTextClass(item.status)}`}>
                                      {item.status}
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {totalPages > 1 && (
                        <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                          <span className="font-mono tabular-nums">
                            Page {safePage} of {totalPages} ({filteredEnquiries.length} inquiries)
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={safePage <= 1}
                              onClick={() => setTablePage((p) => Math.max(1, p - 1))}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 px-2.5 py-1 disabled:opacity-40"
                            >
                              <ChevronLeft className="h-3.5 w-3.5" />
                              <span>Prev</span>
                            </button>
                            <button
                              type="button"
                              disabled={safePage >= totalPages}
                              onClick={() => setTablePage((p) => Math.min(totalPages, p + 1))}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 px-2.5 py-1 disabled:opacity-40"
                            >
                              <span>Next</span>
                              <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Selected Enquiry Detail Panel */}
                {selectedEnquiry && (
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-6 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                      <div>
                        <p className="text-xs font-mono text-blue-600 dark:text-blue-400">
                          {selectedEnquiry.referenceCode} · {selectedEnquiry.status}
                        </p>
                        <h3 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
                          {selectedEnquiry.organization} — {selectedEnquiry.clientName}
                        </h3>
                      </div>
                      {safeSelectedLink && (
                        <a
                          href={safeSelectedLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-blue-500"
                        >
                          <span>Open Project Link</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#060913] p-4 text-xs">
                      <div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Service Requested</p>
                        <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                          {selectedEnquiry.serviceRequested || 'Custom Consultation'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Contact Phone</p>
                        <p className="mt-0.5 font-mono text-slate-900 dark:text-white tabular-nums">
                          {selectedEnquiry.phoneNumber || 'Not provided'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Target Completion</p>
                        <p className="mt-0.5 font-mono text-slate-900 dark:text-white tabular-nums">
                          {selectedEnquiry.preferredCompletionDate || 'Flexible'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Expected Budget</p>
                        <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                          {selectedEnquiry.expectedBudget || 'Quote Requested'}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white mb-1">
                          {selectedEnquiry.projectTitle || 'Objective'}
                        </p>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                          {selectedEnquiry.projectDescription || selectedEnquiry.objective}
                        </p>
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white mb-1">
                          Technical &amp; Additional Requirements
                        </p>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                          {selectedEnquiry.additionalRequirements || selectedEnquiry.requirements}
                        </p>
                      </div>
                    </div>

                    {/* Progress Notes (Admin editable, Client viewable) */}
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#060913] p-4 space-y-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          Project Progress Notes &amp; Milestones
                        </p>
                        {notesSavedMsg && (
                          <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                            {notesSavedMsg}
                          </span>
                        )}
                      </div>

                      {currentUser.role === 'admin' ? (
                        <div className="space-y-2">
                          <textarea
                            rows={2}
                            value={notesDraft}
                            onChange={(e) => setNotesDraft(e.target.value)}
                            placeholder="Record engineering/production progress notes visible to the client..."
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1322] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={updatingId === selectedEnquiry.id}
                            onClick={() =>
                              handleEnquiryPatch(selectedEnquiry.id, { progressNotes: notesDraft })
                            }
                            className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                          >
                            Save Progress Note
                          </button>
                        </div>
                      ) : (
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                          {selectedEnquiry.progressNotes ||
                            'No milestone updates recorded yet. Our team will update progress here.'}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-6 pt-2 text-xs text-slate-600 dark:text-slate-400">
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          Services:{' '}
                        </span>
                        <span>
                          {selectedEnquiry.serviceCategories.length > 0
                            ? selectedEnquiry.serviceCategories.join(', ')
                            : 'General Consultation'}
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          Live UI:{' '}
                        </span>
                        <span>
                          {selectedEnquiry.liveUiModules.length > 0
                            ? selectedEnquiry.liveUiModules.join(', ')
                            : 'Standard Responsive UI'}
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          Attached Files:{' '}
                        </span>
                        <span>
                          {selectedEnquiry.attachedFiles.length > 0
                            ? selectedEnquiry.attachedFiles.join(', ')
                            : 'None attached'}
                        </span>
                      </div>
                      {selectedEnquiry.emailDispatchNote && (
                        <div>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            Delivery Status:{' '}
                          </span>
                          <span>{selectedEnquiry.emailDispatchNote}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
