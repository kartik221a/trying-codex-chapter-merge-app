'use client';

import { useAppStore } from '@/lib/store';
import { useEffect, useState } from 'react';

const baseline = ['Merging chapters', 'Cleaning formatting', 'Detecting structure', 'Applying formatting', 'Finalizing'];

export function ProcessingScreen() {
  const files = useAppStore((s) => s.files);
  const settings = useAppStore((s) => s.settings);
  const setStep = useAppStore((s) => s.setStep);
  const setOutput = useAppStore((s) => s.setOutputPath);
  const [steps, setSteps] = useState<string[]>([]);

  useEffect(() => {
    if (!window.desktopApi) return;
    const unsubscribe = window.desktopApi.onProgress((step) => {
      setSteps((s) => (s.includes(step) ? s : [...s, step]));
    });

    window.desktopApi
      .processBook({ files: files.map((f) => ({ name: f.name, path: (f as File & { path?: string }).path })), settings })
      .then((r) => {
        setOutput(r.outputPath);
        setStep('result');
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : 'Unknown processing error';
        setSteps((s) => [...s, `Error: ${message}`]);
      });

    return unsubscribe;
  }, [files, setOutput, setStep, settings]);

  return (
    <div className="card space-y-2">
      {[...baseline, ...steps].map((step, idx) => (
        <div key={`${step}-${idx}`} className="rounded bg-white/5 p-2">
          {step}
        </div>
      ))}
    </div>
  );
}
