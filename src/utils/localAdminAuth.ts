const LOCAL_AUTH_STORAGE_KEY = 'raghav_admin_local_auth_v1';
const PBKDF2_ITERATIONS = 120_000;

interface LocalPasswordRecord {
  saltHex: string;
  hashHex: string;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function constantTimeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function derivePbkdf2Hex(password: string, saltBytes: Uint8Array): Promise<string> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    throw new Error('HTTPS is required to sign in to the Admin Panel.');
  }
  const encoder = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const derivedBits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(derivedBits));
}

function readLocalRecord(): LocalPasswordRecord | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalPasswordRecord>;
    if (
      typeof parsed.saltHex === 'string' &&
      parsed.saltHex.length === 32 &&
      typeof parsed.hashHex === 'string' &&
      parsed.hashHex.length === 64
    ) {
      return { saltHex: parsed.saltHex, hashHex: parsed.hashHex };
    }
    return null;
  } catch {
    return null;
  }
}

export function hasLocalAdminPassword(): boolean {
  return readLocalRecord() !== null;
}

export async function setupLocalAdminPassword(password: string): Promise<string> {
  const salt = new Uint8Array(16);
  window.crypto.getRandomValues(salt);
  const hashHex = await derivePbkdf2Hex(password, salt);
  const record: LocalPasswordRecord = {
    saltHex: bytesToHex(salt),
    hashHex,
  };
  window.localStorage.setItem(LOCAL_AUTH_STORAGE_KEY, JSON.stringify(record));
  const sessionBytes = new Uint8Array(24);
  window.crypto.getRandomValues(sessionBytes);
  return `local:${bytesToHex(sessionBytes)}`;
}

export async function verifyLocalAdminPassword(password: string): Promise<string | null> {
  const record = readLocalRecord();
  if (!record) return null;
  const candidateHex = await derivePbkdf2Hex(password, hexToBytes(record.saltHex));
  if (!constantTimeEqualHex(candidateHex, record.hashHex)) {
    return null;
  }
  const sessionBytes = new Uint8Array(24);
  window.crypto.getRandomValues(sessionBytes);
  return `local:${bytesToHex(sessionBytes)}`;
}
