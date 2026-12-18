import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Cloud,
  Code2,
  Cpu,
  Database,
  FileSearch,
  GraduationCap,
  Layers,
  Loader2,
  RefreshCw,
  Sparkles,
  Target,
  Users,
  Wrench,
} from 'lucide-react';
import { computeSkillCounts, type TechnicalSkill } from '@shared/types';
import { AppLayout } from '@/components/AppLayout';
import { CircularProgressRing } from '@/components/Charts';
import { SkillTagInput } from '@/components/SkillTagInput';
import { useDecoder } from '@/context/DecoderContext';

function EmptyResultsState() {
  return (
    <AppLayout>
      <div className="card-surface mx-auto max-w-xl p-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <FileSearch className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-xl font-extrabold text-navy-900">
          No Job Analysis Yet
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Paste a job or internship description in the Job Analyzer to see plain-English
          explanations, technical & soft skills, and your skill gap analysis.
        </p>
        <Link
          to="/analyze"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-purple-glow px-6 py-3 text-sm font-bold text-white shadow-md"
        >
          Go to Job Analyzer
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </AppLayout>
  );
}

export function ResultsPage() {
  const { activeAnalysis, recalculateGapForActive } = useDecoder();
  const [editableSkills, setEditableSkills] = useState<string[]>([]);
  const [recalculating, setRecalculating] = useState(false);
  const [gapError, setGapError] = useState<string | null>(null);

  useEffect(() => {
    if (activeAnalysis) {
      setEditableSkills(activeAnalysis.existingSkills);
    }
  }, [activeAnalysis]);

  if (!activeAnalysis) {
    return <EmptyResultsState />;
  }

  const { analysis } = activeAnalysis;
  const counts = computeSkillCounts(analysis);

  const techCategories: {
    key: keyof typeof analysis.technicalSkills;
    title: string;
    icon: typeof Code2;
    accent: string;
    items: TechnicalSkill[];
  }[] = [
    {
      key: 'programmingLanguages',
      title: 'Programming Languages',
      icon: Code2,
      accent: 'text-indigo-600 bg-indigo-50',
      items: analysis.technicalSkills.programmingLanguages,
    },
    {
      key: 'frameworks',
      title: 'Frameworks & Libraries',
      icon: Layers,
      accent: 'text-purple-600 bg-purple-50',
      items: analysis.technicalSkills.frameworks,
    },
    {
      key: 'databases',
      title: 'Databases',
      icon: Database,
      accent: 'text-blue-600 bg-blue-50',
      items: analysis.technicalSkills.databases,
    },
    {
      key: 'developerTools',
      title: 'Developer Tools',
      icon: Wrench,
      accent: 'text-fuchsia-600 bg-fuchsia-50',
      items: analysis.technicalSkills.developerTools,
    },
    {
      key: 'cloudTechnologies',
      title: 'Cloud Technologies',
      icon: Cloud,
      accent: 'text-violet-600 bg-violet-50',
      items: analysis.technicalSkills.cloudTechnologies,
    },
    {
      key: 'otherTechnical',
      title: 'Other Technical Requirements',
      icon: Cpu,
      accent: 'text-slate-700 bg-slate-100',
      items: analysis.technicalSkills.otherTechnical,
    },
  ];

  const handleRecalculateGap = async () => {
    setGapError(null);
    setRecalculating(true);
    try {
      await recalculateGapForActive(editableSkills);
    } catch (err) {
      setGapError(
        err instanceof Error ? err.message : 'Could not update skill gap analysis.'
      );
    } finally {
      setRecalculating(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-8">
        {/* Header Banner */}
        <div className="rounded-3xl bg-brand-gradient p-7 text-white shadow-lg">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-indigo-100">
                <Sparkles className="h-3.5 w-3.5" />
                Decoded Job Breakdown
              </div>
              <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                {analysis.jobTitle}
              </h1>
              <p className="mt-1 text-sm text-indigo-100">
                {analysis.companyOrContext}
              </p>

              <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                <span className="rounded-full bg-white/15 px-3 py-1">
                  {counts.totalSkills} Total Skills
                </span>
                <span className="rounded-full bg-white/15 px-3 py-1">
                  {counts.technicalCount} Technical
                </span>
                <span className="rounded-full bg-white/15 px-3 py-1">
                  {counts.softCount} Soft Skills
                </span>
                <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-emerald-200">
                  {analysis.qualifications.experienceLevel}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/roadmap"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-navy-900 shadow-md transition hover:bg-indigo-50"
              >
                <BookOpen className="h-4 w-4 text-purple-600" />
                View Learning Roadmap
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Simple Job Role Explanation & Qualifications */}
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="card-surface p-6 lg:col-span-7">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-navy-900">
                  Simple Job Role Explanation
                </h2>
                <p className="text-xs text-slate-500">
                  Plain-English translation of what this job really means
                </p>
              </div>
            </div>

            <p className="mt-4 rounded-2xl bg-indigo-50/60 p-4 text-sm leading-relaxed text-navy-900">
              {analysis.simpleExplanation.summary}
            </p>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  What You Actually Do Day-to-Day
                </h3>
                <ul className="mt-2.5 space-y-2">
                  {analysis.simpleExplanation.whatYouActuallyDo.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-slate-700"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Key Responsibilities
                </h3>
                <ul className="mt-2.5 space-y-2">
                  {analysis.simpleExplanation.responsibilities.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-slate-700"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="card-surface p-6 lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-navy-900">
                  Qualifications & Experience
                </h2>
                <p className="text-xs text-slate-500">
                  Eligibility criteria extracted from the posting
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-[11px] font-semibold uppercase text-slate-500">
                  Experience Level
                </div>
                <div className="mt-1 text-sm font-bold text-navy-900">
                  {analysis.qualifications.experienceLevel}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <div className="text-[11px] font-semibold uppercase text-slate-500">
                  Education
                </div>
                <div className="mt-1 text-sm font-bold text-navy-900">
                  {analysis.qualifications.education}
                </div>
              </div>
            </div>

            {analysis.qualifications.requiredQualifications.length > 0 && (
              <div className="mt-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Required Qualifications
                </h3>
                <ul className="mt-2 space-y-1.5">
                  {analysis.qualifications.requiredQualifications.map((q, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs leading-relaxed text-slate-700"
                    >
                      <Award className="mt-0.5 h-3.5 w-3.5 shrink-0 text-purple-600" />
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.qualifications.preferredQualifications.length > 0 && (
              <div className="mt-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Preferred (Bonus)
                </h3>
                <ul className="mt-2 space-y-1.5">
                  {analysis.qualifications.preferredQualifications.map((q, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs leading-relaxed text-slate-600"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* Technical Skills Identification (6 Categories) */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-extrabold text-navy-900">
              Technical Skills Identified ({counts.technicalCount})
            </h2>
            <p className="text-sm text-slate-500">
              Grouped across programming languages, frameworks, databases, developer
              tools, cloud, and core CS concepts.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {techCategories.map(({ key, title, icon: Icon, accent, items }) => (
              <div key={key} className="card-surface flex flex-col p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${accent}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="text-sm font-bold text-navy-900">{title}</h3>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                    {items.length}
                  </span>
                </div>

                {items.length === 0 ? (
                  <p className="mt-4 text-xs italic text-slate-400">
                    No specific skills mentioned in this category.
                  </p>
                ) : (
                  <div className="mt-4 space-y-2.5">
                    {items.map((skill) => (
                      <div
                        key={skill.name}
                        className="rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-navy-900">
                            {skill.name}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              skill.priority === 'Required'
                                ? 'bg-indigo-100 text-indigo-700'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {skill.priority}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {skill.context}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Soft Skills Identification */}
        <section className="card-surface p-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-navy-900">
                Soft Skills Identified ({counts.softCount})
              </h2>
              <p className="text-xs text-slate-500">
                Workplace and collaboration habits employers look for in this role
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {analysis.softSkills.map((soft) => (
              <div
                key={soft.name}
                className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4"
              >
                <div className="text-sm font-bold text-navy-900">{soft.name}</div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {soft.importance}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Personalized Skill Gap Analysis */}
        <section className="card-surface p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <Target className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-navy-900">
                  Skill Gap Analysis
                </h2>
                <p className="text-xs text-slate-500">
                  Compare your existing skills against this job&apos;s requirements
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRecalculateGap}
              disabled={recalculating}
              className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-navy-800 disabled:opacity-60"
            >
              {recalculating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              Recalculate Gap with Gemini
            </button>
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
              Update Your Existing Skills
            </label>
            <SkillTagInput skills={editableSkills} onChange={setEditableSkills} />
            {gapError && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{gapError}</span>
              </div>
            )}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="flex flex-col items-center justify-center rounded-2xl bg-slate-50 p-5 lg:col-span-4">
              <CircularProgressRing
                percentage={analysis.skillGapAnalysis.readinessScore}
                size={136}
                sublabel="Role Match"
              />
              <p className="mt-4 text-center text-xs leading-relaxed text-slate-600">
                {analysis.skillGapAnalysis.readinessSummary}
              </p>
            </div>

            <div className="space-y-5 lg:col-span-8">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Matched Skills ({analysis.skillGapAnalysis.matchedSkills.length})
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {analysis.skillGapAnalysis.matchedSkills.length === 0 ? (
                      <span className="text-xs text-slate-500">
                        No matched skills added yet.
                      </span>
                    ) : (
                      analysis.skillGapAnalysis.matchedSkills.map((s) => (
                        <span
                          key={s}
                          className="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800"
                        >
                          ✓ {s}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-rose-700">
                    Missing Skills ({analysis.skillGapAnalysis.missingSkills.length})
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {analysis.skillGapAnalysis.missingSkills.length === 0 ? (
                      <span className="text-xs text-emerald-700">
                        Great job! No major missing technical skills.
                      </span>
                    ) : (
                      analysis.skillGapAnalysis.missingSkills.map((s) => (
                        <span
                          key={s}
                          className="rounded-lg bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-800"
                        >
                          {s}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Suggested Skills to Learn First
                </h3>
                <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                  {analysis.skillGapAnalysis.learnFirst.map((item) => (
                    <div
                      key={`${item.priorityOrder}-${item.skillName}`}
                      className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-navy-900">
                          #{item.priorityOrder} {item.skillName}
                        </span>
                        <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200">
                          {item.estimatedDuration}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        {item.reason}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
