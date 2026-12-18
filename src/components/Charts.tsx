import type { DecodedJobAnalysis } from '@shared/types';

export function CircularProgressRing({
  percentage,
  size = 128,
  strokeWidth = 10,
  label,
  sublabel,
}: {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <defs>
            <linearGradient id="purpleRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4f46e5" />
              <stop offset="100%" stopColor="#9333ea" />
            </linearGradient>
          </defs>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#e2e8f0"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="url(#purpleRingGrad)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-extrabold text-navy-900">{clamped}%</span>
          {sublabel && (
            <span className="text-[11px] font-medium text-slate-500">{sublabel}</span>
          )}
        </div>
      </div>
      {label && (
        <span className="mt-2 text-xs font-semibold text-slate-600">{label}</span>
      )}
    </div>
  );
}

export function SkillDistributionChart({
  analysis,
}: {
  analysis: DecodedJobAnalysis;
}) {
  const tech = analysis.technicalSkills;
  const rows = [
    {
      label: 'Programming Languages',
      count: tech.programmingLanguages.length,
      color: 'from-indigo-600 to-indigo-500',
    },
    {
      label: 'Frameworks & Libraries',
      count: tech.frameworks.length,
      color: 'from-purple-600 to-violet-500',
    },
    {
      label: 'Databases',
      count: tech.databases.length,
      color: 'from-blue-600 to-cyan-500',
    },
    {
      label: 'Developer Tools',
      count: tech.developerTools.length,
      color: 'from-fuchsia-600 to-pink-500',
    },
    {
      label: 'Cloud Technologies',
      count: tech.cloudTechnologies.length,
      color: 'from-violet-700 to-indigo-500',
    },
    {
      label: 'Other Technical',
      count: tech.otherTechnical.length,
      color: 'from-slate-700 to-slate-500',
    },
    {
      label: 'Soft Skills',
      count: analysis.softSkills.length,
      color: 'from-emerald-600 to-teal-500',
    },
  ];

  const maxCount = Math.max(1, ...rows.map((r) => r.count));

  return (
    <div className="space-y-3.5">
      {rows.map((row) => (
        <div key={row.label}>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700">{row.label}</span>
            <span className="font-bold text-navy-900">{row.count}</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${row.color} transition-all duration-500`}
              style={{ width: `${Math.max(row.count > 0 ? 8 : 0, (row.count / maxCount) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function RoadmapLevelProgressChart({
  analysis,
  completedSkillIds,
}: {
  analysis: DecodedJobAnalysis;
  completedSkillIds: string[];
}) {
  const completedSet = new Set(completedSkillIds);
  const levels = [
    {
      name: 'Beginner Level',
      items: analysis.learningRoadmap.beginner,
      badge: 'bg-emerald-100 text-emerald-700',
      bar: 'from-emerald-500 to-teal-500',
    },
    {
      name: 'Intermediate Level',
      items: analysis.learningRoadmap.intermediate,
      badge: 'bg-indigo-100 text-indigo-700',
      bar: 'from-indigo-500 to-blue-600',
    },
    {
      name: 'Advanced Level',
      items: analysis.learningRoadmap.advanced,
      badge: 'bg-purple-100 text-purple-700',
      bar: 'from-purple-600 to-fuchsia-600',
    },
  ];

  return (
    <div className="space-y-4">
      {levels.map((lvl) => {
        const total = lvl.items.length;
        const done = lvl.items.filter((i) => completedSet.has(i.id)).length;
        const pct = total > 0 ? Math.round((done / total) * 100) : 0;

        return (
          <div
            key={lvl.name}
            className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${lvl.badge}`}>
                {lvl.name}
              </span>
              <span className="text-xs font-bold text-navy-900">
                {done}/{total} ({pct}%)
              </span>
            </div>
            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${lvl.bar} transition-all duration-500`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
