'use client';

import React from 'react';
import { CheckCircleIcon, SpinnerIcon } from '@/components/icons/AppIcons';

interface UploadProgressBarProps {
  percent: number;
  label: string;
  subLabel?: string;
  phase?: 'creating' | 'transferring' | 'processing' | 'done';
  compact?: boolean;
}

export function UploadProgressBar({
  percent,
  label,
  subLabel,
  phase = 'transferring',
  compact = false,
}: UploadProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, Math.round(percent)));
  const isDone = phase === 'done' || clamped >= 100;

  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={
        compact
          ? 'w-full space-y-1.5'
          : 'rounded-xl border border-[#BFDBFE] bg-[#EEF4FF] p-3.5 space-y-2 shadow-2xs'
      }
    >
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          {isDone ? (
            <CheckCircleIcon className="w-4 h-4 text-emerald-600 shrink-0 animate-check-pop" />
          ) : (
            <SpinnerIcon className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
          )}
          <span className="font-bold text-[#0B2149] truncate">{label}</span>
        </div>

        <span
          className={`shrink-0 px-2 py-0.5 rounded font-mono text-[11px] font-bold ${
            isDone
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-[#0B2149] text-[#FBB040]'
          }`}
        >
          {clamped}%
        </span>
      </div>

      <div className="w-full h-2.5 rounded-full bg-[#DCE6F7] overflow-hidden">
        <div
          className={`relative h-full rounded-full overflow-hidden transition-all duration-200 ease-out ${
            isDone
              ? 'bg-emerald-500'
              : 'bg-gradient-to-r from-[#0B2149] via-[#2563EB] to-[#FBB040] progress-shimmer'
          }`}
          style={{ width: `${clamped}%` }}
        />
      </div>

      {subLabel && (
        <p className="text-[11px] text-[#475569] font-medium truncate">{subLabel}</p>
      )}
    </div>
  );
}
