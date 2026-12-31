import React, { useState } from 'react';
import { formatINR } from '../utils/format';

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  slices: DonutSlice[];
  size?: number;
  strokeWidth?: number;
  centerLabel?: string;
  centerValue?: string;
  showLegend?: boolean;
}

export const DonutChart: React.FC<DonutChartProps> = ({
  slices,
  size = 192,
  strokeWidth = 28,
  centerLabel = 'Total',
  centerValue,
  showLegend = true,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const validSlices = slices.filter((s) => s.value > 0);
  const total = validSlices.reduce((sum, s) => sum + s.value, 0);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  let cumulativeOffset = 0;

  const activeSlice = hoveredIndex !== null ? validSlices[hoveredIndex] : null;
  const displayLabel = activeSlice ? activeSlice.label : centerLabel;
  const displayValue = activeSlice
    ? formatINR(activeSlice.value)
    : centerValue || formatINR(total);
  const displayPct =
    activeSlice && total > 0 ? `${Math.round((activeSlice.value / total) * 100)}%` : null;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          role="img"
          aria-label="Breakdown chart"
        >
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-100 dark:text-slate-800"
          />
          {total > 0 &&
            validSlices.map((slice, idx) => {
              const fraction = slice.value / total;
              const dash = Math.max(0, fraction * circumference - (validSlices.length > 1 ? 2 : 0));
              const offset = cumulativeOffset;
              cumulativeOffset += fraction * circumference;
              const isActive = hoveredIndex === idx;

              return (
                <circle
                  key={slice.label}
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={slice.color}
                  strokeWidth={isActive ? strokeWidth + 4 : strokeWidth}
                  strokeDasharray={`${dash} ${circumference}`}
                  strokeDashoffset={-offset}
                  strokeLinecap="butt"
                  className="transition-all duration-200 cursor-pointer"
                  opacity={hoveredIndex === null || isActive ? 1 : 0.45}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onClick={() => setHoveredIndex(isActive ? null : idx)}
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-5 pointer-events-none">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate max-w-full">
            {displayLabel}
          </span>
          <span className="mt-0.5 text-base font-bold text-slate-900 dark:text-white tabular-nums leading-tight">
            {displayValue}
          </span>
          {displayPct && (
            <span className="mt-0.5 text-[11px] font-semibold text-[#1D63DC] dark:text-blue-400 tabular-nums">
              {displayPct}
            </span>
          )}
        </div>
      </div>

      {showLegend && (
        <div className="w-full flex-1 space-y-2.5">
          {validSlices.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No values to chart yet.
            </p>
          ) : (
            validSlices.map((slice, idx) => {
              const pct = total > 0 ? Math.round((slice.value / total) * 100) : 0;
              const isActive = hoveredIndex === idx;
              return (
                <button
                  key={slice.label}
                  type="button"
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onClick={() => setHoveredIndex(isActive ? null : idx)}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left transition-colors ${
                    isActive
                      ? 'bg-blue-50 dark:bg-blue-950/50'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-3 h-3 rounded-sm shrink-0"
                      style={{ backgroundColor: slice.color }}
                    />
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                      {slice.label}
                    </span>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {formatINR(slice.value)}
                    </span>
                    <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                      {pct}%
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
