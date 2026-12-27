import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { ContentCategory } from '../data/cmsStore';

interface ContentDiagramProps {
  handle: string;
  categories: ContentCategory[];
  onSelectCategoryFilter: (categoryName: string) => void;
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

  // Coordinates for an architectural 6-node Neo-Brutalist circuit diagram (viewBox 640 x 380)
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

  return (
    <div className="bg-white border-[3px] border-[#0A0A0A] brutal-shadow">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Neo-Brutalist Geometric Node Blueprint */}
        <div className="lg:col-span-7 brutal-grid-bg p-5 sm:p-8 border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-[#0A0A0A] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-4 pb-4 border-b-2 border-[#0A0A0A] text-xs font-mono font-bold uppercase tracking-wider">
            <span>CONTENT SIGNAL MAP</span>
            <span>CLICK ANY NODE</span>
          </div>

          <div className="my-4 w-full">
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

          {/* Mobile Quick Node Buttons */}
          <div className="flex flex-wrap gap-2 lg:hidden pt-3 border-t-2 border-[#0A0A0A]">
            {categories.map((cat) => {
              const active = cat.id === activeCategory.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveId(cat.id)}
                  className={`px-3 py-1.5 text-xs font-mono font-bold border-2 border-[#0A0A0A] transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'bg-[#CCFF00] text-[#0A0A0A]' : 'bg-white text-[#0A0A0A]'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Active Category Spotlight Box */}
        <div
          className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6 transition-colors duration-200"
          style={{
            backgroundColor: activeCategory.accentBg,
            color: activeCategory.accentText,
          }}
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
