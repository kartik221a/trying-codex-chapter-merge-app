'use client';

import { create } from 'zustand';
import type { FormattingSettings, Project } from './types';

const defaults: FormattingSettings = {
  bodyFont: 'Garamond',
  bodySize: 12,
  headingSize: 18,
  subheadingBold: true,
  subheadingAlign: 'left',
  pageSize: '6x9',
  marginTop: 0.75,
  marginBottom: 0.75,
  marginInside: 1,
  marginOutside: 0.3,
  pageBreakPerChapter: true,
  separatorMode: 'stars',
  oddEvenHeaders: true,
};

type AppState = {
  step: 'dashboard' | 'upload' | 'format' | 'process' | 'result';
  files: File[];
  settings: FormattingSettings;
  projects: Project[];
  outputPath?: string;
  setStep: (step: AppState['step']) => void;
  setFiles: (files: File[]) => void;
  reorderFiles: (from: number, to: number) => void;
  patchSettings: (patch: Partial<FormattingSettings>) => void;
  setOutputPath: (path: string) => void;
};

export const useAppStore = create<AppState>((set) => ({
  step: 'dashboard',
  files: [],
  settings: defaults,
  projects: [],
  outputPath: undefined,
  setStep: (step) => set({ step }),
  setFiles: (files) => set({ files }),
  reorderFiles: (from, to) =>
    set((s) => {
      const next = [...s.files];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return { files: next };
    }),
  patchSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
  setOutputPath: (outputPath) => set({ outputPath }),
}));
