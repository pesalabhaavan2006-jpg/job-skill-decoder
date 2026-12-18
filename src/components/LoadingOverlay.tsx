import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Sparkles } from 'lucide-react';

const STEPS = [
  'Reading job description & role context...',
  'Translating jargon into plain English...',
  'Extracting technical & soft skills...',
  'Building Beginner-to-Advanced roadmap...',
  'Calculating your personalized skill gap...',
];

export function LoadingOverlay({ isVisible }: { isVisible: boolean }) {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (!isVisible) {
      setStepIndex(0);
      return;
    }

    const timer = window.setInterval(() => {
      setStepIndex((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 1400);

    return () => window.clearInterval(timer);
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-indigo-400/20 bg-navy-900 p-7 text-white shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-glow shadow-lg shadow-purple-600/30">
            <Sparkles className="h-6 w-6 animate-pulse text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold">Gemini AI is Decoding...</h3>
            <p className="text-xs text-indigo-200">
              Generating your personalized career blueprint
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          {STEPS.map((label, idx) => {
            const done = idx < stepIndex;
            const active = idx === stepIndex;
            return (
              <div
                key={label}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all ${
                  active
                    ? 'bg-white/10 text-white'
                    : done
                      ? 'text-emerald-300'
                      : 'text-slate-400'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                ) : active ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-purple-300" />
                ) : (
                  <div className="h-4 w-4 shrink-0 rounded-full border border-slate-600" />
                )}
                <span>{label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
