'use client';

import { useAppStore } from '@/lib/store';

export function FormattingPanel() {
  const settings = useAppStore((s) => s.settings);
  const patch = useAppStore((s) => s.patchSettings);
  const setStep = useAppStore((s) => s.setStep);

  return (
    <div className="card grid gap-4 md:grid-cols-2">
      <label>Body font<input className="mt-1 w-full rounded bg-black/20 p-2" value={settings.bodyFont} onChange={(e) => patch({ bodyFont: e.target.value })} /></label>
      <label>Body size<input className="mt-1 w-full rounded bg-black/20 p-2" type="number" value={settings.bodySize} onChange={(e) => patch({ bodySize: Number(e.target.value) })} /></label>
      <label>Heading size<input className="mt-1 w-full rounded bg-black/20 p-2" type="number" value={settings.headingSize} onChange={(e) => patch({ headingSize: Number(e.target.value) })} /></label>
      <label>Separator
        <select className="mt-1 w-full rounded bg-black/20 p-2" value={settings.separatorMode} onChange={(e) => patch({ separatorMode: e.target.value as 'stars' | 'image' | 'none' })}>
          <option value="stars">***</option>
          <option value="image">Custom image</option>
          <option value="none">None</option>
        </select>
      </label>
      <label className="col-span-2 flex items-center gap-2"><input type="checkbox" checked={settings.pageBreakPerChapter} onChange={(e) => patch({ pageBreakPerChapter: e.target.checked })} /> Page break after each chapter</label>
      <label className="col-span-2 flex items-center gap-2"><input type="checkbox" checked={settings.oddEvenHeaders} onChange={(e) => patch({ oddEvenHeaders: e.target.checked })} /> Different odd/even headers</label>
      <button className="rounded-lg bg-accent px-4 py-2" onClick={() => setStep('process')}>Start Processing</button>
    </div>
  );
}
