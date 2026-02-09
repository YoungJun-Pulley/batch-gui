import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  loadJobs: () => ipcRenderer.invoke('load-jobs'),
  executeJob: (args: { profile: string; jobName: string; params: Record<string, unknown> }) =>
    ipcRenderer.invoke('execute-job', args),
  onLogData: (callback: (data: string) => void) => {
    ipcRenderer.on('log-data', (_event, data: string) => callback(data));
  },
  removeLogListener: () => {
    ipcRenderer.removeAllListeners('log-data');
  },
});
