import { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { InstagramReelItem } from '../data/cmsStore';
import { ResilientImage } from './ResilientImage';

interface ReelPlayerModalProps {
  reel: InstagramReelItem | null;
  onClose: () => void;
  onOpenAdminReels: () => void;
}

export function ReelPlayerModal({
  reel,
  onClose,
  onOpenAdminReels,
}: ReelPlayerModalProps) {
  useEffect(() => {
    if (!reel) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [reel, onClose]);

  if (!reel) return null;

  const officialEmbedSrc = reel.shortcode
    ? `https://www.instagram.com/reel/${encodeURIComponent(reel.shortcode)}/embed/`
    : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reel-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#F4F3EE] border-[3px] border-[#0A0A0A] brutal-shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 py-3.5 bg-[#0A0A0A] text-[#F4F3EE] border-b-[3px] border-[#0A0A0A]">
          <div className="font-mono text-xs font-bold uppercase tracking-wider truncate">
            <span className="text-[#CCFF00]">{reel.category}</span>
            <span aria-hidden="true" className="mx-2 text-white/40">
              /
            </span>
            <span className="tabular-nums">{reel.viewsLabel}</span>
            <span aria-hidden="true" className="mx-2 text-white/40">
              /
            </span>
            <span>{reel.publishedDate}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Reel viewer"
            className="inline-flex items-center justify-center w-9 h-9 bg-[#FF4D00] text-white border-2 border-[#0A0A0A] hover:bg-[#CCFF00] hover:text-[#0A0A0A] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left: Official Embedded Instagram Player or Bold Vertical Thumbnail */}
          <div className="md:col-span-6 bg-[#1E40FF] p-5 sm:p-6 flex items-center justify-center border-b-[3px] md:border-b-0 md:border-r-[3px] border-[#0A0A0A]">
            {officialEmbedSrc ? (
              <div className="w-full max-w-[330px] aspect-[9/16] bg-white border-[3px] border-[#0A0A0A] brutal-shadow-sm overflow-hidden">
                <iframe
                  src={officialEmbedSrc}
                  title={reel.title}
                  className="w-full h-full border-0"
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="w-full max-w-[330px] aspect-[3/4] bg-white border-[3px] border-[#0A0A0A] brutal-shadow-sm overflow-hidden">
                {reel.thumbnailUrl ? (
                  <ResilientImage
                    src={reel.thumbnailUrl}
                    alt={reel.title}
                    fallbackTitle={reel.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full p-6 bg-[#CCFF00] text-[#0A0A0A] flex flex-col justify-between">
                    <span className="font-mono text-xs font-bold uppercase">{reel.category}</span>
                    <div className="font-display text-2xl font-black uppercase leading-tight">
                      {reel.title}
                    </div>
                    <span className="font-mono text-xs font-bold tabular-nums">
                      {reel.viewsLabel} / {reel.likesLabel}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Editorial Copy & Direct Instagram Link */}
          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6 bg-[#F4F3EE]">
            <div className="space-y-4">
              <h2
                id="reel-modal-title"
                className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#0A0A0A] leading-[1.08]"
              >
                {reel.title}
              </h2>
              <p className="text-sm sm:text-base text-[#0A0A0A]/80 leading-relaxed">
                {reel.caption}
              </p>

              <div className="grid grid-cols-2 border-[3px] border-[#0A0A0A] bg-white">
                <div className="p-3.5 border-r-[3px] border-[#0A0A0A]">
                  <div className="font-mono text-[10px] font-bold uppercase text-[#0A0A0A]/60">
                    REACH
                  </div>
                  <div className="font-mono text-base font-bold text-[#0A0A0A] tabular-nums mt-0.5">
                    {reel.viewsLabel}
                  </div>
                </div>
                <div className="p-3.5 bg-[#FFE500]">
                  <div className="font-mono text-[10px] font-bold uppercase text-[#0A0A0A]/70">
                    ENGAGEMENT
                  </div>
                  <div className="font-mono text-base font-bold text-[#0A0A0A] tabular-nums mt-0.5">
                    {reel.likesLabel}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t-2 border-[#0A0A0A]">
              <a
                href={reel.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-display font-extrabold uppercase tracking-wide bg-[#CCFF00] text-[#0A0A0A] border-[3px] border-[#0A0A0A] brutal-shadow-sm brutal-press whitespace-nowrap"
              >
                <span>OPEN ORIGINAL REEL ON INSTAGRAM</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>

              {!officialEmbedSrc && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAdminReels();
                  }}
                  className="w-full py-2 font-mono text-xs font-bold uppercase underline underline-offset-4 text-[#0A0A0A]/75 hover:text-[#1E40FF] transition-colors"
                >
                  Paste a specific instagram.com/reel/ URL in Admin Dashboard to embed inline
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
