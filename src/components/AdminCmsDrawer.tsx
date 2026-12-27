import { type ChangeEvent, type FormEvent, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  computeAverageViewsDisplay,
  DEFAULT_CMS_STATE,
  formatCompactCount,
  formatNumberWithPlus,
  formatReadableDate,
  parseInstagramUrl,
  sanitizeCmsPayload,
  sanitizeThumbnailUrl,
  type BusinessEnquiry,
  type CmsState,
  type ContentCategory,
  type InstagramReelItem,
} from '../data/cmsStore';

import {
  hasLocalAdminPassword,
  setupLocalAdminPassword,
  verifyLocalAdminPassword,
} from '../utils/localAdminAuth';

export type AdminTab = 'stats' | 'reels' | 'categories' | 'contact' | 'enquiries';

interface AdminCmsDrawerProps {
  open: boolean;
  initialTab: AdminTab;
  cms: CmsState;
  adminToken: string | null;
  onAuthTokenChange: (token: string | null) => void;
  onUpdateCms: (updater: (prev: CmsState) => CmsState) => void;
  onClose: () => void;
}

interface ReelDraft {
  id?: string;
  title: string;
  caption: string;
  category: string;
  instagramUrl: string;
  thumbnailUrl: string;
  viewsLabel: string;
  likesLabel: string;
  publishedDate: string;
}

const EMPTY_REEL_DRAFT: ReelDraft = {
  title: '',
  caption: '',
  category: 'Business & Entrepreneurship',
  instagramUrl: '',
  thumbnailUrl: '',
  viewsLabel: '',
  likesLabel: '',
  publishedDate: formatReadableDate().toUpperCase(),
};

interface CategoryDraft {
  id?: string;
  name: string;
  shortCode: string;
  accentBg: string;
  accentText: string;
  focusLine: string;
  sampleHook: string;
  sharePercent: number;
}

const EMPTY_CATEGORY_DRAFT: CategoryDraft = {
  name: '',
  shortCode: '07 / NEW',
  accentBg: '#CCFF00',
  accentText: '#0A0A0A',
  focusLine: '',
  sampleHook: '',
  sharePercent: 15,
};

const BRUTAL_PALETTE = [
  { label: 'Electric Lime', bg: '#CCFF00', text: '#0A0A0A' },
  { label: 'Cobalt Blue', bg: '#1E40FF', text: '#FFFFFF' },
  { label: 'Acid Yellow', bg: '#FFE500', text: '#0A0A0A' },
  { label: 'Hot Orange', bg: '#FF4D00', text: '#FFFFFF' },
  { label: 'Pure White', bg: '#FFFFFF', text: '#0A0A0A' },
  { label: 'Jet Black', bg: '#0A0A0A', text: '#CCFF00' },
];

export function AdminCmsDrawer({
  open,
  initialTab,
  cms,
  adminToken,
  onAuthTokenChange,
  onUpdateCms,
  onClose,
}: AdminCmsDrawerProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  // Admin auth gate state (session token lives in memory only via App.tsx)
  const [authBackend, setAuthBackend] = useState<'server' | 'static'>('server');
  const [authMode, setAuthMode] = useState<'loading' | 'setup' | 'login'>('loading');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [failedLocalAttempts, setFailedLocalAttempts] = useState(0);

  // Live numeric metrics draft
  const [followersDraft, setFollowersDraft] = useState(String(cms.metrics.followers));
  const [viewsDraft, setViewsDraft] = useState(String(cms.metrics.totalViews));
  const [reelsCountDraft, setReelsCountDraft] = useState(String(cms.metrics.publishedReels));
  const [avgOverrideDraft, setAvgOverrideDraft] = useState(cms.metrics.avgViewsOverride);
  const [lastUpdatedDraft, setLastUpdatedDraft] = useState(cms.metrics.lastUpdated);

  // Profile & contact draft
  const [profileDraft, setProfileDraft] = useState(cms.profile);

  // Reel editor draft
  const [reelDraft, setReelDraft] = useState<ReelDraft>(EMPTY_REEL_DRAFT);
  const [reelError, setReelError] = useState<string | null>(null);
  const [igConnected, setIgConnected] = useState(false);
  const [emailAutomated, setEmailAutomated] = useState(false);
  const [syncingIg, setSyncingIg] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  // Category editor draft
  const [catDraft, setCatDraft] = useState<CategoryDraft>(EMPTY_CATEGORY_DRAFT);
  const [catError, setCatError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      setFollowersDraft(String(cms.metrics.followers));
      setViewsDraft(String(cms.metrics.totalViews));
      setReelsCountDraft(String(cms.metrics.publishedReels));
      setAvgOverrideDraft(cms.metrics.avgViewsOverride);
      setLastUpdatedDraft(cms.metrics.lastUpdated);
      setProfileDraft(cms.profile);
      setReelDraft({
        ...EMPTY_REEL_DRAFT,
        category: cms.categories[0]?.name || 'Business & Entrepreneurship',
      });
      setReelError(null);
      setCatError(null);
    }
  }, [open, initialTab, cms.metrics, cms.profile, cms.categories]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setAuthError(null);
    setPasswordInput('');
    setConfirmPasswordInput('');

    const headers: Record<string, string> = { Accept: 'application/json' };
    if (adminToken && !adminToken.startsWith('local:')) {
      headers.Authorization = `Bearer ${adminToken}`;
    }

    fetch('/api/admin/auth/status', { headers })
      .then(async (res) => {
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          return null;
        }
        return (await res.json()) as {
          mode?: 'env' | 'claimed' | 'setup';
          authenticated?: boolean;
        };
      })
      .then((data) => {
        if (!active) return;
        if (!data) {
          // Static hosting (e.g. cPanel without Node backend): use Web Crypto PBKDF2 local lock
          setAuthBackend('static');
          setAuthMode(hasLocalAdminPassword() ? 'login' : 'setup');
          return;
        }
        setAuthBackend('server');
        if (adminToken && !adminToken.startsWith('local:') && !data.authenticated) {
          onAuthTokenChange(null);
        }
        setAuthMode(data.mode === 'setup' ? 'setup' : 'login');
      })
      .catch(() => {
        if (!active) return;
        setAuthBackend('static');
        setAuthMode(hasLocalAdminPassword() ? 'login' : 'setup');
      });

    fetch('/api/instagram/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { connected?: boolean; emailAutomated?: boolean } | null) => {
        if (!active || !data) return;
        setIgConnected(Boolean(data.connected));
        setEmailAutomated(Boolean(data.emailAutomated));
      })
      .catch(() => {
        // Ignore gracefully
      });

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      active = false;
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, adminToken, onAuthTokenChange, onClose]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!passwordInput.trim()) {
      setAuthError('Enter your admin password.');
      return;
    }
    if (authMode === 'setup') {
      if (passwordInput.length < 8) {
        setAuthError('Password must be at least 8 characters.');
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        setAuthError('Passwords do not match.');
        return;
      }
    }

    setAuthSubmitting(true);
    setAuthError(null);
    try {
      if (authBackend === 'static') {
        if (authMode === 'setup') {
          const localToken = await setupLocalAdminPassword(passwordInput);
          onAuthTokenChange(localToken);
          setAuthMode('login');
          setFailedLocalAttempts(0);
          setPasswordInput('');
          setConfirmPasswordInput('');
          return;
        }
        if (failedLocalAttempts >= 5) {
          setAuthError('Too many failed attempts. Refresh the page and try again.');
          return;
        }
        const localToken = await verifyLocalAdminPassword(passwordInput);
        if (!localToken) {
          setFailedLocalAttempts((n) => n + 1);
          setAuthError('Incorrect password.');
          return;
        }
        onAuthTokenChange(localToken);
        setFailedLocalAttempts(0);
        setPasswordInput('');
        setConfirmPasswordInput('');
        return;
      }

      const endpoint = authMode === 'setup' ? '/api/admin/auth/setup' : '/api/admin/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        // Fallback smoothly if server API is unavailable
        setAuthBackend('static');
        const nextMode = hasLocalAdminPassword() ? 'login' : 'setup';
        setAuthMode(nextMode);
        setAuthError('Switched to static hosting mode. Please submit again.');
        return;
      }
      const data = (await res.json()) as { ok?: boolean; token?: string; error?: string };
      if (!res.ok || !data.ok || !data.token) {
        if (res.status === 409 && authMode === 'setup') {
          setAuthMode('login');
        }
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      onAuthTokenChange(data.token);
      setAuthMode('login');
      setPasswordInput('');
      setConfirmPasswordInput('');
    } catch {
      setAuthError('Authentication failed. Please try again.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    const token = adminToken;
    onAuthTokenChange(null);
    setPasswordInput('');
    setConfirmPasswordInput('');
    setAuthError(null);
    if (token && !token.startsWith('local:')) {
      fetch('/api/admin/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {
        // Ignore network errors on sign-out
      });
    }
  };

  if (!open) return null;

  const notify = (msg: string) => {
    setSavedToast(msg);
    window.setTimeout(() => setSavedToast(null), 2500);
  };

  // Preview live auto-calculated average views as Raghav types
  const previewMetrics = {
    followers: Math.max(0, Number(followersDraft.replace(/,/g, '')) || 0),
    totalViews: Math.max(0, Number(viewsDraft.replace(/,/g, '')) || 0),
    publishedReels: Math.max(1, Number(reelsCountDraft.replace(/,/g, '')) || 1),
    avgViewsOverride: avgOverrideDraft,
    lastUpdated: lastUpdatedDraft || formatReadableDate(),
  };

  // --- Save Metrics ---
  const handleSaveMetrics = (e: FormEvent) => {
    e.preventDefault();
    onUpdateCms((prev) => ({
      ...prev,
      metrics: {
        ...previewMetrics,
        lastUpdated: lastUpdatedDraft.trim() || formatReadableDate(),
      },
    }));
    notify('LIVE STATS UPDATED');
  };

  // --- Instagram Official Graph API Sync ---
  const handleSyncInstagram = async () => {
    setSyncingIg(true);
    setSyncMessage(null);
    try {
      const res = await fetch('/api/instagram/sync', {
        headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
      });
      if (res.status === 401) {
        onAuthTokenChange(null);
        setSyncMessage('Session expired. Sign in again to sync Instagram.');
        return;
      }
      const data = (await res.json()) as {
        connected?: boolean;
        message?: string;
        error?: string;
        profile?: { followersCount?: number; mediaCount?: number };
        reels?: Array<{
          id: string;
          shortcode: string;
          instagramUrl: string;
          title: string;
          caption: string;
          thumbnailUrl?: string;
          publishedDate: string;
          likes?: number;
        }>;
      };

      if (!data.connected) {
        setSyncMessage(
          data.message ||
            'Add INSTAGRAM_ACCESS_TOKEN in AI Studio Secrets for automatic syncing, or add Reels via URL below.'
        );
        return;
      }

      if (data.error) {
        setSyncMessage(data.error);
        return;
      }

      const fetchedReels = data.reels || [];
      onUpdateCms((prev) => {
        const fallbackCategory = prev.categories[0]?.name || 'Business & Entrepreneurship';
        const mapped: InstagramReelItem[] = fetchedReels.map((r) => ({
          id: r.id,
          shortcode: r.shortcode,
          instagramUrl: r.instagramUrl,
          title: r.title,
          caption: r.caption || r.title,
          category: fallbackCategory,
          thumbnailUrl: r.thumbnailUrl,
          viewsLabel: 'INSTAGRAM REEL',
          likesLabel:
            typeof r.likes === 'number' ? `${formatCompactCount(r.likes)} LIKES` : 'LIVE REEL',
          publishedDate: r.publishedDate.toUpperCase(),
          source: 'instagram_api',
        }));

        const existingKeys = new Set(mapped.map((m) => m.shortcode || m.id));
        const keptManual = prev.reels.filter(
          (r) => !existingKeys.has(r.shortcode || r.id)
        );

        return {
          ...prev,
          metrics: {
            ...prev.metrics,
            followers:
              typeof data.profile?.followersCount === 'number'
                ? data.profile.followersCount
                : prev.metrics.followers,
            publishedReels:
              typeof data.profile?.mediaCount === 'number' && data.profile.mediaCount > 0
                ? data.profile.mediaCount
                : prev.metrics.publishedReels,
            lastUpdated: formatReadableDate(),
          },
          reels: [...mapped, ...keptManual],
        };
      });

      setSyncMessage(`Synced ${fetchedReels.length} Reel(s) from Instagram Graph API.`);
      notify('INSTAGRAM SYNCED');
    } catch {
      setSyncMessage('Unable to reach sync endpoint. Add Reels manually using the URL form below.');
    } finally {
      setSyncingIg(false);
    }
  };

  // --- Manual Reel CRUD & Reordering ---
  const handleSaveReel = (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseInstagramUrl(reelDraft.instagramUrl);
    if (!parsed.valid) {
      setReelError(parsed.error || 'Enter a valid instagram.com Reel URL.');
      return;
    }
    if (!reelDraft.title.trim()) {
      setReelError('Enter a headline for this Reel.');
      return;
    }
    const safeThumb = sanitizeThumbnailUrl(reelDraft.thumbnailUrl);
    if (reelDraft.thumbnailUrl.trim() && !safeThumb) {
      setReelError('Thumbnail URL must be a valid HTTPS image URL or left blank.');
      return;
    }

    setReelError(null);
    const nextItem: InstagramReelItem = {
      id: reelDraft.id || `reel-${Date.now()}`,
      title: reelDraft.title.trim(),
      caption: reelDraft.caption.trim() || reelDraft.title.trim(),
      category: reelDraft.category || cms.categories[0]?.name || 'Business & Entrepreneurship',
      instagramUrl: parsed.canonicalUrl,
      shortcode: parsed.shortcode,
      thumbnailUrl: safeThumb,
      viewsLabel: (reelDraft.viewsLabel.trim() || 'FEATURED REEL').toUpperCase(),
      likesLabel: (reelDraft.likesLabel.trim() || 'INSTAGRAM').toUpperCase(),
      publishedDate: (reelDraft.publishedDate.trim() || formatReadableDate()).toUpperCase(),
      source: 'manual',
    };

    onUpdateCms((prev) => {
      const exists = prev.reels.some((r) => r.id === nextItem.id);
      return {
        ...prev,
        reels: exists
          ? prev.reels.map((r) => (r.id === nextItem.id ? nextItem : r))
          : [nextItem, ...prev.reels],
      };
    });

    setReelDraft({
      ...EMPTY_REEL_DRAFT,
      category: cms.categories[0]?.name || 'Business & Entrepreneurship',
    });
    notify(reelDraft.id ? 'REEL UPDATED' : 'REEL ADDED');
  };

  const handleMoveReel = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= cms.reels.length) return;
    onUpdateCms((prev) => {
      const copy = [...prev.reels];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return { ...prev, reels: copy };
    });
    notify('REEL ORDER UPDATED');
  };

  const handleDeleteReel = (id: string) => {
    onUpdateCms((prev) => ({
      ...prev,
      reels: prev.reels.filter((r) => r.id !== id),
    }));
    notify('REEL DELETED');
  };

  // --- Categories CRUD ---
  const handleSaveCategory = (e: FormEvent) => {
    e.preventDefault();
    if (!catDraft.name.trim() || !catDraft.focusLine.trim()) {
      setCatError('Please provide a category name and focus line.');
      return;
    }
    setCatError(null);
    const nextCat: ContentCategory = {
      id: catDraft.id || `cat-${Date.now()}`,
      name: catDraft.name.trim(),
      shortCode: catDraft.shortCode.trim() || 'NEW',
      accentBg: catDraft.accentBg,
      accentText: catDraft.accentText,
      focusLine: catDraft.focusLine.trim(),
      sampleHook: catDraft.sampleHook.trim() || `60-second Reel on ${catDraft.name.trim()}.`,
      sharePercent: Math.min(100, Math.max(1, Number(catDraft.sharePercent) || 10)),
    };

    onUpdateCms((prev) => {
      const exists = prev.categories.some((c) => c.id === nextCat.id);
      return {
        ...prev,
        categories: exists
          ? prev.categories.map((c) => (c.id === nextCat.id ? nextCat : c))
          : [...prev.categories, nextCat],
      };
    });
    setCatDraft(EMPTY_CATEGORY_DRAFT);
    notify(catDraft.id ? 'CATEGORY UPDATED' : 'CATEGORY ADDED');
  };

  const handleDeleteCategory = (id: string) => {
    if (cms.categories.length <= 2) {
      setCatError('Keep at least 2 categories for the interactive diagram.');
      return;
    }
    onUpdateCms((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id),
    }));
    notify('CATEGORY REMOVED');
  };

  // --- Profile & Contact ---
  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    const parsedIg = parseInstagramUrl(profileDraft.instagramUrl);
    onUpdateCms((prev) => ({
      ...prev,
      profile: {
        ...profileDraft,
        instagramUrl: parsedIg.valid ? parsedIg.canonicalUrl : prev.profile.instagramUrl,
      },
    }));
    notify('BRAND SETTINGS SAVED');
  };

  // --- Export / Import JSON ---
  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(cms, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'raghav-talks-daily-cms.json';
    a.click();
    URL.revokeObjectURL(url);
    notify('BACKUP EXPORTED');
  };

  const handleImportJson = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<CmsState>;
        if (!parsed.profile) {
          notify('INVALID JSON FILE');
          return;
        }
        onUpdateCms(() => sanitizeCmsPayload(parsed));
        notify('BACKUP RESTORED');
      } catch {
        notify('INVALID JSON FILE');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const TABS: Array<{ id: AdminTab; label: string }> = [
    { id: 'stats', label: '01. STATS' },
    { id: 'reels', label: `02. REELS (${cms.reels.length})` },
    { id: 'categories', label: '03. TOPICS' },
    { id: 'contact', label: '04. BRAND' },
    { id: 'enquiries', label: `05. LEADS (${cms.enquiries.length})` },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-dashboard-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/70"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl h-full bg-[#F4F3EE] border-l-[3px] border-[#0A0A0A] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="px-5 py-4 bg-[#0A0A0A] text-[#F4F3EE] border-b-[3px] border-[#0A0A0A] flex items-center justify-between gap-4">
          <div>
            <h2
              id="admin-dashboard-title"
              className="font-display text-lg font-black uppercase tracking-tight"
            >
              ADMIN DASHBOARD / CMS
            </h2>
            <p className="font-mono text-[11px] text-[#CCFF00]">
              LIVE CONTROL PANEL · NO CODE EDITS REQUIRED
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            {savedToast && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#CCFF00] text-[#0A0A0A] font-mono text-[11px] font-bold">
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                {savedToast}
              </span>
            )}
            {adminToken && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 h-10 bg-white text-[#0A0A0A] border-2 border-[#0A0A0A] font-mono text-xs font-bold uppercase hover:bg-[#FFE500] transition-colors whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>SIGN OUT</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Admin Dashboard"
              className="w-10 h-10 bg-[#FF4D00] text-white border-2 border-[#0A0A0A] flex items-center justify-center hover:bg-[#CCFF00] hover:text-[#0A0A0A] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {!adminToken ? (
          <div className="flex-1 overflow-y-auto p-6 sm:p-8 flex items-center justify-center brutal-grid-bg">
            <div className="w-full max-w-md bg-white border-[3px] border-[#0A0A0A] brutal-shadow-lg p-6 sm:p-7 space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b-[3px] border-[#0A0A0A]">
                <div className="w-11 h-11 bg-[#CCFF00] border-[3px] border-[#0A0A0A] flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5 text-[#0A0A0A]" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-black uppercase tracking-tight">
                    {authMode === 'setup' ? 'SET ADMIN PASSWORD' : 'ADMIN LOGIN'}
                  </h3>
                  <p className="font-mono text-[11px] font-bold uppercase text-[#1E40FF]">
                    {authMode === 'setup'
                      ? 'FIRST-TIME SECURITY SETUP'
                      : 'RESTRICTED CREATOR ACCESS'}
                  </p>
                </div>
              </div>

              {authMode === 'loading' ? (
                <p className="font-mono text-xs font-bold uppercase text-[#0A0A0A]/70 py-6 text-center">
                  CHECKING SECURITY STATUS...
                </p>
              ) : (
                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  <p className="text-sm text-[#0A0A0A]/80 leading-relaxed">
                    {authMode === 'setup'
                      ? authBackend === 'static'
                        ? 'Create your admin password to lock the dashboard on this browser. Your password is stored only as a salted PBKDF2 hash.'
                        : 'Create your admin password to lock the dashboard. You can also configure ADMIN_PASSWORD in Settings → Secrets for permanent persistence across deployments.'
                      : 'Enter your admin password to manage live stats, categories, brand details, and collaboration enquiries.'}
                  </p>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="admin-password-input"
                      className="block font-mono text-xs font-bold uppercase"
                    >
                      {authMode === 'setup' ? 'New Admin Password' : 'Admin Password'}
                    </label>
                    <div className="relative">
                      <input
                        id="admin-password-input"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={authMode === 'setup' ? 'new-password' : 'current-password'}
                        required
                        placeholder="Enter password"
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        className="w-full pl-3.5 pr-11 py-3 text-sm bg-white text-[#0A0A0A] border-[3px] border-[#0A0A0A] outline-none focus:bg-[#CCFF00]/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#0A0A0A]/70 hover:text-[#0A0A0A]"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  {authMode === 'setup' && (
                    <div className="space-y-1.5">
                      <label
                        htmlFor="admin-password-confirm"
                        className="block font-mono text-xs font-bold uppercase"
                      >
                        Confirm Password
                      </label>
                      <input
                        id="admin-password-confirm"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        placeholder="Re-enter password"
                        value={confirmPasswordInput}
                        onChange={(e) => setConfirmPasswordInput(e.target.value)}
                        className="w-full px-3.5 py-3 text-sm bg-white text-[#0A0A0A] border-[3px] border-[#0A0A0A] outline-none focus:bg-[#CCFF00]/20"
                      />
                    </div>
                  )}

                  {authError && (
                    <p
                      role="alert"
                      className="px-3 py-2 bg-[#FF4D00] text-white font-mono text-xs font-bold border-2 border-[#0A0A0A]"
                    >
                      {authError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="w-full px-6 py-3.5 font-display text-sm font-black uppercase tracking-wide bg-[#0A0A0A] text-[#CCFF00] hover:bg-[#1E40FF] hover:text-white border-[3px] border-[#0A0A0A] brutal-shadow-sm brutal-press disabled:opacity-60"
                  >
                    {authSubmitting
                      ? 'VERIFYING...'
                      : authMode === 'setup'
                        ? 'SET PASSWORD & UNLOCK →'
                        : 'UNLOCK ADMIN PANEL →'}
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Tab Bar */}
            <div className="px-5 py-3 bg-[#FFE500] border-b-[3px] border-[#0A0A0A] overflow-x-auto">
              <div role="tablist" aria-label="Admin tabs" className="inline-flex gap-2">
                {TABS.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-3 py-1.5 font-mono text-xs font-bold uppercase border-2 border-[#0A0A0A] transition-colors whitespace-nowrap shrink-0 ${
                        active ? 'bg-[#0A0A0A] text-[#CCFF00]' : 'bg-white text-[#0A0A0A]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

        {/* Panel Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* TAB 1: DYNAMIC LIVE METRICS */}
          {activeTab === 'stats' && (
            <form onSubmit={handleSaveMetrics} className="space-y-5">
              {/* Real-time Computed Preview Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 border-[3px] border-[#0A0A0A] bg-white">
                <div className="p-3 border-b-2 sm:border-b-0 border-r-2 border-[#0A0A0A]">
                  <div className="font-mono text-[10px] font-bold text-[#0A0A0A]/60">FOLLOWERS</div>
                  <div className="font-display text-lg font-black tabular-nums">
                    {formatNumberWithPlus(previewMetrics.followers)}
                  </div>
                </div>
                <div className="p-3 bg-[#CCFF00] border-b-2 sm:border-b-0 sm:border-r-2 border-[#0A0A0A]">
                  <div className="font-mono text-[10px] font-bold text-[#0A0A0A]/70">TOTAL VIEWS</div>
                  <div className="font-display text-lg font-black tabular-nums">
                    {formatNumberWithPlus(previewMetrics.totalViews)}
                  </div>
                </div>
                <div className="p-3 bg-[#1E40FF] text-white border-r-2 border-[#0A0A0A]">
                  <div className="font-mono text-[10px] font-bold text-white/75">REELS</div>
                  <div className="font-display text-lg font-black tabular-nums">
                    {previewMetrics.publishedReels}
                  </div>
                </div>
                <div className="p-3 bg-[#FFE500]">
                  <div className="font-mono text-[10px] font-bold text-[#0A0A0A]/70">AVG / REEL</div>
                  <div className="font-display text-lg font-black tabular-nums">
                    {computeAverageViewsDisplay(previewMetrics)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="m-followers" className="block font-mono text-xs font-bold uppercase">
                    Instagram Followers (Number)
                  </label>
                  <input
                    id="m-followers"
                    type="number"
                    min={0}
                    value={followersDraft}
                    onChange={(e) => setFollowersDraft(e.target.value)}
                    className="w-full px-3.5 py-2.5 font-mono text-sm bg-white border-2 border-[#0A0A0A] outline-none focus:bg-[#CCFF00]/20 tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="m-views" className="block font-mono text-xs font-bold uppercase">
                    Total Views (Number)
                  </label>
                  <input
                    id="m-views"
                    type="number"
                    min={0}
                    value={viewsDraft}
                    onChange={(e) => setViewsDraft(e.target.value)}
                    className="w-full px-3.5 py-2.5 font-mono text-sm bg-white border-2 border-[#0A0A0A] outline-none focus:bg-[#CCFF00]/20 tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="m-reels" className="block font-mono text-xs font-bold uppercase">
                    Published Reels Count
                  </label>
                  <input
                    id="m-reels"
                    type="number"
                    min={1}
                    value={reelsCountDraft}
                    onChange={(e) => setReelsCountDraft(e.target.value)}
                    className="w-full px-3.5 py-2.5 font-mono text-sm bg-white border-2 border-[#0A0A0A] outline-none focus:bg-[#CCFF00]/20 tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="m-avg" className="block font-mono text-xs font-bold uppercase">
                    Avg Views Override (Blank = Auto)
                  </label>
                  <input
                    id="m-avg"
                    type="text"
                    placeholder="Auto: Total Views / Reels"
                    value={avgOverrideDraft}
                    onChange={(e) => setAvgOverrideDraft(e.target.value)}
                    className="w-full px-3.5 py-2.5 font-mono text-sm bg-white border-2 border-[#0A0A0A] outline-none focus:bg-[#CCFF00]/20"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                <div className="flex-1 space-y-1.5">
                  <label htmlFor="m-date" className="block font-mono text-xs font-bold uppercase">
                    Last Updated Stamp
                  </label>
                  <input
                    id="m-date"
                    type="text"
                    value={lastUpdatedDraft}
                    onChange={(e) => setLastUpdatedDraft(e.target.value)}
                    className="w-full px-3.5 py-2.5 font-mono text-sm bg-white border-2 border-[#0A0A0A] outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setLastUpdatedDraft(formatReadableDate())}
                  className="px-4 py-2.5 font-mono text-xs font-bold uppercase bg-white border-2 border-[#0A0A0A] hover:bg-[#FFE500] whitespace-nowrap shrink-0"
                >
                  STAMP TODAY
                </button>
              </div>

              <button
                type="submit"
                className="px-6 py-3 font-display text-sm font-black uppercase bg-[#CCFF00] text-[#0A0A0A] border-[3px] border-[#0A0A0A] brutal-shadow-sm brutal-press"
              >
                SAVE LIVE STATISTICS →
              </button>
            </form>
          )}

          {/* TAB 2: REELS MANAGER (API SYNC + URL ADD + REORDER) */}
          {activeTab === 'reels' && (
            <div className="space-y-6">
              {/* Official Instagram API Sync Block */}
              <div className="p-4 bg-[#1E40FF] text-white border-[3px] border-[#0A0A0A] brutal-shadow-sm space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-sm font-black uppercase">
                      OFFICIAL INSTAGRAM GRAPH API SYNC
                    </h3>
                    <p className="text-xs text-white/85 mt-0.5">
                      {igConnected
                        ? 'Token detected on server. Pull latest Reels, thumbnails, captions & follower count.'
                        : 'Set INSTAGRAM_ACCESS_TOKEN in Secrets for 1-click syncing, or paste Reel URLs below.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={syncingIg}
                    onClick={handleSyncInstagram}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 font-mono text-xs font-bold uppercase bg-[#CCFF00] text-[#0A0A0A] border-2 border-[#0A0A0A] whitespace-nowrap shrink-0"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncingIg ? 'animate-spin' : ''}`} />
                    <span>{syncingIg ? 'SYNCING...' : 'SYNC NOW'}</span>
                  </button>
                </div>
                {syncMessage && (
                  <p className="p-2.5 bg-[#0A0A0A] text-[#CCFF00] font-mono text-xs">
                    {syncMessage}
                  </p>
                )}
              </div>

              {/* Manual Add / Edit Form */}
              <form
                onSubmit={handleSaveReel}
                className="p-4 bg-white border-[3px] border-[#0A0A0A] space-y-3.5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-black uppercase">
                    {reelDraft.id ? 'EDIT REEL' : 'ADD REEL BY INSTAGRAM URL'}
                  </h3>
                  {reelDraft.id && (
                    <button
                      type="button"
                      onClick={() =>
                        setReelDraft({
                          ...EMPTY_REEL_DRAFT,
                          category: cms.categories[0]?.name || 'Business & Entrepreneurship',
                        })
                      }
                      className="font-mono text-xs font-bold underline"
                    >
                      CANCEL
                    </button>
                  )}
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase mb-1">
                    Instagram Reel URL (Auto-embeds official player)
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://www.instagram.com/reel/SHORTCODE/"
                    value={reelDraft.instagramUrl}
                    onChange={(e) => setReelDraft((p) => ({ ...p, instagramUrl: e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-[#F4F3EE] border-2 border-[#0A0A0A] outline-none focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase mb-1">
                      Reel Title
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Inside India's Rarest Hypercar"
                      value={reelDraft.title}
                      onChange={(e) => setReelDraft((p) => ({ ...p, title: e.target.value }))}
                      className="w-full px-3 py-2 text-sm bg-[#F4F3EE] border-2 border-[#0A0A0A] outline-none focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase mb-1">
                      Category
                    </label>
                    <select
                      value={reelDraft.category}
                      onChange={(e) => setReelDraft((p) => ({ ...p, category: e.target.value }))}
                      className="w-full px-3 py-2 text-sm bg-[#F4F3EE] border-2 border-[#0A0A0A] outline-none focus:bg-white"
                    >
                      {cms.categories.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase mb-1">
                    Caption Summary
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Short hook shown inside the viewer"
                    value={reelDraft.caption}
                    onChange={(e) => setReelDraft((p) => ({ ...p, caption: e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-[#F4F3EE] border-2 border-[#0A0A0A] outline-none focus:bg-white resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase mb-1">
                      Views Label
                    </label>
                    <input
                      type="text"
                      placeholder="500K VIEWS"
                      value={reelDraft.viewsLabel}
                      onChange={(e) => setReelDraft((p) => ({ ...p, viewsLabel: e.target.value }))}
                      className="w-full px-3 py-2 text-sm bg-[#F4F3EE] border-2 border-[#0A0A0A] outline-none focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase mb-1">
                      Likes Label
                    </label>
                    <input
                      type="text"
                      placeholder="42K LIKES"
                      value={reelDraft.likesLabel}
                      onChange={(e) => setReelDraft((p) => ({ ...p, likesLabel: e.target.value }))}
                      className="w-full px-3 py-2 text-sm bg-[#F4F3EE] border-2 border-[#0A0A0A] outline-none focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase mb-1">
                      Thumbnail HTTPS URL
                    </label>
                    <input
                      type="text"
                      placeholder="Optional"
                      value={reelDraft.thumbnailUrl}
                      onChange={(e) =>
                        setReelDraft((p) => ({ ...p, thumbnailUrl: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-sm bg-[#F4F3EE] border-2 border-[#0A0A0A] outline-none focus:bg-white"
                    />
                  </div>
                </div>

                {reelError && (
                  <p role="alert" className="font-mono text-xs font-bold text-[#FF4D00]">
                    {reelError}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 font-display text-xs font-black uppercase bg-[#CCFF00] text-[#0A0A0A] border-2 border-[#0A0A0A] brutal-shadow-sm brutal-press"
                >
                  <Plus className="w-4 h-4" />
                  <span>{reelDraft.id ? 'UPDATE REEL' : 'ADD REEL TO GRID'}</span>
                </button>
              </form>

              {/* Published Reels List With Up/Down Rearrange */}
              <div className="space-y-2">
                <div className="font-mono text-xs font-bold uppercase">
                  PUBLISHED REELS — USE ARROWS TO REARRANGE ORDER
                </div>
                <div className="border-[3px] border-[#0A0A0A] divide-y-2 divide-[#0A0A0A] bg-white">
                  {cms.reels.map((reel, idx) => (
                    <div key={reel.id} className="p-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-display text-sm font-extrabold uppercase truncate">
                          {String(idx + 1).padStart(2, '0')}. {reel.title}
                        </div>
                        <div className="font-mono text-[11px] text-[#0A0A0A]/65 truncate">
                          {reel.category} / {reel.viewsLabel}
                          {reel.shortcode ? ' / EMBED READY' : ''}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveReel(idx, -1)}
                          aria-label={`Move ${reel.title} up`}
                          className="p-1.5 border-2 border-[#0A0A0A] bg-[#F4F3EE] hover:bg-[#CCFF00] disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === cms.reels.length - 1}
                          onClick={() => handleMoveReel(idx, 1)}
                          aria-label={`Move ${reel.title} down`}
                          className="p-1.5 border-2 border-[#0A0A0A] bg-[#F4F3EE] hover:bg-[#CCFF00] disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setReelDraft({
                              id: reel.id,
                              title: reel.title,
                              caption: reel.caption,
                              category: reel.category,
                              instagramUrl: reel.instagramUrl,
                              thumbnailUrl: reel.thumbnailUrl || '',
                              viewsLabel: reel.viewsLabel,
                              likesLabel: reel.likesLabel,
                              publishedDate: reel.publishedDate,
                            })
                          }
                          aria-label={`Edit ${reel.title}`}
                          className="p-1.5 border-2 border-[#0A0A0A] bg-[#FFE500] hover:bg-[#CCFF00]"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteReel(reel.id)}
                          aria-label={`Delete ${reel.title}`}
                          className="p-1.5 border-2 border-[#0A0A0A] bg-[#FF4D00] text-white hover:bg-[#0A0A0A]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CONTENT CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveCategory}
                className="p-4 bg-white border-[3px] border-[#0A0A0A] space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-black uppercase">
                    {catDraft.id ? 'EDIT CONTENT NODE' : 'ADD CONTENT NODE'}
                  </h3>
                  {catDraft.id && (
                    <button
                      type="button"
                      onClick={() => setCatDraft(EMPTY_CATEGORY_DRAFT)}
                      className="font-mono text-xs font-bold underline"
                    >
                      CANCEL
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block font-mono text-[11px] font-bold uppercase mb-1">
                      Category Name
                    </label>
                    <input
                      type="text"
                      required
                      value={catDraft.name}
                      onChange={(e) => setCatDraft((p) => ({ ...p, name: e.target.value }))}
                      className="w-full px-3 py-2 text-sm bg-[#F4F3EE] border-2 border-[#0A0A0A]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase mb-1">
                      Mix %
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={catDraft.sharePercent}
                      onChange={(e) =>
                        setCatDraft((p) => ({ ...p, sharePercent: Number(e.target.value) }))
                      }
                      className="w-full px-3 py-2 font-mono text-sm bg-[#F4F3EE] border-2 border-[#0A0A0A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase mb-1">
                    Short Focus Line
                  </label>
                  <input
                    type="text"
                    required
                    value={catDraft.focusLine}
                    onChange={(e) => setCatDraft((p) => ({ ...p, focusLine: e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-[#F4F3EE] border-2 border-[#0A0A0A]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase mb-1">
                    Signature Reel Angle
                  </label>
                  <input
                    type="text"
                    value={catDraft.sampleHook}
                    onChange={(e) => setCatDraft((p) => ({ ...p, sampleHook: e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-[#F4F3EE] border-2 border-[#0A0A0A]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase mb-1">
                    Neo-Brutalist Block Accent
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {BRUTAL_PALETTE.map((swatch) => (
                      <button
                        key={swatch.bg}
                        type="button"
                        onClick={() =>
                          setCatDraft((p) => ({
                            ...p,
                            accentBg: swatch.bg,
                            accentText: swatch.text,
                          }))
                        }
                        style={{ backgroundColor: swatch.bg, color: swatch.text }}
                        className={`px-2.5 py-1 font-mono text-[11px] font-bold border-2 border-[#0A0A0A] ${
                          catDraft.accentBg === swatch.bg ? 'ring-2 ring-offset-1 ring-[#0A0A0A]' : ''
                        }`}
                      >
                        {swatch.label}
                      </button>
                    ))}
                  </div>
                </div>

                {catError && (
                  <p role="alert" className="font-mono text-xs font-bold text-[#FF4D00]">
                    {catError}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 font-display text-xs font-black uppercase bg-[#CCFF00] text-[#0A0A0A] border-2 border-[#0A0A0A] brutal-shadow-sm brutal-press"
                >
                  <Plus className="w-4 h-4" />
                  <span>{catDraft.id ? 'UPDATE NODE' : 'ADD NODE'}</span>
                </button>
              </form>

              <div className="border-[3px] border-[#0A0A0A] divide-y-2 divide-[#0A0A0A] bg-white">
                {cms.categories.map((cat) => (
                  <div key={cat.id} className="p-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-5 h-5 border-2 border-[#0A0A0A] shrink-0"
                        style={{ backgroundColor: cat.accentBg }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="font-display text-sm font-extrabold uppercase truncate">
                          {cat.name}
                        </div>
                        <div className="font-mono text-[11px] text-[#0A0A0A]/65 truncate">
                          {cat.focusLine}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setCatDraft({ ...cat })}
                        aria-label={`Edit ${cat.name}`}
                        className="p-1.5 border-2 border-[#0A0A0A] bg-[#FFE500]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat.id)}
                        aria-label={`Delete ${cat.name}`}
                        className="p-1.5 border-2 border-[#0A0A0A] bg-[#FF4D00] text-white"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: BRAND & CONTACT */}
          {activeTab === 'contact' && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="p-3.5 bg-white border-2 border-[#0A0A0A] font-mono text-xs">
                EMAIL DELIVERY MODE:{' '}
                <strong className="text-[#1E40FF]">
                  {emailAutomated
                    ? 'AUTOMATIC SERVER EMAIL ACTIVE (RESEND)'
                    : 'INSTANT INBOX + ONE-CLICK EMAIL HANDOFF (ADD RESEND_API_KEY IN SECRETS FOR AUTO-SEND)'}
                </strong>
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-xs font-bold uppercase">Supporting Tagline</label>
                <input
                  type="text"
                  value={profileDraft.tagline}
                  onChange={(e) => setProfileDraft((p) => ({ ...p, tagline: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-white border-2 border-[#0A0A0A]"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-xs font-bold uppercase">Introduction</label>
                <textarea
                  rows={3}
                  value={profileDraft.intro}
                  onChange={(e) => setProfileDraft((p) => ({ ...p, intro: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-white border-2 border-[#0A0A0A] resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block font-mono text-xs font-bold uppercase">
                    Instagram Profile URL
                  </label>
                  <input
                    type="url"
                    value={profileDraft.instagramUrl}
                    onChange={(e) =>
                      setProfileDraft((p) => ({ ...p, instagramUrl: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm bg-white border-2 border-[#0A0A0A]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-mono text-xs font-bold uppercase">
                    Enquiries Email
                  </label>
                  <input
                    type="email"
                    value={profileDraft.businessEmail}
                    onChange={(e) =>
                      setProfileDraft((p) => ({ ...p, businessEmail: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm bg-white border-2 border-[#0A0A0A]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block font-mono text-xs font-bold uppercase">Location</label>
                <input
                  type="text"
                  value={profileDraft.location}
                  onChange={(e) => setProfileDraft((p) => ({ ...p, location: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-white border-2 border-[#0A0A0A]"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-3 font-display text-sm font-black uppercase bg-[#CCFF00] text-[#0A0A0A] border-[3px] border-[#0A0A0A] brutal-shadow-sm brutal-press"
              >
                SAVE BRAND SETTINGS →
              </button>
            </form>
          )}

          {/* TAB 5: BUSINESS ENQUIRIES INBOX */}
          {activeTab === 'enquiries' && (
            <div className="space-y-3">
              {cms.enquiries.length === 0 ? (
                <div className="p-8 text-center bg-white border-[3px] border-[#0A0A0A] space-y-1">
                  <p className="font-display text-base font-black uppercase">NO ENQUIRIES YET</p>
                  <p className="text-xs text-[#0A0A0A]/70">
                    Leads submitted in Section 03 appear here and trigger email notifications.
                  </p>
                </div>
              ) : (
                cms.enquiries.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 bg-white border-[3px] border-[#0A0A0A] space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-display text-sm font-black uppercase">
                          {item.name} — {item.company}
                        </div>
                        <div className="font-mono text-[11px] text-[#0A0A0A]/70">
                          {item.email} / {item.phone} / {item.submittedAt}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          aria-label="Lead status"
                          value={item.status}
                          onChange={(e) =>
                            onUpdateCms((prev) => ({
                              ...prev,
                              enquiries: prev.enquiries.map((q) =>
                                q.id === item.id
                                  ? { ...q, status: e.target.value as BusinessEnquiry['status'] }
                                  : q
                              ),
                            }))
                          }
                          className="px-2 py-1 font-mono text-xs font-bold bg-[#FFE500] border-2 border-[#0A0A0A]"
                        >
                          <option value="New">NEW</option>
                          <option value="Reviewed">REVIEWED</option>
                          <option value="Booked">BOOKED</option>
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCms((prev) => ({
                              ...prev,
                              enquiries: prev.enquiries.filter((q) => q.id !== item.id),
                            }))
                          }
                          aria-label="Delete enquiry"
                          className="p-1.5 border-2 border-[#0A0A0A] bg-[#FF4D00] text-white"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm bg-[#F4F3EE] p-3 border-2 border-[#0A0A0A]">
                      {item.requirements}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Footer Backup Bar */}
        <div className="px-5 py-3.5 bg-white border-t-[3px] border-[#0A0A0A] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-bold uppercase bg-[#F4F3EE] border-2 border-[#0A0A0A] hover:bg-[#CCFF00]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>EXPORT</span>
            </button>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-bold uppercase bg-[#F4F3EE] border-2 border-[#0A0A0A] hover:bg-[#CCFF00] cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>IMPORT</span>
              <input
                type="file"
                accept="application/json"
                onChange={handleImportJson}
                className="sr-only"
              />
            </label>
          </div>
          <button
            type="button"
            onClick={() => {
              onUpdateCms(() => DEFAULT_CMS_STATE);
              notify('DEFAULTS RESTORED');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-bold uppercase text-[#0A0A0A]/70 hover:text-[#FF4D00]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>RESET</span>
          </button>
        </div>
          </>
        )}
      </div>
    </div>
  );
}
