import { useLanguage } from '../i18n/LanguageContext';
import { fill } from '../i18n/translations';

interface ProgressRingProps {
  value: number;
  completed: number;
  total: number;
}

export default function ProgressRing({ value, completed, total }: ProgressRingProps) {
  const { t } = useLanguage();
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(100, Math.max(0, value));

  return (
    <div
      className="relative size-32 shrink-0"
      role="img"
      aria-label={fill(t.common.progressAria, { completed, total, percentage })}
    >
      <svg className="size-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="currentColor" strokeWidth="8" className="text-zinc-800" />
        <circle cx="60" cy="60" r={radius} fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" className="text-emerald-400 transition-[stroke-dashoffset] duration-500" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - percentage / 100)} />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <strong className="text-2xl font-semibold text-white">{percentage}%</strong>
        <span className="text-xs text-zinc-400">{fill(t.common.doneCount, { completed, total })}</span>
      </div>
    </div>
  );
}
