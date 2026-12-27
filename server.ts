import 'dotenv/config';
import crypto from 'crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const INSTAGRAM_GRAPH_BASE = 'https://graph.instagram.com/v21.0';
const RESEND_API_URL = 'https://api.resend.com/emails';

interface InstagramGraphMediaItem {
  id?: string;
  caption?: string;
  media_type?: string;
  media_product_type?: string;
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
  timestamp?: string;
  like_count?: number;
  comments_count?: number;
}

interface InstagramGraphProfile {
  username?: string;
  followers_count?: number;
  media_count?: number;
}

function sanitizeInstagramPermalink(rawUrl?: string): { url: string; shortcode: string } | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (host !== 'instagram.com' && host !== 'www.instagram.com') return null;
    const match = parsed.pathname.match(/^\/(?:reel|reels|p|tv)\/([A-Za-z0-9_-]{5,32})\/?/);
    if (!match) return null;
    const shortcode = match[1];
    return {
      shortcode,
      url: `https://www.instagram.com/reel/${shortcode}/`,
    };
  } catch {
    return null;
  }
}

function sanitizeHttpsImageUrl(rawUrl?: string): string | undefined {
  if (!rawUrl || typeof rawUrl !== 'string') return undefined;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return undefined;
    return parsed.toString();
  } catch {
    return undefined;
  }
}

function cleanTextField(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

function cleanMultilineField(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

interface StoredPasswordHash {
  salt: string;
  hash: string;
}

const SESSION_TTL_MS = 4 * 60 * 60 * 1000;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 10;

const sessionSigningSecret =
  process.env.ADMIN_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
let claimedAdminHash: StoredPasswordHash | null = null;
const activeAdminSessions = new Map<string, number>();
const loginAttemptsByIp = new Map<string, { count: number; resetAt: number }>();

function hashPasswordScrypt(password: string): StoredPasswordHash {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPasswordScrypt(password: string, stored: StoredPasswordHash): boolean {
  const candidate = crypto.scryptSync(password, stored.salt, 64);
  const expected = Buffer.from(stored.hash, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function verifyConstantTimeString(input: string, expected: string): boolean {
  const salt = crypto.randomBytes(16);
  const a = crypto.scryptSync(input, salt, 32);
  const b = crypto.scryptSync(expected, salt, 32);
  return crypto.timingSafeEqual(a, b);
}

function issueAdminSessionToken(): string {
  const now = Date.now();
  for (const [key, exp] of activeAdminSessions.entries()) {
    if (exp <= now) activeAdminSessions.delete(key);
  }
  const nonce = crypto.randomBytes(32).toString('base64url');
  const sig = crypto
    .createHmac('sha256', sessionSigningSecret)
    .update(nonce)
    .digest('base64url');
  const token = `${nonce}.${sig}`;
  activeAdminSessions.set(token, now + SESSION_TTL_MS);
  return token;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

function isValidAdminToken(token: string | null): boolean {
  if (!token) return false;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return false;
  const nonce = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const expectedSig = crypto
    .createHmac('sha256', sessionSigningSecret)
    .update(nonce)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }
  const expiresAt = activeAdminSessions.get(token);
  if (!expiresAt || expiresAt <= Date.now()) {
    activeAdminSessions.delete(token);
    return false;
  }
  return true;
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttemptsByIp.get(ip);
  if (!entry || entry.resetAt <= now) return false;
  return entry.count >= MAX_LOGIN_ATTEMPTS;
}

function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const entry = loginAttemptsByIp.get(ip);
  if (!entry || entry.resetAt <= now) {
    loginAttemptsByIp.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearFailedLogins(ip: string): void {
  loginAttemptsByIp.delete(ip);
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!isValidAdminToken(token)) {
    res.status(401).json({ ok: false, error: 'Admin sign-in required.' });
    return;
  }
  next();
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '128kb' }));

  // Admin auth status check (never exposes credentials or hashes)
  app.get('/api/admin/auth/status', (req, res) => {
    const envPassword = process.env.ADMIN_PASSWORD?.trim();
    const mode = envPassword ? 'env' : claimedAdminHash ? 'claimed' : 'setup';
    const token = extractBearerToken(req);
    res.json({
      mode,
      configured: mode !== 'setup',
      authenticated: isValidAdminToken(token),
    });
  });

  // One-time first-run admin password claim (locked once claimed or whenever ADMIN_PASSWORD env is set)
  app.post('/api/admin/auth/setup', (req, res) => {
    if (process.env.ADMIN_PASSWORD?.trim() || claimedAdminHash) {
      res.status(409).json({
        ok: false,
        error: 'Admin password is already configured. Please sign in.',
      });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({
        ok: false,
        error: 'Password must be between 8 and 128 characters.',
      });
      return;
    }

    claimedAdminHash = hashPasswordScrypt(password);
    const token = issueAdminSessionToken();
    res.status(201).json({ ok: true, token, mode: 'claimed' });
  });

  // Server-side admin password login
  app.post('/api/admin/auth/login', (req, res) => {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      res.status(429).json({
        ok: false,
        error: 'Too many failed sign-in attempts. Try again in 15 minutes.',
      });
      return;
    }

    const envPassword = process.env.ADMIN_PASSWORD?.trim();
    if (!envPassword && !claimedAdminHash) {
      res.status(409).json({
        ok: false,
        error: 'Admin password has not been set yet. Complete first-time setup first.',
      });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password : '';
    if (!password || password.length > 128) {
      res.status(400).json({ ok: false, error: 'Enter your admin password.' });
      return;
    }

    // Configured ADMIN_PASSWORD env always takes precedence over any claimed fallback hash
    const verified = envPassword
      ? verifyConstantTimeString(password, envPassword)
      : claimedAdminHash
        ? verifyPasswordScrypt(password, claimedAdminHash)
        : false;

    if (!verified) {
      recordFailedLogin(ip);
      res.status(401).json({ ok: false, error: 'Incorrect password.' });
      return;
    }

    clearFailedLogins(ip);
    const token = issueAdminSessionToken();
    res.json({ ok: true, token });
  });

  // Revoke current admin session token
  app.post('/api/admin/auth/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) {
      activeAdminSessions.delete(token);
    }
    res.json({ ok: true });
  });

  // Status check for server-side integrations (booleans only, never exposes secrets)
  app.get('/api/instagram/status', (_req, res) => {
    const hasIgToken = Boolean(process.env.INSTAGRAM_ACCESS_TOKEN?.trim());
    const hasEmailKey = Boolean(process.env.RESEND_API_KEY?.trim());
    res.json({
      connected: hasIgToken,
      emailAutomated: hasEmailKey,
      mode: hasIgToken ? 'graph_api' : 'manual_embed',
    });
  });

  // Official Instagram Graph API sync (protected by admin Bearer session)
  app.get('/api/instagram/sync', requireAdminAuth, async (_req, res) => {
    const token = process.env.INSTAGRAM_ACCESS_TOKEN?.trim();
    if (!token) {
      res.status(200).json({
        connected: false,
        message:
          'Add INSTAGRAM_ACCESS_TOKEN in AI Studio Secrets for automatic Instagram Graph API syncing, or paste any Instagram Reel URL manually below.',
      });
      return;
    }

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      };

      const [profileRes, mediaRes] = await Promise.all([
        fetch(`${INSTAGRAM_GRAPH_BASE}/me?fields=username,followers_count,media_count`, {
          headers,
        }),
        fetch(
          `${INSTAGRAM_GRAPH_BASE}/me/media?fields=id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count&limit=16`,
          { headers }
        ),
      ]);

      if (!profileRes.ok || !mediaRes.ok) {
        const status = !profileRes.ok ? profileRes.status : mediaRes.status;
        res.status(502).json({
          connected: true,
          error: `Instagram Graph API returned HTTP ${status}. Check token permissions and expiry.`,
        });
        return;
      }

      const profileJson = (await profileRes.json()) as InstagramGraphProfile;
      const mediaJson = (await mediaRes.json()) as { data?: InstagramGraphMediaItem[] };

      const reels = (mediaJson.data || [])
        .filter(
          (item) =>
            item.media_product_type === 'REELS' ||
            item.media_type === 'VIDEO' ||
            Boolean(item.permalink?.includes('/reel/'))
        )
        .map((item) => {
          const parsedLink = sanitizeInstagramPermalink(item.permalink);
          if (!parsedLink) return null;
          const cleanCaption = (item.caption || '').trim();
          const firstLine = cleanCaption.split('\n')[0]?.slice(0, 90) || 'Instagram Reel';
          return {
            id: `ig-${item.id || parsedLink.shortcode}`,
            shortcode: parsedLink.shortcode,
            instagramUrl: parsedLink.url,
            title: firstLine,
            caption: cleanCaption.slice(0, 280),
            thumbnailUrl: sanitizeHttpsImageUrl(item.thumbnail_url || item.media_url),
            publishedDate: item.timestamp
              ? new Date(item.timestamp).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : 'Recent',
            likes: typeof item.like_count === 'number' ? item.like_count : undefined,
            comments: typeof item.comments_count === 'number' ? item.comments_count : undefined,
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);

      res.json({
        connected: true,
        syncedAt: new Date().toISOString(),
        profile: {
          username: profileJson.username || 'raghavtalksdaily',
          followersCount:
            typeof profileJson.followers_count === 'number'
              ? profileJson.followers_count
              : undefined,
          mediaCount:
            typeof profileJson.media_count === 'number' ? profileJson.media_count : undefined,
        },
        reels,
      });
    } catch {
      res.status(502).json({
        connected: true,
        error: 'Unable to reach Instagram Graph API right now. Please try again or add Reels manually.',
      });
    }
  });

  // Business Enquiry submission + automated email delivery when RESEND_API_KEY is configured
  app.post('/api/enquiries', async (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const name = cleanTextField(body.name, 120);
    const company = cleanTextField(body.company, 140);
    const email = cleanTextField(body.email, 160);
    const phone = cleanTextField(body.phone, 40);
    const requirements = cleanMultilineField(body.requirements, 2000);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!name || !company || !email || !emailRegex.test(email) || !phone || !requirements) {
      res.status(400).json({
        ok: false,
        error: 'Please provide valid name, brand/company, email, contact number, and campaign requirements.',
      });
      return;
    }

    const recipientEmail =
      cleanTextField(process.env.ENQUIRY_TO_EMAIL, 160) || 'Raghavtalksdaily@gmail.com';
    const resendKey = process.env.RESEND_API_KEY?.trim();

    if (resendKey) {
      try {
        const emailResponse = await fetch(RESEND_API_URL, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'Raghav Talks Daily <onboarding@resend.dev>',
            to: [recipientEmail],
            reply_to: email,
            subject: `New Brand Collaboration Enquiry — ${company}`,
            text: [
              'New Brand Collaboration Enquiry — RAGHAV TALKS DAILY',
              '----------------------------------------------------',
              `Name: ${name}`,
              `Brand / Company: ${company}`,
              `Email: ${email}`,
              `Contact Number: ${phone}`,
              '',
              'Campaign Requirements:',
              requirements,
            ].join('\n'),
          }),
        });

        if (emailResponse.ok) {
          res.json({
            ok: true,
            emailSent: true,
            recipientEmail,
          });
          return;
        }
      } catch {
        // Fall through cleanly to manual mailto fallback
      }
    }

    res.json({
      ok: true,
      emailSent: false,
      recipientEmail,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer();
