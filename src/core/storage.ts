import { invoke } from '@tauri-apps/api/core';
import type { Session, ECNWeightMap, KeyBindings, ECN, ECNRoutingConfig } from '../types';
import { initializeEcnWeights } from './learning';
import { DEFAULT_GROUPS } from './routing';

const SESSIONS_KEY = 'ecn_trainer_sessions';
const WEIGHTS_KEY = 'ecn_trainer_weights';
const SETTINGS_KEY = 'ecn_trainer_settings';
const SESSION_RETENTION_DAYS = 45;
export const MAX_TARGET_ECNS = 5;

/** Enforces the target ECN limit; oversized legacy selections reset to a single ECN. */
export function sanitizeTargetEcns(targetEcns: ECN[] | undefined): ECN[] {
  if (!Array.isArray(targetEcns) || targetEcns.length === 0) {
    return DEFAULT_SETTINGS.targetEcns;
  }
  if (targetEcns.length > MAX_TARGET_ECNS) {
    return [targetEcns[0]];
  }
  return targetEcns;
}

/** Prunes training sessions older than `retentionDays` to keep storage bounded on shared systems. */
export function pruneExpiredSessions(
  sessions: Session[],
  retentionDays: number = SESSION_RETENTION_DAYS
): Session[] {
  const cutoffMs = Date.now() - retentionDays * 24 * 60 * 60 * 1000;
  return sessions.filter((session) => {
    const ts = Date.parse(session.date);
    return Number.isNaN(ts) || ts >= cutoffMs;
  });
}

export interface AppSettings {
  mode: 'buy_only' | 'sell_only' | 'mixed';
  priceTrainingEnabled: boolean;
  smartLearningEnabled: boolean;
  targetEcnModeEnabled: boolean;
  targetEcns: ECN[];
  sessionLength: number;
  submissionMethod: 'Enter' | 'ShiftEnter';
  cancelMethod: 'Escape' | 'ShiftEscape';
  keyBindings: KeyBindings;
  routingConfig: ECNRoutingConfig;
  priceRangeMode: 'preset' | 'custom';
  minPriceAdjustment: number;
  maxPriceAdjustment: number;
  trackResets: boolean;
  trackOvershoots: boolean;
  trackRecoveries: boolean;
  practiceModeType: 'stable' | 'time_limit';
  adaptivePacingEnabled: boolean;
  feedbackDelayMs: number;
  initialTimeLimitMs: number;
  speedDecayMs: number;
  speedPenaltyMs: number;
  targetStreakLength: number;
  flashModeEnabled: boolean;
  flashDurationMs: number;
  experimentalFeaturesEnabled: boolean;
}

const DEFAULT_BINDINGS: KeyBindings = {
  buyGroupA: 'KeyA',
  buyGroupS: 'KeyS',
  buyGroupD: 'KeyD',
  buyGroupZ: 'KeyZ',
  buyGroupX: 'KeyX',

  sellGroupA: 'KeyL',
  sellGroupS: 'Semicolon',
  sellGroupD: 'Quote',
  sellGroupZ: 'Comma',
  sellGroupX: 'Period'
};

const DEFAULT_SETTINGS: AppSettings = {
  mode: 'mixed',
  priceTrainingEnabled: false,
  smartLearningEnabled: true,
  targetEcnModeEnabled: false,
  targetEcns: ['NSDQ'],
  sessionLength: 20,
  submissionMethod: 'Enter',
  cancelMethod: 'Escape',
  keyBindings: DEFAULT_BINDINGS,
  routingConfig: { groups: DEFAULT_GROUPS },
  priceRangeMode: 'preset',
  minPriceAdjustment: 1,
  maxPriceAdjustment: 5,
  trackResets: true,
  trackOvershoots: true,
  trackRecoveries: true,
  practiceModeType: 'stable',
  adaptivePacingEnabled: true,
  feedbackDelayMs: 500,
  initialTimeLimitMs: 2000,
  speedDecayMs: 50,
  speedPenaltyMs: 100,
  targetStreakLength: 3,
  flashModeEnabled: false,
  flashDurationMs: 300,
  experimentalFeaturesEnabled: false
};

export async function saveSessionsToStorage(sessions: Session[]): Promise<void> {
  try {
    const pruned = pruneExpiredSessions(sessions);
    const jsonStr = JSON.stringify(pruned);
    if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__) {
      await invoke('save_sessions_to_file', { jsonData: jsonStr });
    } else {
      localStorage.setItem(SESSIONS_KEY, jsonStr);
    }
  } catch (error) {
    console.error('Failed to save sessions to storage:', error);
  }
}

export async function loadSessionsFromStorage(): Promise<Session[]> {
  try {
    if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__) {
      const fileData = await invoke<string>('load_sessions_from_file');
      const fileSessions = JSON.parse(fileData) as Session[];

      // Migration check: if localStorage has legacy sessions on this origin, merge them
      const rawLocal = localStorage.getItem(SESSIONS_KEY);
      if (rawLocal) {
        const localSessions = JSON.parse(rawLocal) as Session[];
        if (localSessions.length > 0) {
          console.log('[STORAGE] Legacy sessions found in localStorage. Merging to local file...');
          const fileSessionIds = new Set(fileSessions.map(s => s.id));
          const mergedSessions = [...fileSessions];

          localSessions.forEach((s) => {
            if (!fileSessionIds.has(s.id)) {
              mergedSessions.push(s);
            }
          });

          // Sort chronological descending (newest first)
          mergedSessions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

          const prunedMerged = pruneExpiredSessions(mergedSessions);
          await invoke('save_sessions_to_file', { jsonData: JSON.stringify(prunedMerged) });
          try {
            localStorage.removeItem(SESSIONS_KEY);
          } catch (err) {
            console.error('[STORAGE] Failed to clear legacy key:', err);
          }
          return prunedMerged;
        }
      }
      const prunedFile = pruneExpiredSessions(fileSessions);
      if (prunedFile.length !== fileSessions.length) {
        await invoke('save_sessions_to_file', { jsonData: JSON.stringify(prunedFile) });
      }
      return prunedFile;
    } else {
      const raw = localStorage.getItem(SESSIONS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as Session[];
      const pruned = pruneExpiredSessions(parsed);
      if (pruned.length !== parsed.length) {
        localStorage.setItem(SESSIONS_KEY, JSON.stringify(pruned));
      }
      return pruned;
    }
  } catch (error) {
    console.error('Failed to load sessions from storage:', error);
    return [];
  }
}

export function saveWeightsToStorage(weights: ECNWeightMap): void {
  try {
    localStorage.setItem(WEIGHTS_KEY, JSON.stringify(weights));
  } catch (error) {
    console.error('Failed to save weights to localStorage:', error);
  }
}

export function loadWeightsFromStorage(groups = DEFAULT_GROUPS): ECNWeightMap {
  try {
    const raw = localStorage.getItem(WEIGHTS_KEY);
    if (!raw) return initializeEcnWeights(groups);
    const parsed = JSON.parse(raw) as ECNWeightMap;
    // ensure new ECNs get default weights if missing
    const defaultWeights = initializeEcnWeights(groups);
    return { ...defaultWeights, ...parsed };
  } catch (error) {
    console.error('Failed to parse weights from localStorage:', error);
    return initializeEcnWeights(groups);
  }
}

export function saveSettingsToStorage(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Failed to save settings to localStorage:', error);
  }
}

export function loadSettingsFromStorage(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    const sanitizedTargetEcns = sanitizeTargetEcns(parsed.targetEcns);
    const merged: AppSettings = {
      ...DEFAULT_SETTINGS,
      ...parsed,
      targetEcns: sanitizedTargetEcns,
      routingConfig: parsed.routingConfig || { groups: DEFAULT_GROUPS },
      priceRangeMode: parsed.priceRangeMode || 'preset',
      minPriceAdjustment: parsed.minPriceAdjustment ?? 1
    };
    if (!Array.isArray(parsed.targetEcns) || parsed.targetEcns.length !== sanitizedTargetEcns.length) {
      saveSettingsToStorage(merged);
    }
    return merged;
  } catch (error) {
    console.error('Failed to parse settings from localStorage:', error);
    return DEFAULT_SETTINGS;
  }
}

export function clearLocalStorageData(): void {
  try {
    localStorage.removeItem(SESSIONS_KEY);
    localStorage.removeItem(WEIGHTS_KEY);
    localStorage.removeItem(SETTINGS_KEY);
  } catch (error) {
    console.error('Failed to clear localStorage data:', error);
  }
}
