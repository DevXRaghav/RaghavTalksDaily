import 'dotenv/config';
import express from 'express';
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

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '128kb' }));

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

  // Official Instagram Graph API sync (server-side Bearer token)
  app.get('/api/instagram/sync', async (_req, res) => {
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
      cleanTextField(process.env.ENQUIRY_TO_EMAIL, 160) || 'sharmaraghav1311@gmail.com';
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
