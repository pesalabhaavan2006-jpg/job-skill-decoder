import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  FileSearch,
  Layers,
  Plus,
  Sparkles,
  Trash2,
  TrendingUp,
  Users,
} from 'lucide-react';
import { computeLearningProgress, computeSkillCounts } from '@shared/types';
import { AppLayout } from '@/components/AppLayout';
import {
  CircularProgressRing,
  RoadmapLevelProgressChart,
  SkillDistributionChart,
} from '@/components/Charts';
import { useAuth } from '@/context/AuthContext';
import { useDecoder } from '@/context/DecoderContext';

export function DashboardPage() {
  const { user } = useAuth();
  const {
    analyses,
    activeAnalysis,
    setActiveAnalysisById,
    toggleChecklistSkill,
    removeAnalysis,
  } = useDecoder();

  if (!activeAnalysis) {
    return (
      <AppLayout>
        <div className="card-surface mx-auto max-w-xl p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <TrendingUp className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-xl font-extrabold text-navy-900">
            Your Student Dashboard Awaits
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Analyze your first job or internship description to unlock skill counts,
            progress charts, and your interactive learning tracker.
          </p>
          <Link
            to="/analyze"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-purple-glow px-6 py-3 text-sm font-bold text-white shadow-md"
          >
            <FileSearch className="h-4 w-4" />
            Analyze Your First Job
          </Link>
        </div>
      </AppLayout>
    );
  }

  const { analysis, completedSkillIds } = activeAnalysis;
  const counts = computeSkillCounts(analysis);
  const progress = computeLearningProgress(analysis, completedSkillIds);
  const completedSet = new Set(completedSkillIds);

  const kpis = [
    {
      label: 'Total Skills Identified',
      value: counts.totalSkills,
      sub: 'Technical + Soft skills',
      icon: Layers,
      accent: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Technical Skills',
      value: counts.technicalCount,
      sub: 'Languages, tools & cloud',
      icon: Code2,
      accent: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Soft Skills',
      value: counts.softCount,
      sub: 'Workplace strengths',
      icon: Users,
      accent: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Completed Tasks',
      value: `${progress.completedCount}/${progress.totalCount}`,
      sub: 'Roadmap items checked',
      icon: CheckCircle2,
      accent: 'bg-purple-50 text-purple-600',
    },
    {
      label: 'Learning Progress',
      value: `${progress.percentage}%`,
      sub: 'Overall roadmap mastery',
      icon: Award,
      accent: 'bg-fuchsia-50 text-fuchsia-600',
    },
  ];

  return (
    <AppLayout>
      <div className="space-y-7">
        {/* Top Welcome & Role Switcher */}
        <div className="flex flex-col justify-between gap-4 rounded-3xl bg-brand-gradient p-7 text-white shadow-lg lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-indigo-100">
              <Sparkles className="h-3.5 w-3.5" />
              {user ? `${user.displayName}'s Career Dashboard` : 'Student Dashboard'}
            </div>
            <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
              {analysis.jobTitle}
            </h1>
            <p className="mt-1 text-sm text-indigo-100">
              {analysis.companyOrContext} • Readiness Match:{' '}
              <strong>{analysis.skillGapAnalysis.readinessScore}%</strong>
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/analyze"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-navy-900 shadow-sm transition hover:bg-indigo-50"
            >
              <Plus className="h-4 w-4 text-purple-600" />
              Analyze New Job
            </Link>
            <Link
              to="/roadmap"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
            >
              <BookOpen className="h-4 w-4" />
              Full Roadmap
            </Link>
          </div>
        </div>

        {/* Saved Analyses Switcher */}
        {analyses.length > 1 && (
          <div className="card-surface p-4">
            <div className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              Saved Job Analyses ({analyses.length})
            </div>
            <div className="flex flex-wrap gap-2">
              {analyses.map((item) => {
                const isSelected = item.id === activeAnalysis.id;
                const itemProg = computeLearningProgress(
                  item.analysis,
                  item.completedSkillIds
                );
                return (
                  <div
                    key={item.id}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveAnalysisById(item.id)}
                      className="font-bold"
                    >
                      {item.analysis.jobTitle}{' '}
                      <span className="font-normal text-slate-500">
                        ({itemProg.percentage}%)
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeAnalysis(item.id)}
                      className="rounded p-0.5 text-slate-400 hover:text-rose-600"
                      title="Delete analysis"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 5 KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {kpis.map(({ label, value, sub, icon: Icon, accent }) => (
            <div key={label} className="card-surface p-5">
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 text-2xl font-extrabold text-navy-900">
                {value}
              </div>
              <div className="mt-0.5 text-xs font-bold text-slate-700">{label}</div>
              <div className="mt-0.5 text-[11px] text-slate-400">{sub}</div>
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="card-surface p-6 lg:col-span-4">
            <h2 className="text-base font-extrabold text-navy-900">
              Progress Overview
            </h2>
            <p className="text-xs text-slate-500">
              Checklist completion vs current job match
            </p>
            <div className="mt-6 flex items-center justify-around gap-4">
              <CircularProgressRing
                percentage={progress.percentage}
                size={122}
                label="Roadmap Done"
                sublabel={`${progress.completedCount}/${progress.totalCount}`}
              />
              <CircularProgressRing
                percentage={analysis.skillGapAnalysis.readinessScore}
                size={122}
                label="Skill Match"
                sublabel="Current Gap"
              />
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4">
              <div className="text-xs font-bold text-navy-900">
                Priority Next Skills
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {analysis.skillGapAnalysis.learnFirst.slice(0, 4).map((lf) => (
                  <span
                    key={lf.skillName}
                    className="rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-800"
                  >
                    #{lf.priorityOrder} {lf.skillName}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="card-surface p-6 lg:col-span-4">
            <h2 className="text-base font-extrabold text-navy-900">
              Skill Category Breakdown
            </h2>
            <p className="mb-4 text-xs text-slate-500">
              Distribution of identified skills across categories
            </p>
            <SkillDistributionChart analysis={analysis} />
          </div>

          <div className="card-surface p-6 lg:col-span-4">
            <h2 className="text-base font-extrabold text-navy-900">
              Roadmap Level Mastery
            </h2>
            <p className="mb-4 text-xs text-slate-500">
              Completion progress by difficulty tier
            </p>
            <RoadmapLevelProgressChart
              analysis={analysis}
              completedSkillIds={completedSkillIds}
            />
          </div>
        </div>

        {/* Interactive Checklist Quick-View */}
        <div className="card-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-extrabold text-navy-900">
                Quick Learning Checklist
              </h2>
              <p className="text-xs text-slate-500">
                Check off completed skills here or open the full roadmap for study
                resources
              </p>
            </div>
            <Link
              to="/roadmap"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800"
            >
              Open Full Roadmap
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {counts.allRoadmapItems.map((item) => {
              const checked = completedSet.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleChecklistSkill(item.id)}
                  className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                    checked
                      ? 'border-emerald-300 bg-emerald-50/50'
                      : 'border-slate-200 bg-white hover:border-indigo-300'
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      checked
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {checked && <CheckCircle2 className="h-3.5 w-3.5" />}
                  </div>
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-bold ${
                        checked ? 'text-emerald-900 line-through' : 'text-navy-900'
                      }`}
                    >
                      {item.skillName}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      {item.level} • {item.estimatedDuration}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
