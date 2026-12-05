import React, { useState } from 'react';

interface BlockedScreenProps {
  reason: string | null;
  blockCode: string | null;
  workstationId: string;
  appVersion: string;
  onRetry: () => Promise<unknown>;
}

export const BlockedScreen: React.FC<BlockedScreenProps> = ({
  reason,
  blockCode,
  workstationId,
  appVersion,
  onRetry,
}) => {
  const [checking, setChecking] = useState(false);

  const handleRetry = async () => {
    setChecking(true);
    try {
      await onRetry();
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-terminal-bg text-terminal-text flex items-center justify-center p-6 font-mono">
      <div className="w-full max-w-lg bg-terminal-panel border border-terminal-border p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-terminal-border pb-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-warning-amber inline-block" />
            <span className="text-xs font-bold tracking-wider uppercase text-warning-amber">
              RUNTIME INITIALIZATION ERROR
            </span>
          </div>
          <span className="text-[11px] text-terminal-muted">v{appVersion}</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-base font-bold text-terminal-text">
            Unable to initialize workspace session.
          </h1>
          <p className="text-xs text-terminal-muted leading-relaxed">
            {reason || 'The application encountered a startup configuration error and could not load the workspace. Try reinitializing or share the reference ID below with support.'}
          </p>
        </div>

        <div className="bg-terminal-bg border border-terminal-border p-3 space-y-1.5 text-[11px]">
          <div className="flex justify-between gap-4">
            <span className="text-terminal-muted">INSTANCE ID</span>
            <span className="text-terminal-text font-bold select-all">{workstationId}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-terminal-muted">ERROR CODE</span>
            <span className="text-warning-amber font-bold">{blockCode || 'ERR_WORKSPACE_INIT'}</span>
          </div>
        </div>

        <button
          onClick={handleRetry}
          disabled={checking}
          className="w-full py-2 bg-terminal-border/40 hover:bg-terminal-border text-terminal-text border border-terminal-border text-xs uppercase tracking-wider font-bold cursor-pointer disabled:opacity-50"
        >
          {checking ? 'Reinitializing...' : 'Retry Initialization'}
        </button>
      </div>
    </div>
  );
};
