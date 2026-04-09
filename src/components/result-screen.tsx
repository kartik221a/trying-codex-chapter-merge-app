'use client';

import { useAppStore } from '@/lib/store';

export function ResultScreen() {
  const output = useAppStore((s) => s.outputPath);
  const setStep = useAppStore((s) => s.setStep);

  return (
    <div className="card space-y-3">
      <h2 className="text-xl font-semibold">Book generated successfully</h2>
      <p className="text-white/70">Output file: {output}</p>
      <div className="flex gap-2">
        <button className="rounded-lg bg-accent px-3 py-2" onClick={() => output && window.desktopApi?.openOutput(output)}>Open file</button>
        <button className="rounded-lg bg-white/10 px-3 py-2" onClick={() => setStep('dashboard')}>Back to dashboard</button>
      </div>
    </div>
  );
}
