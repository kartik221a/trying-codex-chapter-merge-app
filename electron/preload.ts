import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron';

contextBridge.exposeInMainWorld('desktopApi', {
  processBook: (payload: unknown) => ipcRenderer.invoke('process:book', payload),
  onProgress: (cb: (step: string) => void) => {
    const handler = (_event: IpcRendererEvent, step: string) => cb(step);
    ipcRenderer.on('progress', handler);
    return () => ipcRenderer.removeListener('progress', handler);
  },
  getPrefs: () => ipcRenderer.invoke('prefs:get'),
  setPrefs: (patch: Record<string, unknown>) => ipcRenderer.invoke('prefs:set', patch),
  openOutput: (targetPath: string) => ipcRenderer.invoke('output:open', targetPath),
});
