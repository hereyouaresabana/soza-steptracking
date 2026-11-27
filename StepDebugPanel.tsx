import React from 'react';
import { Trash2, Activity, AlertTriangle } from 'lucide-react';
import { PeakDebugEntry } from '../utils/StepDetector';

interface StepDebugPanelProps {
  logs: PeakDebugEntry[];
  consecutivePeaks: number;
  requiredSteps?: number;
  eventsPerSecond: number;
  currentMagnitude: number;
  lastPeakValue: number | null;
  intervalSinceLastPeakMs: number | null;
  motionPermission: 'prompt' | 'granted' | 'denied' | 'unsupported';
  isSupported: boolean;
  sensorError: string | null;
  onRequestPermissions?: () => void;
  onClear: () => void;
  isDark?: boolean;
}

const REASON_LABELS: Record<string, string> = {
  ACCEPTED: 'ACCEPTED',
  TOO_WEAK_BELOW_MIN_PEAK: 'Too weak (< 10.5 m/s²)',
  TOO_STRONG_ABOVE_MAX_PEAK: 'Too strong (> 25 m/s², shake)',
  HIGH_ROTATION_SHAKE: 'Shake (> 300 °/s rotation)',
  TOO_FAST_BELOW_MIN_GAP: 'Too fast (< 300 ms)',
  RHYTHM_RESET_MAX_GAP: 'Rhythm reset (> 1000 ms gap)',
  RHYTHM_RESET_IRREGULAR_INTERVAL: 'Rhythm reset (> 50% irregular)',
};

export const StepDebugPanel: React.FC<StepDebugPanelProps> = ({
  logs,
  consecutivePeaks,
  requiredSteps = 3,
  eventsPerSecond,
  currentMagnitude,
  lastPeakValue,
  intervalSinceLastPeakMs,
  motionPermission,
  isSupported,
  sensorError,
  onRequestPermissions,
  onClear,
  isDark = false,
}) => {
  const hasError =
    motionPermission === 'denied' ||
    motionPermission === 'unsupported' ||
    !isSupported ||
    !!sensorError;

  const isReceivingEvents = eventsPerSecond > 0;

  return (
    <section
      id="step-debug-panel"
      className={`w-full rounded-[18px] border p-3 text-[11px] transition-colors ${
        isDark
          ? 'bg-[#260c19] border-[#541c35] text-[#fae8ef]'
          : 'bg-[#fbe6ec]/80 border-[#f6dbe3] text-[#7a1f3d]'
      }`}
    >
      {/* Header: DeviceMotion event rate & rhythm counter */}
      <div className="flex items-center justify-between pb-2 border-b border-current/10">
        <div className="flex items-center gap-1.5 font-medium">
          <Activity className="w-3.5 h-3.5 text-[#97294f]" />
          <span>Sensor Debug</span>
          <span
            id="debug-events-per-sec"
            className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
              isReceivingEvents
                ? isDark
                  ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-700/40'
                  : 'bg-emerald-100 text-emerald-800'
                : isDark
                ? 'bg-amber-950/60 text-amber-300 border border-amber-700/40'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {eventsPerSecond} evt/s
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] ${
              consecutivePeaks >= requiredSteps
                ? isDark
                  ? 'bg-emerald-950/60 text-emerald-300'
                  : 'bg-emerald-100 text-emerald-800'
                : isDark
                ? 'bg-[#301020] text-[#ec678e]'
                : 'bg-[#fdf6f3] text-[#97294f]'
            }`}
          >
            Rhythm: {consecutivePeaks}/{requiredSteps}
          </span>
          {logs.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              title="Clear peak logs"
              className={`p-1 rounded-full transition-colors ${
                isDark ? 'hover:bg-[#3a1427]' : 'hover:bg-[#f6dbe3]'
              }`}
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Explicit Sensor Error / Permission Status */}
      {hasError && (
        <div
          id="debug-sensor-error"
          className={`mt-2 rounded-xl px-2.5 py-2 border flex items-start gap-2 text-[10px] leading-snug ${
            isDark
              ? 'bg-red-950/40 border-red-700/50 text-red-200'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-medium">
              {motionPermission === 'denied'
                ? 'Permission Denied'
                : 'No Sensor / Events Unavailable'}
            </p>
            <p className="opacity-90 mt-0.5">
              {sensorError ||
                (motionPermission === 'denied'
                  ? 'Motion permission was denied. Allow Motion & Orientation Access in browser settings.'
                  : 'No DeviceMotion accelerometer sensor detected on this device/browser.')}
            </p>
          </div>
          {motionPermission === 'denied' && onRequestPermissions && (
            <button
              type="button"
              onClick={onRequestPermissions}
              className="px-2 py-1 rounded-full bg-[#97294f] text-[#fdf6f3] text-[10px] shrink-0"
            >
              Retry
            </button>
          )}
        </div>
      )}

      {/* Live Values Row */}
      <div className="mt-2 grid grid-cols-3 gap-1.5 text-center font-mono">
        <div
          className={`rounded-xl px-2 py-1.5 border ${
            isDark ? 'bg-[#301020] border-[#541c35]' : 'bg-[#fdf6f3] border-[#f6dbe3]'
          }`}
        >
          <div className="text-[9px] opacity-70 font-sans">Magnitude</div>
          <div id="debug-current-magnitude" className="text-[11px] font-semibold">
            {currentMagnitude.toFixed(2)} m/s²
          </div>
        </div>

        <div
          className={`rounded-xl px-2 py-1.5 border ${
            isDark ? 'bg-[#301020] border-[#541c35]' : 'bg-[#fdf6f3] border-[#f6dbe3]'
          }`}
        >
          <div className="text-[9px] opacity-70 font-sans">Last Peak</div>
          <div id="debug-last-peak" className="text-[11px] font-semibold">
            {lastPeakValue !== null ? `${lastPeakValue.toFixed(2)} m/s²` : '—'}
          </div>
        </div>

        <div
          className={`rounded-xl px-2 py-1.5 border ${
            isDark ? 'bg-[#301020] border-[#541c35]' : 'bg-[#fdf6f3] border-[#f6dbe3]'
          }`}
        >
          <div className="text-[9px] opacity-70 font-sans">Since Peak</div>
          <div id="debug-interval-since-peak" className="text-[11px] font-semibold">
            {intervalSinceLastPeakMs !== null ? `${intervalSinceLastPeakMs} ms` : '—'}
          </div>
        </div>
      </div>

      {/* Rejected / Accepted Peaks Log */}
      <div className="mt-2 max-h-32 overflow-y-auto flex flex-col gap-1 pr-0.5">
        {logs.length === 0 ? (
          <div className="py-2 text-center text-[10px] opacity-70">
            {isReceivingEvents
              ? 'Receiving devicemotion — waiting for peaks (>10.5 m/s² to count)...'
              : motionPermission === 'prompt'
              ? 'Tap Allow above to start receiving devicemotion events.'
              : 'No devicemotion peaks recorded yet.'}
          </div>
        ) : (
          logs.map((entry) => (
            <div
              key={entry.id}
              className={`rounded-lg px-2 py-1 border flex items-center justify-between gap-2 text-[10px] ${
                entry.accepted
                  ? isDark
                    ? 'bg-emerald-950/40 border-emerald-700/40 text-emerald-300'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : isDark
                  ? 'bg-[#301020] border-[#541c35] text-[#ec678e]'
                  : 'bg-[#fdf6f3] border-[#f6dbe3] text-[#97294f]'
              }`}
            >
              <span className="font-medium truncate">
                {REASON_LABELS[entry.reason] || entry.reason}
                {entry.stepsAdded > 0 ? ` (+${entry.stepsAdded})` : ''}
              </span>
              <span className="font-mono shrink-0 opacity-85">
                {entry.magnitude.toFixed(1)} | {entry.intervalMs !== null ? `${entry.intervalMs}ms` : '—'} | {entry.rotationRate.toFixed(0)}°/s
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
};
