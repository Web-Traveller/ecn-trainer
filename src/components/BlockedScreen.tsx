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
      <div className="w-full max-w-lg bg-terminal-panel border border-error-red/50 p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-terminal-border pb-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-error-red inline-block" />
            <span className="text-xs font-bold tracking-wider uppercase text-error-red">
              ACCESS RESTRICTED
            </span>
          </div>
          <span className="text-[11px] text-terminal-muted">v{appVersion}</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-base font-bold text-terminal-text">
            ECN Trainer is currently unavailable on this workstation.
          </h1>
          <p className="text-xs text-terminal-muted leading-relaxed">
            {reason || 'Please contact your administrator to restore access for this device.'}
          </p>
        </div>

        <div className="bg-terminal-bg border border-terminal-border p-3 space-y-1.5 text-[11px]">
          <div className="flex justify-between gap-4">
            <span className="text-terminal-muted">WORKSTATION ID</span>
            <span className="text-terminal-text font-bold select-all">{workstationId}</span>
          </div>
          {blockCode && (
            <div className="flex justify-between gap-4">
              <span className="text-terminal-muted">STATUS CODE</span>
              <span className="text-error-red font-bold">{blockCode}</span>
            </div>
          )}
        </div>

        <button
          onClick={handleRetry}
          disabled={checking}
          className="w-full py-2 bg-terminal-border/40 hover:bg-terminal-border text-terminal-text border border-terminal-border text-xs uppercase tracking-wider font-bold cursor-pointer disabled:opacity-50"
        >
          {checking ? 'Checking Access...' : 'Retry Connection'}
        </button>
      </div>
    </div>
  );
};
