export interface JobParameter {
  name: string;
  type: 'string' | 'number' | 'boolean';
  required: boolean;
  label: string;
  description?: string;
  defaultValue?: string | number | boolean;
}

export interface JobDefinition {
  name: string;
  displayName: string;
  description?: string;
  parameters: JobParameter[];
}

export interface JobsConfig {
  profiles: string[];
  jobs: JobDefinition[];
}

export interface ExecuteJobResult {
  success: boolean;
  stdout: string;
  stderr: string;
}

declare global {
  interface Window {
    electronAPI: {
      loadJobs: () => Promise<JobsConfig>;
      executeJob: (args: {
        profile: string;
        jobName: string;
        params: Record<string, unknown>;
      }) => Promise<ExecuteJobResult>;
      onLogData: (callback: (data: string) => void) => void;
      removeLogListener: () => void;
    };
  }
}
