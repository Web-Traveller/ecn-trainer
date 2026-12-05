import React from 'react';
import { useHub, useUpdater } from '@tauri-plugin/hub/react';
import { useTrainerStore } from '../store/trainerStore';
import { ECNGroupManager } from './ECNGroupManager';

export const Settings: React.FC = () => {
  const { workstation_id, app_version } = useHub();
  const {
    status: updaterStatus,
    isChecking,
    isDownloading,
    downloadProgress,
    availableVersion,
    statusMessage,
    checkForUpdates,
    installUpdate,
  } = useUpdater();
  const {
    clearHistory
  } = useTrainerStore();

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 animate-fadeIn font-mono">
      {/* Title */}
      <div className="bg-terminal-panel border border-terminal-border p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-base font-bold tracking-wider text-terminal-text uppercase">
            [SETTINGS_MANAGER] - TERMINAL CONFIGURATION
          </h2>
          <p className="text-xs text-terminal-muted mt-0.5">
            Configure custom ECN groups, hotkey routes, updates, and local data.
          </p>
        </div>
        <div className="flex flex-col text-left md:text-right font-mono text-[10px] text-terminal-muted border-t md:border-t-0 md:border-l border-terminal-border pt-2 md:pt-0 md:pl-4 self-stretch md:self-auto justify-center">
          <div>APP VERSION: <span className="text-terminal-text font-bold">{app_version}</span></div>
          <div className="mt-1">WORKSTATION ID: <span className="text-terminal-text font-mono font-bold select-all bg-terminal-bg/50 px-1 border border-terminal-border/45 break-all">{workstation_id || 'Not Initialized'}</span></div>
        </div>
      </div>

      {/* CUSTOM ECN & HOTKEY MANAGER */}
      <div className="bg-terminal-panel border border-terminal-border p-5">
        <ECNGroupManager />
      </div>

      {/* SOFTWARE UPDATES */}
      <div className="bg-terminal-panel border border-terminal-border p-5 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="min-w-0">
          <span className="text-xs text-terminal-text block font-bold uppercase">SOFTWARE UPDATES</span>
          <span className="text-[10px] text-terminal-muted">
            {statusMessage ||
              (isDownloading
                ? `Downloading v${availableVersion ?? ''} (${downloadProgress}%)...`
                : availableVersion
                  ? `Update v${availableVersion} available`
                  : `Current version v${app_version}`)}
          </span>
        </div>
        {updaterStatus === 'ready_to_install' || updaterStatus === 'available' ? (
          <button
            onClick={() => void installUpdate()}
            disabled={isDownloading}
            className="px-4 py-2 bg-success-green/20 border border-success-green/50 hover:bg-success-green/30 text-success-green text-xs uppercase cursor-pointer font-bold transition-colors whitespace-nowrap disabled:opacity-50"
          >
            {isDownloading ? `Downloading ${downloadProgress}%` : 'Install & Restart'}
          </button>
        ) : (
          <button
            onClick={() => void checkForUpdates(true)}
            disabled={isChecking || isDownloading}
            className="px-4 py-2 bg-terminal-border/40 border border-terminal-border hover:bg-terminal-border text-terminal-text text-xs uppercase cursor-pointer font-bold transition-colors whitespace-nowrap disabled:opacity-50"
          >
            {isChecking ? 'Checking...' : 'Check for Updates'}
          </button>
        )}
      </div>

      {/* DATA MANAGEMENT */}
      <div className="bg-terminal-panel border border-terminal-border p-5 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <span className="text-xs text-terminal-text block font-bold uppercase">DATA MANAGEMENT</span>
          <span className="text-[10px] text-terminal-muted">Clear local session history and adaptive routing weights. Keybindings and preferences are preserved.</span>
        </div>
        <button
          onClick={() => {
            if (confirm('Reset session history and adaptive routing weights? Keybindings and preferences will be preserved.')) {
              clearHistory();
            }
          }}
          className="px-4 py-2 bg-error-red/10 border border-error-red/30 hover:bg-error-red/20 text-error-red text-xs uppercase cursor-pointer font-bold transition-colors whitespace-nowrap"
        >
          Reset
        </button>
      </div>
    </div>
  );
};

export default Settings;
