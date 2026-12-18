import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Compass,
  FileSearch,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const FEATURES = [
  {
    icon: Compass,
    title: 'Plain-English Job Decoder',
    desc: 'Translates corporate jargon into simple English so you know what the role actually does day-to-day.',
  },
  {
    icon: Layers,
    title: '6-Bucket Technical Breakdown',
    desc: 'Automatically groups Languages, Frameworks, Databases, Dev Tools, Cloud, and Other Tech.',
  },
  {
    icon: Users,
    title: 'Soft Skills & Qualifications',
    desc: 'Highlights communication, teamwork, problem-solving, and exact degree or fresher criteria.',
  },
  {
    icon: BookOpen,
    title: 'Beginner-to-Advanced Roadmap',
    desc: 'Step-by-step learning path with what to learn, why it matters, time estimates, and free resources.',
  },
  {
    icon: Target,
    title: 'Personalized Skill Gap Analysis',
    desc: 'Compare your current skills with the job posting to see matched skills and what to learn first.',
  },
  {
    icon: BarChart3,
    title: 'Checklist & Firebase Dashboard',
    desc: 'Check off completed skills, track live percentage progress, and sync across sessions with Firebase.',
  },
];

export function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-glow shadow-md shadow-purple-600/25">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="text-base font-extrabold tracking-tight text-navy-900">
                Job Skill Decoder
              </span>
              <span className="ml-2 hidden rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 sm:inline-block">
                Powered by Google Gemini
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" className="hover:text-navy-900">
              Features
            </a>
            <a href="#workflow" className="hover:text-navy-900">
              How It Works
            </a>
            <Link to="/analyze" className="hover:text-navy-900">
              Job Analyzer
            </Link>
            <Link to="/dashboard" className="hover:text-navy-900">
              Dashboard
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to="/dashboard"
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-navy-900 transition hover:bg-slate-50"
              >
                Open Dashboard
              </Link>
            ) : (
              <Link
                to="/auth"
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-navy-900 transition hover:bg-slate-50"
              >
                Sign In
              </Link>
            )}
            <Link
              to="/analyze"
              className="inline-flex items-center gap-1.5 rounded-xl bg-purple-glow px-4 py-2 text-sm font-semibold text-white shadow-md shadow-purple-600/25 transition hover:opacity-95"
            >
              Decode a Job
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div
          className="pointer-events-none absolute -top-24 left-1/2 h-96 w-[48rem] -translate-x-1/2 rounded-full opacity-30 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(139,92,246,0.9) 0%, rgba(59,130,246,0.4) 60%, transparent 100%)',
          }}
        />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-1.5 text-xs font-semibold text-indigo-200">
              <Sparkles className="h-3.5 w-3.5 text-purple-300" />
              Built for Students & Freshers • Gemini AI + Firebase
            </div>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Stop Guessing What{' '}
              <span className="bg-gradient-to-r from-indigo-300 via-purple-300 to-fuchsia-300 bg-clip-text text-transparent">
                Job Descriptions
              </span>{' '}
              Actually Ask For.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Paste any internship or entry-level job posting. Job Skill Decoder uses{' '}
              <strong className="text-white">Google Gemini AI</strong> to explain the
              role in plain English, categorize technical & soft skills, spot your skill
              gaps, and generate a beginner-to-advanced learning roadmap.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/analyze"
                className="inline-flex items-center gap-2 rounded-xl bg-purple-glow px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-purple-600/30 transition hover:scale-[1.01] hover:opacity-95"
              >
                <FileSearch className="h-4 w-4" />
                Analyze a Job Description
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10"
              >
                Create Free Student Account
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-medium text-slate-300">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                100% Dynamic AI Analysis
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Free Learning Resources
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-purple-300" />
                Firebase Progress Sync
              </span>
            </div>
          </div>

          {/* Interactive Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-white/10 bg-navy-900/90 p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-purple-300">
                    Sample Decoded Output
                  </div>
                  <div className="mt-0.5 text-lg font-bold text-white">
                    Software Developer Intern
                  </div>
                </div>
                <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
                  72% Match
                </span>
              </div>

              <div className="mt-4 space-y-4 text-sm">
                <div className="rounded-2xl bg-white/5 p-3.5">
                  <div className="text-xs font-semibold text-indigo-300">
                    Plain-English Role Summary
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    You&apos;ll help build web pages with React, connect them to Node.js
                    APIs, and store data in databases while learning from senior engineers.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-indigo-500/15 p-3">
                    <div className="text-[11px] font-medium text-indigo-200">
                      Technical Skills
                    </div>
                    <div className="mt-1 text-xl font-extrabold text-white">11</div>
                  </div>
                  <div className="rounded-xl bg-purple-500/15 p-3">
                    <div className="text-[11px] font-medium text-purple-200">
                      Roadmap Steps
                    </div>
                    <div className="mt-1 text-xl font-extrabold text-white">8</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300">Learning Checklist Progress</span>
                    <span className="font-bold text-purple-300">63%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="h-full w-[63%] rounded-full bg-purple-glow" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-indigo-700">
            Everything Students Need
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
            From Confusing Posting to Job-Ready Plan
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Every feature is designed to remove overwhelm for students and fresh
            graduates applying to tech internships and entry-level roles.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-navy-800 to-purple-700 text-white shadow-sm">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-navy-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Workflow Section */}
      <section id="workflow" className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
              How Job Skill Decoder Works
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Three simple steps from pasting an internship listing to tracking your
              weekly skill mastery.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Paste Job Description & Your Skills',
                text: 'Paste any job or internship posting (or load our Software Developer Intern sample) and tag the skills you already know.',
              },
              {
                step: '02',
                title: 'Gemini AI Decodes Everything',
                text: 'Google Gemini explains the role in simple English, extracts technical & soft skills, and spots what you are missing.',
              },
              {
                step: '03',
                title: 'Follow Roadmap & Track Progress',
                text: 'Learn step-by-step from Beginner to Advanced with free courses, check off completed skills, and watch your dashboard climb.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="relative rounded-2xl border border-slate-200 bg-white p-7 shadow-sm"
              >
                <div className="text-3xl font-extrabold text-brand-gradient">
                  {item.step}
                </div>
                <h3 className="mt-3 text-lg font-bold text-navy-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.text}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex justify-center">
            <Link
              to="/analyze"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-gradient px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-900/20 transition hover:opacity-95"
            >
              Try the Job Analyzer Now
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <div className="font-semibold text-navy-900">
            Job Skill Decoder • HACK DAY 2026
          </div>
          <div>
            Built with React, Tailwind CSS, Node.js, Google Gemini API & Firebase
          </div>
        </div>
      </footer>
    </div>
  );
}
