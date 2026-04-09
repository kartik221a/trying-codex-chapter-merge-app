'use client';

import { AuthPanel } from '@/components/auth-panel';
import { FormattingPanel } from '@/components/formatting-panel';
import { ProcessingScreen } from '@/components/processing-screen';
import { ResultScreen } from '@/components/result-screen';
import { UploadScreen } from '@/components/upload-screen';
import { useAppStore } from '@/lib/store';

function Dashboard() {
  const setStep = useAppStore((s) => s.setStep);
  return (
    <div className="card space-y-3">
      <h1 className="text-2xl font-semibold">KDP Formatter AI</h1>
      <p className="text-white/70">Offline-first desktop formatter for messy AI chapter drafts.</p>
      <div className="flex gap-2">
        <button className="rounded-lg bg-accent px-4 py-2" onClick={() => setStep('upload')}>New Project</button>
        <button className="rounded-lg bg-white/10 px-4 py-2">Recent Projects</button>
      </div>
    </div>
  );
}

export default function HomePage() {
  const step = useAppStore((s) => s.step);

  return (
    <main className="mx-auto grid min-h-screen max-w-6xl gap-5 p-6 md:grid-cols-[2fr_1fr]">
      <section className="space-y-5">
        {step === 'dashboard' && <Dashboard />}
        {step === 'upload' && <UploadScreen />}
        {step === 'format' && <FormattingPanel />}
        {step === 'process' && <ProcessingScreen />}
        {step === 'result' && <ResultScreen />}
      </section>
      <aside>
        <AuthPanel />
      </aside>
    </main>
  );
}
