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
    experimentalFeaturesEnabled,
    updateSettings,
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
            Configure custom ECN groups, hotkey routes, and experimental features.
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

      {/* EXPERIMENTAL & BETA FEATURES */}
      <div className="bg-terminal-panel border border-terminal-border p-5 space-y-4">
        <h3 className="text-xs font-bold text-terminal-text border-b border-terminal-border pb-2 uppercase tracking-wide">
          EXPERIMENTAL & BETA FEATURES
        </h3>

          <div className="flex justify-between items-center py-1">
          <div>
            <span className="text-xs text-terminal-text block font-bold">Enable Experimental & Beta Features</span>
            <span className="text-[10px] text-terminal-muted">Unlocks Flash Recall drill mode</span>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={experimentalFeaturesEnabled}
              onChange={(e) => updateSettings({ experimentalFeaturesEnabled: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-terminal-bg border border-terminal-border peer-focus:outline-none rounded-none peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[3px] after:left-[3px] after:bg-terminal-muted after:border-terminal-border after:border after:h-3.5 after:w-3.5 after:transition-all peer-checked:after:bg-info-blue peer-checked:border-info-blue"></div>
          </label>
        </div>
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

      {/* DATA & TERMINAL RESET */}
      <div className="bg-terminal-panel border border-terminal-border p-5 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <span className="text-xs text-terminal-text block font-bold uppercase">NEW TRAINEE RESET</span>
          <span className="text-[10px] text-terminal-muted">Clear session history and adaptive ECN weights while keeping keybindings and settings</span>
        </div>
        <button
          onClick={() => {
            if (confirm('Reset training history and adaptive ECN weights for a new trainee? Key bindings and settings will be preserved.')) {
              clearHistory();
            }
          }}
          className="px-4 py-2 bg-error-red/10 border border-error-red/30 hover:bg-error-red/20 text-error-red text-xs uppercase cursor-pointer font-bold transition-colors whitespace-nowrap"
        >
          New Trainee Reset
        </button>
      </div>
    </div>
  );
};

export default Settings;
