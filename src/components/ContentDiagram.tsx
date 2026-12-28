import { useMemo, useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import type { ContentCategory } from '../data/cmsStore';

interface ContentDiagramProps {
  handle: string;
  categories: ContentCategory[];
  onSelectCategoryFilter: (categoryName: string) => void;
}

const ACCENT_SURFACE_CLASSES: Record<string, string> = {
  '#CCFF00': 'bg-[#CCFF00] text-[#0A0A0A]',
  '#1E40FF': 'bg-[#1E40FF] text-white',
  '#FFE500': 'bg-[#FFE500] text-[#0A0A0A]',
  '#FF4D00': 'bg-[#FF4D00] text-white',
  '#FFFFFF': 'bg-[#FFFFFF] text-[#0A0A0A]',
  '#0A0A0A': 'bg-[#0A0A0A] text-[#CCFF00]',
};

const MOBILE_ACTIVE_NODE_CLASSES: Record<string, string> = {
  '#CCFF00': 'bg-[#CCFF00] text-[#0A0A0A]',
  '#1E40FF': 'bg-[#1E40FF] text-white',
  '#FFE500': 'bg-[#FFE500] text-[#0A0A0A]',
  '#FF4D00': 'bg-[#FF4D00] text-white',
  '#FFFFFF': 'bg-[#F4F3EE] text-[#0A0A0A]',
  '#0A0A0A': 'bg-[#0A0A0A] text-[#CCFF00]',
};

const ACTIVE_DOT_CLASSES: Record<string, string> = {
  '#CCFF00': 'bg-[#0A0A0A]',
  '#1E40FF': 'bg-[#CCFF00]',
  '#FFE500': 'bg-[#0A0A0A]',
  '#FF4D00': 'bg-[#CCFF00]',
  '#FFFFFF': 'bg-[#FF4D00]',
  '#0A0A0A': 'bg-[#CCFF00]',
};

function getSignalBars(sharePercent: number): number {
  if (sharePercent >= 22) return 5;
  if (sharePercent >= 18) return 4;
  if (sharePercent >= 14) return 3;
  if (sharePercent >= 11) return 2;
  return 1;
}

export function ContentDiagram({
  handle,
  categories,
  onSelectCategoryFilter,
}: ContentDiagramProps) {
  const [activeId, setActiveId] = useState<string>(categories[0]?.id || '');

  const activeCategory = useMemo(
    () => categories.find((c) => c.id === activeId) || categories[0],
    [categories, activeId]
  );

  if (!activeCategory) return null;

  // Coordinates for the desktop 6-node Neo-Brutalist circuit diagram (viewBox 640 x 380)
  const center = { x: 320, y: 190 };
  const slots = [
    { x: 112, y: 66 },
    { x: 528, y: 66 },
    { x: 96, y: 190 },
    { x: 544, y: 190 },
    { x: 112, y: 314 },
    { x: 528, y: 314 },
  ];

  const mappedNodes = categories.map((cat, idx) => {
    const slot = slots[idx % slots.length];
    return { cat, x: slot.x, y: slot.y };
  });

  const spotlightSurfaceClass =
    ACCENT_SURFACE_CLASSES[activeCategory.accentBg] ?? 'bg-[#CCFF00] text-[#0A0A0A]';

  return (
    <div className="bg-white border-[3px] border-[#0A0A0A] brutal-shadow">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Neo-Brutalist Content Signal Map */}
        <div className="lg:col-span-7 brutal-grid-bg p-4 sm:p-8 border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-[#0A0A0A] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-4 pb-3 sm:pb-4 border-b-2 border-[#0A0A0A] text-xs font-mono font-bold uppercase tracking-wider">
            <span>CONTENT SIGNAL MAP</span>
            <span className="md:hidden text-[#1E40FF]">TAP ANY CHANNEL</span>
            <span className="hidden md:inline">CLICK ANY NODE</span>
          </div>

          {/* ==============================================================
              MOBILE CREATIVE VIEW (< md): Vertical Broadcast Signal Patchboard
              Built specifically for effortless phone legibility & tactile fun
             ============================================================== */}
          <div className="md:hidden pt-4 pb-1">
            {/* Brand Broadcast Core Node */}
            <div className="bg-[#CCFF00] text-[#0A0A0A] border-[3px] border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-display text-base font-black uppercase tracking-tight leading-none">
                  RAGHAV TALKS DAILY
                </div>
                <div className="font-mono text-[11px] font-bold uppercase mt-1 opacity-85 truncate">
                  {handle}
                </div>
              </div>
              <div className="shrink-0 bg-[#0A0A0A] text-[#CCFF00] px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider">
                {activeCategory.shortCode}
              </div>
            </div>

            {/* Vertical Architectural Circuit Trunk & Horizontal Distribution Bus */}
            <div aria-hidden="true" className="flex flex-col items-center">
              <div className="relative w-[3px] h-5 bg-[#0A0A0A]">
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-[#FF4D00] border-2 border-[#0A0A0A]" />
              </div>
              <div className="w-[74%] h-[3px] bg-[#0A0A0A] relative">
                <span className="absolute left-0 top-0 w-[3px] h-3 bg-[#0A0A0A]" />
                <span className="absolute right-0 top-0 w-[3px] h-3 bg-[#0A0A0A]" />
              </div>
              <div className="h-3" />
            </div>

            {/* 2-Column Tactile Signal Channel Matrix */}
            <div className="relative">
              {/* Subtle vertical center circuit spine */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-2 left-1/2 -translate-x-1/2 border-l-2 border-dashed border-[#0A0A0A]/35"
              />

              <div className="grid grid-cols-2 gap-3 relative z-10">
                {categories.map((cat) => {
                  const isSelected = cat.id === activeCategory.id;
                  const activeClasses =
                    MOBILE_ACTIVE_NODE_CLASSES[cat.accentBg] ?? 'bg-[#CCFF00] text-[#0A0A0A]';
                  const dotClass = ACTIVE_DOT_CLASSES[cat.accentBg] ?? 'bg-[#0A0A0A]';
                  const filledBars = getSignalBars(cat.sharePercent);

                  return (
                    <button
                      key={cat.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setActiveId(cat.id)}
                      className={`group relative min-h-[112px] p-3.5 text-left border-[3px] border-[#0A0A0A] flex flex-col justify-between gap-2.5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40FF] ${
                        isSelected
                          ? `${activeClasses} shadow-[5px_5px_0px_#0A0A0A] -translate-x-0.5 -translate-y-0.5`
                          : 'bg-white text-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] active:translate-x-[1px] active:translate-y-[1px]'
                      }`}
                    >
                      {/* Channel Index + Live Signal Dot */}
                      <div className="w-full flex items-center justify-between gap-1.5">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wide opacity-85">
                          {cat.shortCode}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`w-2.5 h-2.5 shrink-0 border-2 border-current ${
                            isSelected ? dotClass : 'bg-transparent opacity-45'
                          }`}
                        />
                      </div>

                      {/* Large, Crisp Category Name */}
                      <div className="font-display text-[15px] leading-[1.15] font-black uppercase tracking-tight break-words">
                        {cat.name}
                      </div>

                      {/* Creative Editorial Signal Strength Meter */}
                      <div className="w-full pt-1.5 border-t border-current/20 flex items-center justify-between gap-2">
                        <div className="flex items-end gap-1 h-2.5" aria-hidden="true">
                          {[1, 2, 3, 4, 5].map((level) => (
                            <span
                              key={level}
                              className={`w-1.5 border border-current/70 ${
                                level === 1
                                  ? 'h-1'
                                  : level === 2
                                    ? 'h-1.5'
                                    : level === 3
                                      ? 'h-2'
                                      : level === 4
                                        ? 'h-2.5'
                                        : 'h-3'
                              } ${level <= filledBars ? 'bg-current' : 'bg-transparent opacity-30'}`}
                            />
                          ))}
                        </div>
                        <span className="font-mono text-[10px] font-bold tabular-nums opacity-85">
                          {cat.sharePercent}%
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Output Signal Connector Pointing Into Spotlight Panel Below */}
            <div className="flex flex-col items-center pt-3">
              <div aria-hidden="true" className="w-[3px] h-3.5 bg-[#0A0A0A]" />
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#0A0A0A] text-[#CCFF00] font-mono text-[10px] font-bold uppercase tracking-wider">
                <span>ACTIVE SIGNAL DETAILS</span>
                <ArrowDown className="w-3 h-3" aria-hidden="true" />
              </div>
            </div>
          </div>

          {/* ==============================================================
              DESKTOP / TABLET VIEW (md+): Horizontal Geometric Circuit Blueprint
             ============================================================== */}
          <div className="hidden md:block my-4 w-full">
            <svg
              viewBox="0 0 640 380"
              role="img"
              aria-label="Interactive Neo-Brutalist content categories diagram for Raghav Talks Daily"
              className="w-full h-auto overflow-visible select-none"
            >
              {/* Orthogonal Brutalist Circuit Lines */}
              {mappedNodes.map(({ cat, x, y }) => {
                const isSelected = cat.id === activeCategory.id;
                const midX = x < center.x ? center.x - 105 : center.x + 105;
                const pathD = `M ${center.x} ${center.y} L ${midX} ${center.y} L ${midX} ${y} L ${x} ${y}`;
                return (
                  <g key={`path-${cat.id}`}>
                    <path
                      d={pathD}
                      fill="none"
                      stroke="#0A0A0A"
                      strokeWidth={isSelected ? 4 : 2}
                      strokeDasharray={isSelected ? undefined : '6 5'}
                    />
                    {isSelected && (
                      <circle cx={midX} cy={y} r={5} fill="#FF4D00" stroke="#0A0A0A" strokeWidth={2} />
                    )}
                  </g>
                );
              })}

              {/* Central Brand Core Block */}
              <g>
                <rect
                  x={center.x - 74 + 5}
                  y={center.y - 44 + 5}
                  width={148}
                  height={88}
                  fill="#0A0A0A"
                />
                <rect
                  x={center.x - 74}
                  y={center.y - 44}
                  width={148}
                  height={88}
                  fill="#CCFF00"
                  stroke="#0A0A0A"
                  strokeWidth={3}
                />
                <text
                  x={center.x}
                  y={center.y - 8}
                  textAnchor="middle"
                  fill="#0A0A0A"
                  fontSize="14"
                  fontWeight="900"
                  fontFamily="Archivo, sans-serif"
                >
                  RAGHAV TALKS
                </text>
                <text
                  x={center.x}
                  y={center.y + 10}
                  textAnchor="middle"
                  fill="#0A0A0A"
                  fontSize="14"
                  fontWeight="900"
                  fontFamily="Archivo, sans-serif"
                >
                  DAILY
                </text>
                <text
                  x={center.x}
                  y={center.y + 29}
                  textAnchor="middle"
                  fill="#0A0A0A"
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {handle}
                </text>
              </g>

              {/* Interactive Sharp Category Nodes */}
              {mappedNodes.map(({ cat, x, y }) => {
                const isSelected = cat.id === activeCategory.id;
                const w = 178;
                const h = 56;
                const fillBg = isSelected ? cat.accentBg : '#FFFFFF';
                const textFill = isSelected ? cat.accentText : '#0A0A0A';
                const shortLabel =
                  cat.name.length > 22 ? `${cat.name.slice(0, 20)}…` : cat.name;

                return (
                  <g
                    key={cat.id}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    aria-label={`Select ${cat.name}`}
                    onClick={() => setActiveId(cat.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveId(cat.id);
                      }
                    }}
                    className="cursor-pointer outline-none"
                  >
                    {/* Hard Offset Shadow */}
                    <rect
                      x={x - w / 2 + (isSelected ? 6 : 4)}
                      y={y - h / 2 + (isSelected ? 6 : 4)}
                      width={w}
                      height={h}
                      fill="#0A0A0A"
                    />
                    <rect
                      x={x - w / 2}
                      y={y - h / 2}
                      width={w}
                      height={h}
                      fill={fillBg}
                      stroke="#0A0A0A"
                      strokeWidth={isSelected ? 3.5 : 2.5}
                    />
                    <text
                      x={x}
                      y={y - 6}
                      textAnchor="middle"
                      fill={textFill}
                      fontSize="9.5"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                      opacity={0.85}
                    >
                      {cat.shortCode}
                    </text>
                    <text
                      x={x}
                      y={y + 13}
                      textAnchor="middle"
                      fill={textFill}
                      fontSize="12"
                      fontWeight="800"
                      fontFamily="Archivo, sans-serif"
                    >
                      {shortLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Right: Active Category Spotlight Box */}
        <div
          className={`lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6 transition-colors duration-200 ${spotlightSurfaceClass}`}
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4 pb-3 border-b-2 border-current/25 font-mono text-xs font-bold uppercase">
              <span>{activeCategory.shortCode}</span>
              <span className="tabular-nums">{activeCategory.sharePercent}% CONTENT MIX</span>
            </div>

            <h3 className="font-display text-3xl sm:text-4xl font-black uppercase tracking-tight leading-[1.02]">
              {activeCategory.name}
            </h3>

            <p className="text-sm sm:text-base font-semibold leading-snug opacity-95">
              {activeCategory.focusLine}
            </p>

            {/* Graphic Editorial Hook Strip */}
            <div className="p-4 bg-[#0A0A0A] text-[#F4F3EE] border-2 border-[#0A0A0A]">
              <div className="font-mono text-[11px] font-bold text-[#CCFF00] uppercase mb-1">
                SIGNATURE REEL ANGLE
              </div>
              <p className="text-sm font-medium leading-relaxed">“{activeCategory.sampleHook}”</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectCategoryFilter(activeCategory.name)}
            className="w-full inline-flex items-center justify-between gap-3 px-5 py-3.5 text-xs sm:text-sm font-display font-extrabold uppercase tracking-wide bg-white text-[#0A0A0A] border-[3px] border-[#0A0A0A] brutal-shadow-sm brutal-press whitespace-nowrap"
          >
            <span className="truncate">WATCH LIVE FEED: {activeCategory.name}</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
