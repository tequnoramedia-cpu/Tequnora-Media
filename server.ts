import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import nodemailer from 'nodemailer';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, '.tequnora-store.json');
const PORT = Number(process.env.PORT || 3000);
const envRecipient = process.env.INQUIRY_RECIPIENT_EMAIL?.trim();
const OFFICIAL_EMAIL =
  envRecipient && envRecipient !== 'tequnoramedia@gmai.com' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(envRecipient)
    ? envRecipient
    : 'tequnoramedisa@gmail.com';
const OFFICIAL_WHATSAPP = '+254748052060';

const SERVICE_SLUGS = [
  'video-production-cinematography',
  'photography',
  'film-making-storytelling',
  'web-design-web-development',
  'software-engineering-programming',
  'application-development',
  'graphic-design-creative-digital-projects',
  'ui-ux-digital-experiences',
];

const VALID_HUB_CODES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const VALID_PORTFOLIO_CATEGORIES = [
  'Video production',
  'Photography',
  'Cinematography',
  'Film making',
  'Web development',
  'Application development',
  'Software engineering',
  'Graphic design',
  'UI/UX',
];

interface UserRecord {
  id: string;
  name: string;
  email: string;
  organization: string;
  role: 'client' | 'admin';
  passwordHash: string;
  createdAt: string;
}

interface EnquiryRecord {
  id: string;
  referenceCode: string;
  idempotencyKey?: string;
  userId: string | null;
  clientName: string;
  clientEmail: string;
  phoneNumber: string;
  organization: string;
  serviceRequested: string;
  projectTitle: string;
  projectDescription: string;
  expectedBudget: string;
  preferredCompletionDate: string;
  additionalRequirements: string;
  projectLink: string;
  objective: string;
  attachedFiles: string[];
  requirements: string;
  serviceCategories: string[];
  liveUiModules: string[];
  status: 'Submitted' | 'Assessment' | 'In Development' | 'Preview & Refinement' | 'Deployed';
  priority: 'Standard' | 'Priority' | 'Enterprise';
  progressNotes: string;
  privacyConsentAt?: string;
  emailDispatchStatus: 'sent' | 'not_configured' | 'failed';
  emailDispatchNote: string;
  createdAt: string;
  updatedAt: string;
}

interface NotificationRecord {
  id: string;
  userId: string | null;
  title: string;
  message: string;
  category: 'project' | 'platform' | 'security';
  read: boolean;
  createdAt: string;
}

interface ServiceOverrideRecord {
  tagline?: string;
  description?: string;
  updatedAt: string;
}

interface CustomPortfolioRecord {
  id: string;
  title: string;
  series: string;
  primaryCategory: string;
  categories: string[];
  mediaType: 'youtube' | 'image' | 'portal';
  duration: string;
  year: string;
  src: string;
  youtubeId?: string;
  externalUrl?: string;
  summary: string;
  details: string;
  highlights: string[];
  createdAt: string;
}

interface StoreData {
  signingSecret: string;
  adminPasswordHash?: string;
  users: UserRecord[];
  enquiries: EnquiryRecord[];
  notifications: NotificationRecord[];
  cms: {
    serviceOverrides: Record<string, ServiceOverrideRecord>;
    customPortfolio: CustomPortfolioRecord[];
  };
}

interface AuthenticatedRequest extends Request {
  authUser?: UserRecord;
  authViaCookie?: boolean;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const originalBuf = Buffer.from(originalHex, 'hex');
  if (derivedBuf.length !== originalBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, originalBuf);
}

function timingSafeComparePlain(input: string, secret: string): boolean {
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(secret).digest();
  return crypto.timingSafeEqual(a, b);
}

function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isSafeLocalAssetPath(rawPath: string): boolean {
  return /^\/assets\/[A-Za-z0-9_.\-/]+$/.test(rawPath.trim());
}

async function dispatchInquiryEmail(enquiry: EnquiryRecord): Promise<{
  status: 'sent' | 'not_configured' | 'failed';
  note: string;
}> {
  if (!isSmtpConfigured()) {
    return {
      status: 'not_configured',
      note: `Saved in TEQUNORA backend storage. External SMTP relay credentials are not configured in this environment, so please also click "Send via Email" or "Continue on WhatsApp" below to message ${OFFICIAL_EMAIL} or ${OFFICIAL_WHATSAPP} directly.`,
    };
  }

  try {
    const port = Number(process.env.SMTP_PORT || 587);
    const secure = process.env.SMTP_SECURE === 'true' || port === 465;
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || OFFICIAL_EMAIL;
    const subject = `[TEQUNORA Inquiry ${enquiry.referenceCode}] ${enquiry.serviceRequested} — ${enquiry.projectTitle}`;
    const textBody = [
      `New Client Project Inquiry (${enquiry.referenceCode})`,
      `Client Name: ${enquiry.clientName}`,
      `Email: ${enquiry.clientEmail}`,
      `Phone: ${enquiry.phoneNumber}`,
      `Organization: ${enquiry.organization}`,
      `Service Requested: ${enquiry.serviceRequested}`,
      `Project Title: ${enquiry.projectTitle}`,
      `Expected Budget: ${enquiry.expectedBudget || 'Not specified'}`,
      `Preferred Completion Date: ${enquiry.preferredCompletionDate || 'Flexible'}`,
      `Priority: ${enquiry.priority}`,
      `Selected Service Codes: ${enquiry.serviceCategories.join(', ') || 'None'}`,
      `Live UI Modules: ${enquiry.liveUiModules.join(', ') || 'None'}`,
      `Project Link: ${enquiry.projectLink}`,
      `Attached Files: ${enquiry.attachedFiles.join(', ') || 'None'}`,
      '',
      'Project Description:',
      enquiry.projectDescription,
      '',
      'Additional Requirements:',
      enquiry.additionalRequirements || 'None specified',
    ].join('\n');

    await transporter.sendMail({
      from: fromAddress,
      to: OFFICIAL_EMAIL,
      replyTo: enquiry.clientEmail,
      subject,
      text: textBody,
    });

    return {
      status: 'sent',
      note: `Saved in backend database and emailed directly to ${OFFICIAL_EMAIL}.`,
    };
  } catch (err) {
    console.error('SMTP inquiry dispatch error:', err);
    return {
      status: 'failed',
      note: `Saved in backend database, but automatic SMTP dispatch failed. Please use "Send via Email" (${OFFICIAL_EMAIL}) or WhatsApp (${OFFICIAL_WHATSAPP}) to notify our team immediately.`,
    };
  }
}

function createInitialStore(): StoreData {
  const now = new Date().toISOString();
  const clientId = 'usr_client_demo';
  const adminId = 'usr_admin_demo';

  return {
    signingSecret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
    users: [
      {
        id: clientId,
        name: 'Amara Ochieng',
        email: 'client@tequnora.platform',
        organization: 'Horizon Civic Media',
        role: 'client',
        passwordHash: hashPassword(crypto.randomBytes(24).toString('hex')),
        createdAt: now,
      },
      {
        id: adminId,
        name: 'TEQUNORA Operations Lead',
        email: 'admin@tequnora.platform',
        organization: 'TEQUNORA MEDIA',
        role: 'admin',
        passwordHash: hashPassword(crypto.randomBytes(24).toString('hex')),
        createdAt: now,
      },
    ],
    enquiries: [
      {
        id: 'enq_001',
        referenceCode: 'TEQ-2030-104',
        userId: clientId,
        clientName: 'Amara Ochieng',
        clientEmail: 'client@tequnora.platform',
        phoneNumber: '+254700104203',
        organization: 'Horizon Civic Media',
        serviceRequested: 'D. Web Design & Web Development',
        projectTitle: 'TEQUNORA Live UI & Vision 2030 Media Hub',
        projectDescription:
          'Integrate Live UI immersive hero, 14 Vision 2030 documentary reels, interactive service detail hubs, and client project intake workflow.',
        expectedBudget: 'Custom Quote',
        preferredCompletionDate: '2026-12-20',
        additionalRequirements:
          'Dynamic UI, Ambient UI particle network, Fluid page transitions, Reduced-motion accessibility, and Dark/Light theme support.',
        projectLink: 'https://tequnora-project-gallery.lovable.app',
        objective:
          'Integrate Live UI immersive hero, 14 Vision 2030 documentary reels, interactive service detail hubs, and client project intake workflow.',
        attachedFiles: [
          'Tequnora_Channel_Media_Production_Logo_86c6725f.png',
          'Vision_2030_Master_Reel_Pack_14_Videos.mp4',
        ],
        requirements:
          'Dynamic UI, Ambient UI particle network, Fluid page transitions, Reduced-motion accessibility, and Dark/Light theme support.',
        serviceCategories: ['01', '04', '05', '10', '11'],
        liveUiModules: ['Dynamic UI', 'Ambient UI', 'Immersive UI', 'Micro-interactions'],
        status: 'In Development',
        priority: 'Enterprise',
        progressNotes: 'Core service divisions A–H and Live UI modules integrated on staging.',
        emailDispatchStatus: 'not_configured',
        emailDispatchNote: 'Seeded platform project record.',
        createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
        updatedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
      },
      {
        id: 'enq_002',
        referenceCode: 'TEQ-2030-109',
        userId: clientId,
        clientName: 'Amara Ochieng',
        clientEmail: 'client@tequnora.platform',
        phoneNumber: '+254700109203',
        organization: 'Horizon Civic Media',
        serviceRequested: 'E. Software Engineering & Programming',
        projectTitle: 'Client Portal & Milestone Tracking System',
        projectDescription:
          'Build an interactive project search and client brief intake pipeline with database persistence and real-time milestone notifications.',
        expectedBudget: 'Milestone Tiers',
        preferredCompletionDate: '2026-12-28',
        additionalRequirements:
          'Software engineering, backend databases, role-based Client and Administrator dashboards, and testing & debugging verification.',
        projectLink: 'https://tequnora-platform-in-0su7.bolt.host',
        objective:
          'Build an interactive project search and client brief intake pipeline with database persistence and real-time milestone notifications.',
        attachedFiles: ['Architecture_Brief_v2.pdf', 'Brand_Typography_Specs.zip'],
        requirements:
          'Software engineering, backend databases, role-based Client and Administrator dashboards, and testing & debugging verification.',
        serviceCategories: ['05', '06', '07', '08', '09'],
        liveUiModules: ['Generative UI', 'Real-Time UI', 'Reactive UI'],
        status: 'Preview & Refinement',
        priority: 'Priority',
        progressNotes: 'Cross-device QA checks and input validation rules completed.',
        emailDispatchStatus: 'not_configured',
        emailDispatchNote: 'Seeded platform project record.',
        createdAt: new Date(Date.now() - 86400000 * 9).toISOString(),
        updatedAt: new Date(Date.now() - 3600000 * 18).toISOString(),
      },
    ],
    notifications: [
      {
        id: 'notif_1',
        userId: clientId,
        title: 'Project TEQ-2030-104 entered Development',
        message: 'Live UI & Vision 2030 media evidence modules are now integrated in staging.',
        category: 'project',
        read: false,
        createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
      },
      {
        id: 'notif_2',
        userId: clientId,
        title: 'Preview & Refinement ready for TEQ-2030-109',
        message: 'QA cross-browser and reduced-motion accessibility checks passed.',
        category: 'platform',
        read: false,
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
    ],
    cms: {
      serviceOverrides: {},
      customPortfolio: [],
    },
  };
}

function normalizeEnquiry(e: Partial<EnquiryRecord>): EnquiryRecord {
  return {
    id: e.id || `enq_${crypto.randomUUID().slice(0, 8)}`,
    referenceCode: e.referenceCode || 'TEQ-2030-100',
    idempotencyKey: e.idempotencyKey,
    userId: e.userId ?? null,
    clientName: e.clientName || 'Client',
    clientEmail: e.clientEmail || '',
    phoneNumber: e.phoneNumber || '',
    organization: e.organization || 'Independent Client',
    serviceRequested: e.serviceRequested || 'Custom Multi-Service Engagement',
    projectTitle: e.projectTitle || (e.objective ? e.objective.slice(0, 64) : 'TEQUNORA Project'),
    projectDescription: e.projectDescription || e.objective || '',
    expectedBudget: e.expectedBudget || '',
    preferredCompletionDate: e.preferredCompletionDate || '',
    additionalRequirements: e.additionalRequirements || e.requirements || '',
    projectLink: e.projectLink || 'New Build / Greenfield Project',
    objective: e.objective || e.projectDescription || '',
    attachedFiles: Array.isArray(e.attachedFiles) ? e.attachedFiles : [],
    requirements: e.requirements || e.additionalRequirements || '',
    serviceCategories: Array.isArray(e.serviceCategories) ? e.serviceCategories : [],
    liveUiModules: Array.isArray(e.liveUiModules) ? e.liveUiModules : [],
    status: e.status || 'Submitted',
    priority: e.priority || 'Standard',
    progressNotes: typeof e.progressNotes === 'string' ? e.progressNotes : '',
    privacyConsentAt: e.privacyConsentAt,
    emailDispatchStatus: e.emailDispatchStatus || 'not_configured',
    emailDispatchNote: e.emailDispatchNote || 'Stored in TEQUNORA backend database.',
    createdAt: e.createdAt || new Date().toISOString(),
    updatedAt: e.updatedAt || new Date().toISOString(),
  };
}

function loadStore(): StoreData {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw) as StoreData;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.enquiries)) {
        parsed.enquiries = parsed.enquiries.map(normalizeEnquiry);
        if (!parsed.cms || typeof parsed.cms !== 'object') {
          parsed.cms = { serviceOverrides: {}, customPortfolio: [] };
        }
        if (!parsed.cms.serviceOverrides || typeof parsed.cms.serviceOverrides !== 'object') {
          parsed.cms.serviceOverrides = {};
        }
        if (!Array.isArray(parsed.cms.customPortfolio)) {
          parsed.cms.customPortfolio = [];
        }
        return parsed;
      }
    }
  } catch {
    // Fallback to initial store if unreadable
  }
  const initial = createInitialStore();
  saveStore(initial);
  return initial;
}

function saveStore(data: StoreData): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function signToken(payload: { sub: string; role: string; exp: number }, secret: string): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(
  token: string,
  secret: string
): { sub: string; role: string; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      sub: string;
      role: string;
      exp: number;
    };
    if (!parsed || typeof parsed.sub !== 'string' || typeof parsed.exp !== 'number') return null;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function sanitizeUser(user: UserRecord) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    organization: user.organization,
    role: user.role,
    createdAt: user.createdAt,
  };
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^0-9]/g, '');
  return digits.length >= 7 && digits.length <= 16;
}

function getBaseUrl(req: Request): string {
  if (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL') {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const host = req.headers['x-forwarded-host'] || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function setSessionCookie(res: Response, token: string): void {
  const maxAgeSec = 7 * 86400;
  res.setHeader(
    'Set-Cookie',
    `tequnora_session=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function clearSessionCookie(res: Response): void {
  res.setHeader(
    'Set-Cookie',
    'tequnora_session=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned'
  );
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  const store = loadStore();

  // Sliding-window rate limiter per IP + bucket
  const rateBuckets = new Map<string, number[]>();
  function checkRateLimit(bucket: string, limit: number, windowMs: number) {
    return (req: Request, res: Response, next: NextFunction) => {
      const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
      const key = `${bucket}:${clientIp}`;
      const now = Date.now();
      const cutoff = now - windowMs;
      const timestamps = (rateBuckets.get(key) || []).filter((ts) => ts > cutoff);
      if (timestamps.length >= limit) {
        res.status(429).json({
          error: 'Too many requests in a short window. Please pause briefly and try again.',
        });
        return;
      }
      timestamps.push(now);
      rateBuckets.set(key, timestamps);
      if (rateBuckets.size > 2000) {
        for (const [k, list] of rateBuckets.entries()) {
          if (list.every((ts) => ts <= cutoff)) {
            rateBuckets.delete(k);
          }
        }
      }
      next();
    };
  }

  // HTTP security & cache headers
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    if (req.path.startsWith('/api/')) {
      res.setHeader('Cache-Control', 'no-store');
    } else if (req.path.startsWith('/assets/')) {
      res.setHeader('Cache-Control', 'public, max-age=86400');
    }
    next();
  });

  function extractToken(req: Request): { token: string | null; viaCookie: boolean } {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return { token: authHeader.slice(7).trim(), viaCookie: false };
    }
    const cookieHeader = req.headers.cookie;
    if (cookieHeader) {
      const cookies = cookieHeader.split(';').map((c) => c.trim());
      for (const item of cookies) {
        if (item.startsWith('tequnora_session=')) {
          const val = decodeURIComponent(item.slice('tequnora_session='.length));
          if (val) return { token: val, viaCookie: true };
        }
      }
    }
    return { token: null, viaCookie: false };
  }

  function attachAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
    const { token, viaCookie } = extractToken(req);
    if (token) {
      const payload = verifyToken(token, store.signingSecret);
      if (payload) {
        const user = store.users.find((u) => u.id === payload.sub);
        if (user) {
          req.authUser = user;
          req.authViaCookie = viaCookie;
        }
      }
    }
    next();
  }

  function verifyCookieCsrf(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    const method = req.method.toUpperCase();
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      next();
      return;
    }
    if (!req.authViaCookie) {
      next();
      return;
    }
    const xRequestedWith = req.get('x-requested-with');
    if (xRequestedWith === 'TEQUNORA-Web') {
      next();
      return;
    }
    const originHeader = req.get('origin');
    const expectedHost = (req.get('x-forwarded-host') || req.get('host') || '').toLowerCase();
    if (originHeader && expectedHost) {
      try {
        const originHost = new URL(originHeader).host.toLowerCase();
        if (originHost === expectedHost) {
          next();
          return;
        }
      } catch {
        // Invalid origin header falls through to 403
      }
    }
    res.status(403).json({ error: 'Cross-origin cookie request verification failed.' });
  }

  app.use(attachAuth);
  app.use('/api', verifyCookieCsrf);

  function verifyAdminCredential(passcode: string): boolean {
    const envPass = process.env.ADMIN_PASSCODE?.trim();
    if (envPass) {
      return timingSafeComparePlain(passcode, envPass);
    }
    if (store.adminPasswordHash) {
      return verifyPassword(passcode, store.adminPasswordHash);
    }
    return false;
  }

  function getOrEnsureAdminUser(): UserRecord {
    let admin = store.users.find((u) => u.id === 'usr_admin_demo' || u.role === 'admin');
    if (!admin) {
      admin = {
        id: 'usr_admin_demo',
        name: 'TEQUNORA Operations Lead',
        email: 'admin@tequnora.platform',
        organization: 'TEQUNORA MEDIA',
        role: 'admin',
        passwordHash: hashPassword(crypto.randomBytes(24).toString('hex')),
        createdAt: new Date().toISOString(),
      };
      store.users.push(admin);
      saveStore(store);
    }
    return admin;
  }

  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    res
      .type('text/plain')
      .send(`User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    const paths = [
      '/',
      '/services',
      '/portfolio',
      '/workflow',
      '/faq',
      '/contact',
      ...SERVICE_SLUGS.map((slug) => `/services/${slug}`),
    ];
    const lastmod = new Date().toISOString().split('T')[0];
    const urlsXml = paths
      .map(
        (routePath) =>
          `  <url>\n    <loc>${baseUrl}${routePath}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n  </url>`
      )
      .join('\n');

    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`
      );
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      platform: 'TEQUNORA MEDIA',
      smtpConfigured: isSmtpConfigured(),
      officialEmail: OFFICIAL_EMAIL,
      whatsappNumber: OFFICIAL_WHATSAPP,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/config/public', (_req: Request, res: Response) => {
    res.json({
      companyName: 'TEQUNORA MEDIA',
      officialEmail: OFFICIAL_EMAIL,
      whatsappNumber: OFFICIAL_WHATSAPP,
      smtpConfigured: isSmtpConfigured(),
    });
  });

  app.get('/api/auth/admin-status', (_req: Request, res: Response) => {
    const envConfigured = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const claimed = Boolean(store.adminPasswordHash);
    res.json({
      envConfigured,
      claimed,
      configured: envConfigured || claimed,
    });
  });

  app.post(
    '/api/auth/admin-claim',
    checkRateLimit('auth', 20, 60_000),
    (req: Request, res: Response) => {
      if (process.env.ADMIN_PASSCODE?.trim() || store.adminPasswordHash) {
        res.status(409).json({
          error: 'Administrator passcode is already configured. Please sign in with it.',
        });
        return;
      }
      const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
      if (passcode.length < 8 || passcode.length > 128) {
        res.status(400).json({
          error: 'Administrator passcode must be between 8 and 128 characters.',
        });
        return;
      }

      store.adminPasswordHash = hashPassword(passcode);
      const adminUser = getOrEnsureAdminUser();
      saveStore(store);

      const token = signToken(
        { sub: adminUser.id, role: adminUser.role, exp: Date.now() + 7 * 86400000 },
        store.signingSecret
      );
      setSessionCookie(res, token);
      res.status(201).json({ user: sanitizeUser(adminUser), token });
    }
  );

  app.post(
    '/api/auth/admin-login',
    checkRateLimit('auth', 25, 60_000),
    (req: Request, res: Response) => {
      const envConfigured = Boolean(process.env.ADMIN_PASSCODE?.trim());
      if (!envConfigured && !store.adminPasswordHash) {
        res.status(403).json({
          error: 'Administrator passcode has not been claimed yet. Complete first-run setup first.',
        });
        return;
      }

      const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
      if (!passcode || !verifyAdminCredential(passcode)) {
        res.status(401).json({ error: 'Invalid administrator passcode.' });
        return;
      }

      const adminUser = getOrEnsureAdminUser();
      const token = signToken(
        { sub: adminUser.id, role: adminUser.role, exp: Date.now() + 7 * 86400000 },
        store.signingSecret
      );
      setSessionCookie(res, token);
      res.json({ user: sanitizeUser(adminUser), token });
    }
  );

  app.get('/api/auth/me', (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }
    res.json({ user: sanitizeUser(req.authUser) });
  });

  app.post(
    '/api/auth/register',
    checkRateLimit('auth', 20, 60_000),
    (req: Request, res: Response) => {
      const { name, email, organization, password } = req.body ?? {};
      const cleanName = typeof name === 'string' ? name.trim().slice(0, 120) : '';
      const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase().slice(0, 160) : '';
      const cleanOrg = typeof organization === 'string' ? organization.trim().slice(0, 120) : '';
      const cleanPassword = typeof password === 'string' ? password : '';

      if (cleanName.length < 2) {
        res.status(400).json({ error: 'Please enter your full name (minimum 2 characters).' });
        return;
      }
      if (!isValidEmail(cleanEmail)) {
        res.status(400).json({ error: 'Please provide a valid email address.' });
        return;
      }
      if (cleanPassword.length < 6 || cleanPassword.length > 128) {
        res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
        return;
      }
      if (store.users.some((u) => u.email === cleanEmail)) {
        res.status(409).json({ error: 'An account with this email already exists.' });
        return;
      }

      const newUser: UserRecord = {
        id: `usr_${crypto.randomUUID().slice(0, 8)}`,
        name: cleanName,
        email: cleanEmail,
        organization: cleanOrg || 'Independent Creator',
        role: 'client',
        passwordHash: hashPassword(cleanPassword),
        createdAt: new Date().toISOString(),
      };

      store.users.push(newUser);
      store.notifications.unshift({
        id: `notif_${crypto.randomUUID().slice(0, 8)}`,
        userId: newUser.id,
        title: 'Welcome to TEQUNORA MEDIA',
        message:
          'Your client workspace is active. Submit a project inquiry or track milestones anytime.',
        category: 'platform',
        read: false,
        createdAt: new Date().toISOString(),
      });
      saveStore(store);

      const token = signToken(
        { sub: newUser.id, role: newUser.role, exp: Date.now() + 7 * 86400000 },
        store.signingSecret
      );
      setSessionCookie(res, token);
      res.status(201).json({ user: sanitizeUser(newUser), token });
    }
  );

  app.post(
    '/api/auth/login',
    checkRateLimit('auth', 25, 60_000),
    (req: Request, res: Response) => {
      const { email, password } = req.body ?? {};
      const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
      const cleanPassword = typeof password === 'string' ? password : '';

      const user = store.users.find((u) => u.email === cleanEmail);
      if (!user) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      if (user.role === 'admin') {
        if (!verifyAdminCredential(cleanPassword)) {
          res.status(401).json({ error: 'Invalid administrator credentials.' });
          return;
        }
      } else if (!verifyPassword(cleanPassword, user.passwordHash)) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const token = signToken(
        { sub: user.id, role: user.role, exp: Date.now() + 7 * 86400000 },
        store.signingSecret
      );
      setSessionCookie(res, token);
      res.json({ user: sanitizeUser(user), token });
    }
  );

  app.post(
    '/api/auth/demo',
    checkRateLimit('auth', 25, 60_000),
    (req: Request, res: Response) => {
      if (req.body?.role === 'admin') {
        res.status(403).json({
          error:
            'Administrator console requires verified administrator authentication and cannot be bypassed via preview mode.',
        });
        return;
      }
      const user = store.users.find((u) => u.role === 'client');
      if (!user) {
        res.status(404).json({ error: 'Client preview profile unavailable.' });
        return;
      }
      const token = signToken(
        { sub: user.id, role: user.role, exp: Date.now() + 7 * 86400000 },
        store.signingSecret
      );
      setSessionCookie(res, token);
      res.json({ user: sanitizeUser(user), token });
    }
  );

  app.post('/api/auth/logout', (_req: Request, res: Response) => {
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  app.get('/api/enquiries', (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Authentication required to access workspace projects.' });
      return;
    }
    const baseItems =
      req.authUser.role === 'admin'
        ? store.enquiries
        : store.enquiries.filter(
            (e) => e.userId === req.authUser?.id || e.clientEmail === req.authUser?.email
          );

    const statusParam = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const serviceParam = typeof req.query.service === 'string' ? req.query.service.trim().toLowerCase() : '';
    const qParam = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);

    const filtered = baseItems.filter((item) => {
      if (statusParam && statusParam !== 'All' && item.status !== statusParam) {
        return false;
      }
      if (
        serviceParam &&
        serviceParam !== 'all' &&
        !item.serviceRequested.toLowerCase().includes(serviceParam)
      ) {
        return false;
      }
      if (qParam) {
        const matched =
          item.referenceCode.toLowerCase().includes(qParam) ||
          item.clientName.toLowerCase().includes(qParam) ||
          item.organization.toLowerCase().includes(qParam) ||
          item.projectTitle.toLowerCase().includes(qParam) ||
          item.objective.toLowerCase().includes(qParam);
        if (!matched) return false;
      }
      return true;
    });

    const pageItems = filtered.slice(offset, offset + limit);

    res.json({
      enquiries: pageItems,
      totalCount: filtered.length,
      limit,
      offset,
      stats: {
        total: baseItems.length,
        inProgress: baseItems.filter(
          (e) => e.status === 'Assessment' || e.status === 'In Development'
        ).length,
        reviewReady: baseItems.filter((e) => e.status === 'Preview & Refinement').length,
        deployed: baseItems.filter((e) => e.status === 'Deployed').length,
      },
    });
  });

  app.post(
    '/api/enquiries',
    checkRateLimit('enquiries', 15, 60_000),
    async (req: AuthenticatedRequest, res: Response) => {
      const body = req.body ?? {};
      const clientName = typeof body.clientName === 'string' ? body.clientName.trim().slice(0, 160) : '';
      const clientEmail =
        typeof body.clientEmail === 'string' ? body.clientEmail.trim().toLowerCase().slice(0, 160) : '';
      const phoneNumber = typeof body.phoneNumber === 'string' ? body.phoneNumber.trim().slice(0, 40) : '';
      const organization =
        typeof body.organization === 'string'
          ? body.organization.trim().slice(0, 160) || 'Independent Client'
          : 'Independent Client';
      const serviceRequested =
        typeof body.serviceRequested === 'string' ? body.serviceRequested.trim().slice(0, 160) : '';
      const projectTitle = typeof body.projectTitle === 'string' ? body.projectTitle.trim().slice(0, 180) : '';
      const rawDescription =
        typeof body.projectDescription === 'string'
          ? body.projectDescription.trim().slice(0, 3000)
          : typeof body.objective === 'string'
            ? body.objective.trim().slice(0, 3000)
            : '';
      const expectedBudget =
        typeof body.expectedBudget === 'string' ? body.expectedBudget.trim().slice(0, 120) : '';
      const preferredCompletionDate =
        typeof body.preferredCompletionDate === 'string'
          ? body.preferredCompletionDate.trim().slice(0, 40)
          : '';
      const additionalRequirements =
        typeof body.additionalRequirements === 'string'
          ? body.additionalRequirements.trim().slice(0, 1500)
          : typeof body.requirements === 'string'
            ? body.requirements.trim().slice(0, 1500)
            : '';
      const projectLink = typeof body.projectLink === 'string' ? body.projectLink.trim().slice(0, 500) : '';
      const privacyConsent = body.privacyConsent === true;
      const idempotencyKey =
        typeof body.idempotencyKey === 'string' ? body.idempotencyKey.trim().slice(0, 120) : '';
      const priority =
        body.priority === 'Enterprise' || body.priority === 'Priority' ? body.priority : 'Standard';
      const attachedFiles = Array.isArray(body.attachedFiles)
        ? body.attachedFiles
            .filter((f: unknown): f is string => typeof f === 'string' && f.trim().length > 0)
            .map((f: string) => f.trim().slice(0, 160))
            .slice(0, 12)
        : [];
      const serviceCategories = Array.isArray(body.serviceCategories)
        ? body.serviceCategories
            .filter((c: unknown): c is string => typeof c === 'string')
            .map((c: string) => c.trim().slice(0, 12))
            .slice(0, 14)
        : [];
      const liveUiModules = Array.isArray(body.liveUiModules)
        ? body.liveUiModules
            .filter((m: unknown): m is string => typeof m === 'string')
            .map((m: string) => m.trim().slice(0, 60))
            .slice(0, 12)
        : [];

      if (clientName.length < 2) {
        res.status(400).json({ error: 'Client full name is required (minimum 2 characters).' });
        return;
      }
      if (!isValidEmail(clientEmail)) {
        res.status(400).json({ error: 'A valid client email address is required.' });
        return;
      }
      if (!isValidPhone(phoneNumber)) {
        res.status(400).json({ error: 'A valid contact phone or WhatsApp number is required.' });
        return;
      }
      if (serviceRequested.length < 2) {
        res.status(400).json({ error: 'Please choose the service requested.' });
        return;
      }
      if (projectTitle.length < 3) {
        res.status(400).json({ error: 'Please enter a concise project title (minimum 3 characters).' });
        return;
      }
      if (rawDescription.length < 10) {
        res.status(400).json({
          error: 'Please provide a project description (minimum 10 characters).',
        });
        return;
      }
      if (!preferredCompletionDate) {
        res.status(400).json({ error: 'Please select a preferred completion date.' });
        return;
      }
      if (projectLink && !isSafeHttpUrl(projectLink)) {
        res.status(400).json({
          error: 'Reference website URL must start with https:// or http://.',
        });
        return;
      }
      if (!privacyConsent) {
        res.status(400).json({
          error: 'Please confirm the Privacy & Data Protection notice before submitting your inquiry.',
        });
        return;
      }

      if (idempotencyKey) {
        const existingByKey = store.enquiries.find((e) => e.idempotencyKey === idempotencyKey);
        if (existingByKey) {
          res.status(409).json({
            error: `Duplicate submission blocked. This inquiry was already recorded as ${existingByKey.referenceCode}.`,
            referenceCode: existingByKey.referenceCode,
          });
          return;
        }
      }

      const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
      const recentDuplicate = store.enquiries.find(
        (e) =>
          e.clientEmail === clientEmail &&
          e.projectTitle.toLowerCase() === projectTitle.toLowerCase() &&
          e.serviceRequested.toLowerCase() === serviceRequested.toLowerCase() &&
          new Date(e.createdAt).getTime() >= tenMinutesAgo
      );
      if (recentDuplicate) {
        res.status(409).json({
          error: `A matching inquiry for "${projectTitle}" was already submitted recently (Reference: ${recentDuplicate.referenceCode}).`,
          referenceCode: recentDuplicate.referenceCode,
        });
        return;
      }

      const now = new Date().toISOString();
      const refNum = Math.floor(200 + Math.random() * 799);
      const created: EnquiryRecord = {
        id: `enq_${crypto.randomUUID().slice(0, 8)}`,
        referenceCode: `TEQ-2030-${refNum}`,
        idempotencyKey: idempotencyKey || undefined,
        userId: req.authUser ? req.authUser.id : null,
        clientName,
        clientEmail,
        phoneNumber,
        organization,
        serviceRequested,
        projectTitle,
        projectDescription: rawDescription,
        expectedBudget,
        preferredCompletionDate,
        additionalRequirements,
        projectLink: projectLink || 'New Build / Greenfield Project',
        objective: `${projectTitle} — ${rawDescription}`,
        attachedFiles,
        requirements: additionalRequirements || 'Standard TEQUNORA assessment & responsive optimization.',
        serviceCategories,
        liveUiModules,
        status: 'Submitted',
        priority,
        progressNotes: 'Inquiry recorded and queued for initial assessment.',
        privacyConsentAt: now,
        emailDispatchStatus: 'not_configured',
        emailDispatchNote: '',
        createdAt: now,
        updatedAt: now,
      };

      const dispatchResult = await dispatchInquiryEmail(created);
      created.emailDispatchStatus = dispatchResult.status;
      created.emailDispatchNote = dispatchResult.note;

      store.enquiries.unshift(created);
      if (req.authUser) {
        store.notifications.unshift({
          id: `notif_${crypto.randomUUID().slice(0, 8)}`,
          userId: req.authUser.id,
          title: `Project Request ${created.referenceCode} Received`,
          message: `${created.projectTitle} (${created.serviceRequested}) has been queued for assessment.`,
          category: 'project',
          read: false,
          createdAt: now,
        });
      }
      saveStore(store);

      res.status(201).json({ enquiry: created });
    }
  );

  app.patch('/api/enquiries/:id', (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser || req.authUser.role !== 'admin') {
      res.status(403).json({ error: 'Administrator privileges required to update project status.' });
      return;
    }
    const { id } = req.params;
    const { status, progressNotes } = req.body ?? {};
    const validStatuses = [
      'Submitted',
      'Assessment',
      'In Development',
      'Preview & Refinement',
      'Deployed',
    ];

    const item = store.enquiries.find((e) => e.id === id);
    if (!item) {
      res.status(404).json({ error: 'Project enquiry not found.' });
      return;
    }

    if (status !== undefined) {
      if (!validStatuses.includes(status)) {
        res.status(400).json({ error: 'Invalid workflow status.' });
        return;
      }
      item.status = status;
    }

    if (typeof progressNotes === 'string') {
      item.progressNotes = progressNotes.trim().slice(0, 2000);
    }

    item.updatedAt = new Date().toISOString();

    if (item.userId && status !== undefined) {
      store.notifications.unshift({
        id: `notif_${crypto.randomUUID().slice(0, 8)}`,
        userId: item.userId,
        title: `${item.referenceCode} moved to ${status}`,
        message:
          item.progressNotes || `TEQUNORA engineering updated your project milestone to "${status}".`,
        category: 'project',
        read: false,
        createdAt: item.updatedAt,
      });
    }
    saveStore(store);

    res.json({ enquiry: item });
  });

  // Public CMS read for custom portfolio items & service division descriptions
  app.get('/api/cms', (_req: Request, res: Response) => {
    res.json({
      serviceOverrides: store.cms.serviceOverrides,
      customPortfolio: store.cms.customPortfolio,
    });
  });

  // Admin: update service division tagline/description
  app.put('/api/cms/services/:code', (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser || req.authUser.role !== 'admin') {
      res.status(403).json({ error: 'Administrator privileges required.' });
      return;
    }
    const code = String(req.params.code || '').toUpperCase();
    if (!VALID_HUB_CODES.includes(code)) {
      res.status(400).json({ error: 'Invalid service division code.' });
      return;
    }
    const tagline = typeof req.body?.tagline === 'string' ? req.body.tagline.trim().slice(0, 180) : '';
    const description =
      typeof req.body?.description === 'string' ? req.body.description.trim().slice(0, 1500) : '';

    if (tagline.length < 4 && description.length < 10) {
      res.status(400).json({ error: 'Provide a tagline or description update.' });
      return;
    }

    store.cms.serviceOverrides[code] = {
      ...(tagline ? { tagline } : {}),
      ...(description ? { description } : {}),
      updatedAt: new Date().toISOString(),
    };
    saveStore(store);
    res.json({ serviceOverrides: store.cms.serviceOverrides });
  });

  app.delete('/api/cms/services/:code', (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser || req.authUser.role !== 'admin') {
      res.status(403).json({ error: 'Administrator privileges required.' });
      return;
    }
    const code = String(req.params.code || '').toUpperCase();
    delete store.cms.serviceOverrides[code];
    saveStore(store);
    res.json({ serviceOverrides: store.cms.serviceOverrides });
  });

  // Admin: add a verified portfolio project entry
  app.post('/api/cms/portfolio', (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser || req.authUser.role !== 'admin') {
      res.status(403).json({ error: 'Administrator privileges required.' });
      return;
    }
    const body = req.body ?? {};
    const title = typeof body.title === 'string' ? body.title.trim().slice(0, 140) : '';
    const series = typeof body.series === 'string' ? body.series.trim().slice(0, 100) : 'TEQUNORA Production';
    const primaryCategory =
      typeof body.primaryCategory === 'string' && VALID_PORTFOLIO_CATEGORIES.includes(body.primaryCategory)
        ? body.primaryCategory
        : 'Web development';
    const mediaType =
      body.mediaType === 'youtube' || body.mediaType === 'image' || body.mediaType === 'portal'
        ? body.mediaType
        : 'portal';
    const rawSrc = typeof body.src === 'string' ? body.src.trim().slice(0, 400) : '';
    const rawExternal = typeof body.externalUrl === 'string' ? body.externalUrl.trim().slice(0, 400) : '';
    const rawYoutubeId = typeof body.youtubeId === 'string' ? body.youtubeId.trim() : '';
    const summary = typeof body.summary === 'string' ? body.summary.trim().slice(0, 500) : '';
    const details = typeof body.details === 'string' ? body.details.trim().slice(0, 1000) : summary;
    const year =
      typeof body.year === 'string' && /^\d{4}$/.test(body.year.trim()) ? body.year.trim() : '2026';

    if (title.length < 3) {
      res.status(400).json({ error: 'Portfolio title is required (minimum 3 characters).' });
      return;
    }
    if (summary.length < 10) {
      res.status(400).json({ error: 'Portfolio summary is required (minimum 10 characters).' });
      return;
    }

    let safeSrc = '/assets/aistudio/Creative___Tech_Journey_53c5dd6f.png';
    if (mediaType === 'youtube') {
      if (!/^[A-Za-z0-9_-]{6,20}$/.test(rawYoutubeId)) {
        res.status(400).json({ error: 'A valid YouTube video ID is required for YouTube embeds.' });
        return;
      }
      safeSrc = `https://www.youtube.com/embed/${rawYoutubeId}?rel=0`;
    } else if (rawSrc) {
      if (!isSafeLocalAssetPath(rawSrc) && !isSafeHttpUrl(rawSrc)) {
        res.status(400).json({ error: 'Media source must be a local /assets/ path or https:// URL.' });
        return;
      }
      safeSrc = rawSrc;
    }

    if (rawExternal && !isSafeHttpUrl(rawExternal)) {
      res.status(400).json({ error: 'External URL must start with https:// or http://.' });
      return;
    }

    const created: CustomPortfolioRecord = {
      id: `cms_${crypto.randomUUID().slice(0, 8)}`,
      title,
      series,
      primaryCategory,
      categories: [primaryCategory],
      mediaType,
      duration: mediaType === 'youtube' ? 'YouTube' : mediaType === 'portal' ? 'Live Project' : 'Media Asset',
      year,
      src: safeSrc,
      ...(mediaType === 'youtube' ? { youtubeId: rawYoutubeId } : {}),
      ...(rawExternal ? { externalUrl: rawExternal } : {}),
      summary,
      details,
      highlights: [primaryCategory, year],
      createdAt: new Date().toISOString(),
    };

    store.cms.customPortfolio.unshift(created);
    saveStore(store);
    res.status(201).json({ item: created, customPortfolio: store.cms.customPortfolio });
  });

  app.delete('/api/cms/portfolio/:id', (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser || req.authUser.role !== 'admin') {
      res.status(403).json({ error: 'Administrator privileges required.' });
      return;
    }
    const { id } = req.params;
    const before = store.cms.customPortfolio.length;
    store.cms.customPortfolio = store.cms.customPortfolio.filter((item) => item.id !== id);
    if (store.cms.customPortfolio.length === before) {
      res.status(404).json({ error: 'Custom portfolio entry not found.' });
      return;
    }
    saveStore(store);
    res.json({ customPortfolio: store.cms.customPortfolio });
  });

  app.get('/api/notifications', (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    const list =
      req.authUser.role === 'admin'
        ? store.notifications.slice(0, 20)
        : store.notifications.filter((n) => n.userId === req.authUser?.id).slice(0, 20);
    res.json({ notifications: list });
  });

  app.post('/api/notifications/read-all', (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    for (const notif of store.notifications) {
      if (req.authUser.role === 'admin' || notif.userId === req.authUser.id) {
        notif.read = true;
      }
    }
    saveStore(store);
    res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TEQUNORA platform running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TEQUNORA server:', err);
  process.exit(1);
});
