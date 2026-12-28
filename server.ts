import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const RESEND_API_URL = 'https://api.resend.com/emails';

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
    app.get('*', (req, res) => {
      const normalizedReqPath = req.path.replace(/^\/+|\/+$/g, '');
      if (normalizedReqPath && !normalizedReqPath.includes('..')) {
        const prerenderedFile = path.resolve(distDir, `${normalizedReqPath}.html`);
        if (prerenderedFile.startsWith(distDir + path.sep) && fs.existsSync(prerenderedFile)) {
          res.sendFile(prerenderedFile);
          return;
        }
      }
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
