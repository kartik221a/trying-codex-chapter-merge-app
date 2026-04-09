export {};

declare global {
  interface Window {
    desktopApi?: {
      processBook: (payload: unknown) => Promise<{ outputPath: string }>;
      onProgress: (cb: (step: string) => void) => () => void;
      getPrefs: () => Promise<Record<string, unknown>>;
      setPrefs: (patch: Record<string, unknown>) => Promise<Record<string, unknown>>;
      openOutput: (path: string) => Promise<void>;
    };
  }
}
