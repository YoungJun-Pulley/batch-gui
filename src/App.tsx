import { useState, useEffect, useRef } from 'react';
import type { JobsConfig, JobDefinition } from './types/electron';
import './App.css';

type ExecutionStatus = 'idle' | 'running' | 'success' | 'error';

function App() {
  const [config, setConfig] = useState<JobsConfig | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<string>('');
  const [selectedJobName, setSelectedJobName] = useState<string>('');
  const [selectedJob, setSelectedJob] = useState<JobDefinition | null>(null);
  const [parameters, setParameters] = useState<Record<string, unknown>>({});
  const [status, setStatus] = useState<ExecutionStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [logs, setLogs] = useState<string>('');
  const [showLogModal, setShowLogModal] = useState<boolean>(false);
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.electronAPI.loadJobs().then((loadedConfig) => {
      setConfig(loadedConfig);
      if (loadedConfig.profiles.length > 0) {
        setSelectedProfile(loadedConfig.profiles[0]);
      }
    });
  }, []);

  useEffect(() => {
    if (config && selectedJobName) {
      const job = config.jobs.find((j) => j.name === selectedJobName);
      setSelectedJob(job || null);

      const defaultParams: Record<string, unknown> = {};
      job?.parameters.forEach((param) => {
        if (param.defaultValue !== undefined) {
          defaultParams[param.name] = param.defaultValue;
        }
      });
      setParameters(defaultParams);
    } else {
      setSelectedJob(null);
      setParameters({});
    }
  }, [selectedJobName, config]);

  const handleParameterChange = (paramName: string, value: unknown) => {
    setParameters((prev) => ({
      ...prev,
      [paramName]: value,
    }));
  };

  useEffect(() => {
    window.electronAPI.onLogData((data: string) => {
      setLogs((prev) => prev + data);
      setTimeout(() => {
        logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    });

    return () => {
      window.electronAPI.removeLogListener();
    };
  }, []);

  const handleExecute = async () => {
    if (!selectedJob) return;

    setStatus('running');
    setErrorMessage('');
    setLogs('');

    try {
      const result = await window.electronAPI.executeJob({
        profile: selectedProfile,
        jobName: selectedJob.name,
        params: parameters,
      });

      if (result.success) {
        setStatus('success');
      } else {
        setStatus('error');
        setErrorMessage('작업이 실패했습니다.');
      }
    } catch (error) {
      setStatus('error');
      setErrorMessage(error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.');
    }
  };

  const renderParameterInput = (param: JobDefinition['parameters'][0]) => {
    const value = parameters[param.name];

    switch (param.type) {
      case 'boolean':
        return (
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => handleParameterChange(param.name, e.target.checked)}
          />
        );
      case 'number':
        return (
          <input
            type="number"
            value={value as number || ''}
            onChange={(e) => handleParameterChange(param.name, Number(e.target.value))}
            required={param.required}
          />
        );
      case 'string':
      default:
        return (
          <input
            type="text"
            value={value as string || ''}
            onChange={(e) => handleParameterChange(param.name, e.target.value)}
            required={param.required}
            placeholder={param.description}
          />
        );
    }
  };

  if (!config) {
    return <div className="loading">설정을 불러오는 중...</div>;
  }

  return (
    <div className="app">
      <header>
        <h1>🚀 Batch Job Launcher</h1>
      </header>

      <main>
        <section className="form-section">
          <div className="form-group">
            <label>Profile</label>
            <select
              value={selectedProfile}
              onChange={(e) => setSelectedProfile(e.target.value)}
            >
              {config.profiles.map((profile) => (
                <option key={profile} value={profile}>
                  {profile}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Job</label>
            <select
              value={selectedJobName}
              onChange={(e) => setSelectedJobName(e.target.value)}
            >
              <option value="">작업을 선택하세요</option>
              {config.jobs.map((job) => (
                <option key={job.name} value={job.name}>
                  {job.displayName}
                </option>
              ))}
            </select>
          </div>

          {selectedJob && (
            <>
              {selectedJob.description && (
                <div className="job-description">{selectedJob.description}</div>
              )}

              {selectedJob.parameters.map((param) => (
                <div key={param.name} className="form-group">
                  <label>
                    {param.label}
                    {param.required && <span className="required">*</span>}
                  </label>
                  {renderParameterInput(param)}
                  {param.description && (
                    <small className="param-description">{param.description}</small>
                  )}
                </div>
              ))}

              <button
                className="execute-button"
                onClick={handleExecute}
                disabled={status === 'running'}
              >
                {status === 'running' ? '실행 중...' : '실행'}
              </button>
            </>
          )}
        </section>

        {status !== 'idle' && (
          <section className="status-section">
            {status === 'running' && (
              <div className="status running">
                <div className="spinner"></div>
                <p>작업을 실행하는 중입니다...</p>
                <button className="log-button" onClick={() => setShowLogModal(true)}>
                  로그 보기
                </button>
              </div>
            )}
            {status === 'success' && (
              <div className="status success">
                <span className="icon">✅</span>
                <p>작업이 성공적으로 완료되었습니다!</p>
                <button className="log-button" onClick={() => setShowLogModal(true)}>
                  로그 보기
                </button>
              </div>
            )}
            {status === 'error' && (
              <div className="status error">
                <span className="icon">❌</span>
                <p>작업 실행 중 오류가 발생했습니다</p>
                {errorMessage && <pre className="error-message">{errorMessage}</pre>}
                <button className="log-button" onClick={() => setShowLogModal(true)}>
                  로그 보기
                </button>
              </div>
            )}
          </section>
        )}

        {showLogModal && (
          <div className="modal-overlay" onClick={() => setShowLogModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>실행 로그</h2>
                <button className="modal-close" onClick={() => setShowLogModal(false)}>
                  ✕
                </button>
              </div>
              <div className="log-container">
                <pre className="log-content">{logs || '로그가 없습니다.'}</pre>
                <div ref={logEndRef} />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
