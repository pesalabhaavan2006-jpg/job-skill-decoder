import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Eraser,
  FileText,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { AppLayout } from '@/components/AppLayout';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import { SkillTagInput } from '@/components/SkillTagInput';
import { useDecoder } from '@/context/DecoderContext';
import { SAMPLE_JOBS } from '@/data/sampleJobs';

export function AnalyzerPage() {
  const { existingSkills, analyzeJob, isAnalyzing, apiHealth } = useDecoder();
  const [jobDescription, setJobDescription] = useState('');
  const [skills, setSkills] = useState<string[]>(existingSkills);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (existingSkills.length > 0 && skills.length === 0) {
      setSkills(existingSkills);
    }
  }, [existingSkills, skills.length]);

  const handleLoadSample = (sampleId: string) => {
    const sample = SAMPLE_JOBS.find((s) => s.id === sampleId);
    if (!sample) return;
    setJobDescription(sample.description);
    if (skills.length === 0) {
      setSkills(sample.suggestedSkills);
    }
    setError(null);
  };

  const handleClear = () => {
    setJobDescription('');
    setError(null);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = jobDescription.trim();
    if (!trimmed) {
      setError('Please paste a job or internship description before analyzing.');
      return;
    }
    if (trimmed.length < 40) {
      setError(
        'Please provide a more complete job description (at least 40 characters) so Gemini AI can extract accurate skills.'
      );
      return;
    }

    try {
      await analyzeJob(trimmed, skills);
      navigate('/results');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to analyze this job description right now.'
      );
    }
  };

  return (
    <AppLayout>
      <LoadingOverlay isVisible={isAnalyzing} />

      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 rounded-3xl bg-brand-gradient p-7 text-white shadow-lg sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-indigo-100">
              <Sparkles className="h-3.5 w-3.5" />
              Google Gemini Powered Analyzer
            </div>
            <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
              Job Description Analyzer
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-indigo-100">
              Paste any job or internship posting below. We&apos;ll translate it into
              plain English, identify every technical & soft skill, and build your
              learning roadmap.
            </p>
          </div>
        </div>

        {apiHealth && !apiHealth.geminiConfigured && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <div className="font-bold">Gemini API Key Required on Backend</div>
              <p className="mt-0.5 text-xs text-amber-800">
                To run live dynamic AI decoding, copy <code>.env.example</code> to{' '}
                <code>.env</code> and set <code>GEMINI_API_KEY</code> on the server,
                then restart the backend.
              </p>
            </div>
          </div>
        )}

        {/* Quick Sample Selector */}
        <div className="card-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-navy-900">
                Quick-Load Sample Job Descriptions
              </h2>
              <p className="text-xs text-slate-500">
                Click any sample below to populate the analyzer for instant testing.
              </p>
            </div>
          </div>

          <div className="mt-3.5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SAMPLE_JOBS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleLoadSample(sample.id)}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-left transition hover:border-indigo-400 hover:bg-indigo-50/40"
              >
                <div>
                  <span className="inline-block rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                    {sample.badge}
                  </span>
                  <div className="mt-2 text-sm font-bold text-navy-900 group-hover:text-indigo-700">
                    {sample.title}
                  </div>
                </div>
                <div className="mt-2 text-[11px] font-medium text-slate-500">
                  {sample.roleType}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Main Analyzer Form */}
        <form onSubmit={handleAnalyze} className="card-surface space-y-6 p-6">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="jd-input"
                className="flex items-center gap-2 text-sm font-bold text-navy-900"
              >
                <FileText className="h-4 w-4 text-indigo-600" />
                Paste Job or Internship Description
              </label>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400">
                  {jobDescription.trim().length} characters
                </span>
                {jobDescription && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-rose-600"
                  >
                    <Eraser className="h-3.5 w-3.5" />
                    Clear
                  </button>
                )}
              </div>
            </div>

            <textarea
              id="jd-input"
              rows={11}
              value={jobDescription}
              onChange={(e) => {
                setJobDescription(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Paste the full job description here (role summary, responsibilities, required skills, qualifications)..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-800 placeholder-slate-400 transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
          </div>

          <div className="border-t border-slate-100 pt-5">
            <label className="mb-1 block text-sm font-bold text-navy-900">
              Your Existing Skills (Optional — Used for Skill Gap Analysis)
            </label>
            <p className="mb-3 text-xs text-slate-500">
              Enter skills you already know so Gemini can highlight matched skills,
              missing skills, and what you should learn first.
            </p>
            <SkillTagInput skills={skills} onChange={setSkills} />
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-500">
              Your API key stays protected on the backend server. Results are saved
              automatically to your workspace.
            </p>
            <button
              type="submit"
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 rounded-xl bg-purple-glow px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-purple-600/25 transition hover:opacity-95 disabled:opacity-60"
            >
              <Wand2 className="h-4 w-4" />
              {isAnalyzing ? 'Analyzing with Gemini...' : 'Analyze Job Description'}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
