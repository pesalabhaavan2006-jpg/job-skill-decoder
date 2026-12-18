import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileSearch,
  Sparkles,
} from 'lucide-react';
import { computeLearningProgress, type RoadmapItem } from '@shared/types';
import { AppLayout } from '@/components/AppLayout';
import { useDecoder } from '@/context/DecoderContext';

type LevelFilter = 'All' | 'Beginner' | 'Intermediate' | 'Advanced';

const LEVEL_CONFIG = {
  Beginner: {
    title: 'Beginner Level',
    subtitle: 'Foundational concepts to get comfortable first',
    badge: 'bg-emerald-100 text-emerald-800',
    border: 'border-emerald-200',
  },
  Intermediate: {
    title: 'Intermediate Level',
    subtitle: 'Core tools & frameworks used in daily projects',
    badge: 'bg-indigo-100 text-indigo-800',
    border: 'border-indigo-200',
  },
  Advanced: {
    title: 'Advanced Level',
    subtitle: 'Production readiness, cloud deployment & polish',
    badge: 'bg-purple-100 text-purple-800',
    border: 'border-purple-200',
  },
};

function RoadmapCard({
  item,
  completed,
  onToggle,
}: {
  item: RoadmapItem;
  completed: boolean;
  onToggle: (id: string) => void;
}) {
  const cfg = LEVEL_CONFIG[item.level];

  return (
    <div
      className={`card-surface p-5 transition-all ${
        completed
          ? 'border-emerald-300 bg-emerald-50/30'
          : 'hover:border-indigo-300'
      }`}
    >
      <div className="flex items-start gap-4">
        <button
          type="button"
          onClick={() => onToggle(item.id)}
          aria-pressed={completed}
          aria-label={`Mark ${item.skillName} as ${completed ? 'incomplete' : 'completed'}`}
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition ${
            completed
              ? 'border-emerald-600 bg-emerald-600 text-white'
              : 'border-slate-300 bg-white hover:border-indigo-500'
          }`}
        >
          {completed && <CheckCircle2 className="h-4 w-4" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-navy-900 px-2.5 py-0.5 text-xs font-bold text-white">
                Step #{item.recommendedOrder}
              </span>
              <h3
                className={`text-base font-extrabold ${
                  completed ? 'text-emerald-900 line-through' : 'text-navy-900'
                }`}
              >
                {item.skillName}
              </h3>
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${cfg.badge}`}>
                {item.level}
              </span>
            </div>

            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
              <Clock className="h-3.5 w-3.5 text-indigo-600" />
              {item.estimatedDuration}
            </span>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                What to Learn
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">
                {item.whatToLearn}
              </p>
            </div>
            <div className="rounded-xl bg-indigo-50/50 p-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                Why It&apos;s Important
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">
                {item.whyImportant}
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500">
              Free Resources:
            </span>
            {item.freeResources.map((res, idx) => (
              <a
                key={`${res.url}-${idx}`}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50"
              >
                <span>{res.title}</span>
                <span className="text-[10px] text-slate-400">({res.platform})</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function RoadmapPage() {
  const { activeAnalysis, toggleChecklistSkill } = useDecoder();
  const [filter, setFilter] = useState<LevelFilter>('All');
  const [hideCompleted, setHideCompleted] = useState(false);

  if (!activeAnalysis) {
    return (
      <AppLayout>
        <div className="card-surface mx-auto max-w-xl p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
            <BookOpen className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-xl font-extrabold text-navy-900">
            No Learning Roadmap Generated Yet
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Analyze a job description first to unlock a personalized Beginner,
            Intermediate, and Advanced roadmap with interactive checkboxes.
          </p>
          <Link
            to="/analyze"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-purple-glow px-6 py-3 text-sm font-bold text-white shadow-md"
          >
            <FileSearch className="h-4 w-4" />
            Analyze a Job Description
          </Link>
        </div>
      </AppLayout>
    );
  }

  const { analysis, completedSkillIds } = activeAnalysis;
  const completedSet = new Set(completedSkillIds);
  const progress = computeLearningProgress(analysis, completedSkillIds);

  const sections: {
    level: 'Beginner' | 'Intermediate' | 'Advanced';
    items: RoadmapItem[];
  }[] = [
    { level: 'Beginner', items: analysis.learningRoadmap.beginner },
    { level: 'Intermediate', items: analysis.learningRoadmap.intermediate },
    { level: 'Advanced', items: analysis.learningRoadmap.advanced },
  ];

  const visibleSections = sections
    .filter((s) => filter === 'All' || s.level === filter)
    .map((s) => ({
      ...s,
      items: hideCompleted
        ? s.items.filter((item) => !completedSet.has(item.id))
        : s.items,
    }));

  return (
    <AppLayout>
      <div className="space-y-7">
        {/* Progress Header */}
        <div className="rounded-3xl bg-brand-gradient p-7 text-white shadow-lg">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-indigo-100">
                <Sparkles className="h-3.5 w-3.5" />
                Interactive Learning Roadmap & Checklist
              </div>
              <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                {analysis.jobTitle}
              </h1>
              <p className="mt-1 text-sm text-indigo-100">
                Check off skills as you complete them. Your progress syncs
                automatically to your Student Dashboard.
              </p>
            </div>

            <div className="min-w-[240px] rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>Learning Progress</span>
                <span className="text-base font-extrabold text-purple-200">
                  {progress.percentage}%
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-purple-300 transition-all duration-500"
                  style={{ width: `${progress.percentage}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-indigo-100">
                <span>
                  {progress.completedCount} of {progress.totalCount} skills completed
                </span>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1 font-bold text-white underline-offset-2 hover:underline"
                >
                  Dashboard <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as LevelFilter[]).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                    filter === tab
                      ? 'bg-navy-900 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {tab === 'All' ? 'All Levels' : `${tab} Level`}
                </button>
              )
            )}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={hideCompleted}
              onChange={(e) => setHideCompleted(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Hide completed skills
          </label>
        </div>

        {/* Level Sections */}
        <div className="space-y-8">
          {visibleSections.map(({ level, items }) => {
            const cfg = LEVEL_CONFIG[level];
            return (
              <section key={level} className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${cfg.badge}`}
                      >
                        {cfg.title}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {items.length} skill{items.length === 1 ? '' : 's'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{cfg.subtitle}</p>
                  </div>
                </div>

                {items.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
                    All skills in this level are completed or filtered out.
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {items.map((item) => (
                      <RoadmapCard
                        key={item.id}
                        item={item}
                        completed={completedSet.has(item.id)}
                        onToggle={toggleChecklistSkill}
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
