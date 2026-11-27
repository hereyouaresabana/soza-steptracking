import { useState, useEffect, useRef, useCallback } from 'react';
import { StepDetector, PeakDebugEntry } from './StepDetector';

const STORAGE_KEY_STEP_DEBUG = 'soza_step_debug';
const MAX_DEBUG_LOGS = 30;

export interface StepTrackerState {
  isTracking: boolean;
  isSupported: boolean;
  motionPermission: 'prompt' | 'granted' | 'denied' | 'unsupported';
  activeSensorApi: 'device-motion' | 'none';
  statusText: string;
  sensorError: string | null;
  hasPermissions: boolean;
  stepDetectedPulse: boolean;
  totalStepsDetectedSession: number;
  lastStepTimestamp: number | null;
  consecutivePeaks: number;
  eventsPerSecond: number;
  currentMagnitude: number;
  lastPeakValue: number | null;
  intervalSinceLastPeakMs: number | null;
}

interface UseStepTrackerOptions {
  onStepIncrement: (addedSteps: number, addedDistanceKm?: number) => void;
  strideLengthMeters?: number;
  autoStart?: boolean;
}

export function useStepTracker({
  onStepIncrement,
  strideLengthMeters = 0.76,
  autoStart = true,
}: UseStepTrackerOptions) {
  const initialSupported =
    typeof window !== 'undefined' && 'DeviceMotionEvent' in window;

  const requiresIOSPermission =
    initialSupported &&
    typeof (DeviceMotionEvent as unknown as { requestPermission?: unknown }).requestPermission ===
      'function';

  const [trackerState, setTrackerState] = useState<StepTrackerState>({
    isTracking: false,
    isSupported: initialSupported,
    motionPermission: initialSupported ? 'prompt' : 'unsupported',
    activeSensorApi: 'none',
    statusText: initialSupported
      ? requiresIOSPermission
        ? 'Permission Needed'
        : 'Ready To Track'
      : 'Motion Sensors Unsupported',
    sensorError: initialSupported
      ? null
      : 'No DeviceMotion sensor is available on this device/browser.',
    hasPermissions: false,
    stepDetectedPulse: false,
    totalStepsDetectedSession: 0,
    lastStepTimestamp: null,
    consecutivePeaks: 0,
    eventsPerSecond: 0,
    currentMagnitude: 0,
    lastPeakValue: null,
    intervalSinceLastPeakMs: null,
  });

  const [debugMode, setDebugMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem(STORAGE_KEY_STEP_DEBUG) === 'true';
    } catch {
      return false;
    }
  });
  const [debugLogs, setDebugLogs] = useState<PeakDebugEntry[]>([]);

  const onStepIncrementRef = useRef(onStepIncrement);
  useEffect(() => {
    onStepIncrementRef.current = onStepIncrement;
  }, [onStepIncrement]);

  const strideLengthRef = useRef(strideLengthMeters);
  useEffect(() => {
    strideLengthRef.current = strideLengthMeters;
  }, [strideLengthMeters]);

  const isListeningDeviceMotionRef = useRef<boolean>(false);
  const hasReceivedHardwareSampleRef = useRef<boolean>(false);
  const motionPermissionRef = useRef<StepTrackerState['motionPermission']>(
    initialSupported ? 'prompt' : 'unsupported'
  );
  const probeTimeoutRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const lastResumeSyncRef = useRef<number>(0);

  // Live telemetry refs (sampled smoothly to React state every 150ms)
  const eventTimestampsRef = useRef<number[]>([]);
  const liveMagnitudeRef = useRef<number>(0);
  const lastPeakValueRef = useRef<number | null>(null);
  const lastPeakPerfTimeRef = useRef<number | null>(null);

  // Single StepDetector instance feeding the counter
  const stepDetectorRef = useRef<StepDetector>(new StepDetector({ debug: debugMode }));

  const toggleDebugMode = useCallback(() => {
    setDebugMode((prev) => {
      const next = !prev;
      stepDetectorRef.current.setDebug(next);
      try {
        localStorage.setItem(STORAGE_KEY_STEP_DEBUG, next ? 'true' : 'false');
      } catch {}
      return next;
    });
  }, []);

  const clearDebugLogs = useCallback(() => {
    setDebugLogs([]);
  }, []);

  // Sole step confirmation emitter (3 steps on 3rd consecutive peak, 1 per subsequent peak)
  const handleStepConfirmed = useCallback((stepsAdded: number = 1) => {
    const stepDistKm = (stepsAdded * strideLengthRef.current) / 1000;
    onStepIncrementRef.current(stepsAdded, stepDistKm);

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(18);
      } catch (_) {}
    }

    if (pulseTimerRef.current) {
      window.clearTimeout(pulseTimerRef.current);
    }
    setTrackerState((prev) => ({
      ...prev,
      stepDetectedPulse: true,
      totalStepsDetectedSession: prev.totalStepsDetectedSession + stepsAdded,
      lastStepTimestamp: Date.now(),
      statusText: 'Walking Detected',
    }));

    pulseTimerRef.current = window.setTimeout(() => {
      setTrackerState((prev) => ({
        ...prev,
        stepDetectedPulse: false,
        statusText: prev.isTracking ? 'Active & Listening' : prev.statusText,
      }));
    }, 600);
  }, []);

  // Single DeviceMotion listener feeding StepDetector
  const handleDeviceMotion = useCallback(
    (event: DeviceMotionEvent) => {
      const nowPerf = performance.now();
      eventTimestampsRef.current.push(nowPerf);

      const acc = event.accelerationIncludingGravity;
      if (!acc || acc.x === null || acc.y === null || acc.z === null) {
        return;
      }
      if (!isFinite(acc.x) || !isFinite(acc.y) || !isFinite(acc.z)) {
        return;
      }

      if (!hasReceivedHardwareSampleRef.current) {
        hasReceivedHardwareSampleRef.current = true;
        motionPermissionRef.current = 'granted';
        if (probeTimeoutRef.current) {
          window.clearTimeout(probeTimeoutRef.current);
          probeTimeoutRef.current = null;
        }
        setTrackerState((prev) => ({
          ...prev,
          isSupported: true,
          motionPermission: 'granted',
          hasPermissions: true,
          sensorError: null,
          statusText: 'Active & Listening',
        }));
      }

      const rot = event.rotationRate;
      const rotAlpha = rot?.alpha ?? 0;
      const rotBeta = rot?.beta ?? 0;
      const rotGamma = rot?.gamma ?? 0;

      const result = stepDetectorRef.current.processSample(
        acc.x,
        acc.y,
        acc.z,
        nowPerf,
        rotAlpha,
        rotBeta,
        rotGamma
      );

      liveMagnitudeRef.current = result.filteredMagnitude;

      if (result.isLocalPeak && result.peakValue !== null) {
        lastPeakValueRef.current = result.peakValue;
        lastPeakPerfTimeRef.current = nowPerf;
        setTrackerState((prev) => ({
          ...prev,
          consecutivePeaks: result.consecutivePeaks,
          lastPeakValue: Number(result.peakValue!.toFixed(2)),
        }));
      }

      if (result.debugEntry) {
        const entry = result.debugEntry;
        setDebugLogs((prev) => [entry, ...prev].slice(0, MAX_DEBUG_LOGS));
      }

      if (result.stepsAdded > 0) {
        handleStepConfirmed(result.stepsAdded);
      }
    },
    [handleStepConfirmed]
  );

  // Sample live events-per-second, current magnitude, and interval since last peak at ~6.5 Hz
  useEffect(() => {
    const telemetryTimer = window.setInterval(() => {
      const nowPerf = performance.now();
      const cutoff = nowPerf - 1000;
      const recent = eventTimestampsRef.current.filter((t) => t >= cutoff);
      eventTimestampsRef.current = recent;

      const eps = recent.length;
      const mag = Number(liveMagnitudeRef.current.toFixed(2));
      const intervalSinceLast =
        lastPeakPerfTimeRef.current !== null
          ? Math.round(nowPerf - lastPeakPerfTimeRef.current)
          : null;

      setTrackerState((prev) => {
        if (
          prev.eventsPerSecond === eps &&
          prev.currentMagnitude === mag &&
          prev.intervalSinceLastPeakMs === intervalSinceLast
        ) {
          return prev;
        }
        return {
          ...prev,
          eventsPerSecond: eps,
          currentMagnitude: mag,
          intervalSinceLastPeakMs: intervalSinceLast,
        };
      });
    }, 150);

    return () => window.clearInterval(telemetryTimer);
  }, []);

  const startTracking = useCallback(() => {
    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
      motionPermissionRef.current = 'unsupported';
      setTrackerState((prev) => ({
        ...prev,
        isSupported: false,
        motionPermission: 'unsupported',
        sensorError: 'DeviceMotionEvent is not supported by this browser/device.',
        statusText: 'Motion Sensors Unsupported',
      }));
      return;
    }

    if (!isListeningDeviceMotionRef.current) {
      try {
        window.addEventListener('devicemotion', handleDeviceMotion, { passive: true });
        isListeningDeviceMotionRef.current = true;
      } catch (e) {
        setTrackerState((prev) => ({
          ...prev,
          sensorError: 'Failed to attach devicemotion listener.',
        }));
        return;
      }
    }

    // Only probe for missing hardware on non-iOS browsers (iOS requires explicit tap via requestPermission first)
    const DME = DeviceMotionEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    const needsExplicitTap = typeof DME.requestPermission === 'function';

    if (!needsExplicitTap && !hasReceivedHardwareSampleRef.current && !probeTimeoutRef.current) {
      probeTimeoutRef.current = window.setTimeout(() => {
        if (!hasReceivedHardwareSampleRef.current && motionPermissionRef.current !== 'denied') {
          motionPermissionRef.current = 'unsupported';
          setTrackerState((prev) => ({
            ...prev,
            isSupported: false,
            motionPermission: 'unsupported',
            sensorError:
              'No accelerometer/devicemotion events received. Open on a mobile phone or check browser sensor permissions.',
            statusText: 'Motion Sensors Unsupported',
          }));
        }
      }, 2500);
    }

    setTrackerState((prev) => ({
      ...prev,
      isTracking: true,
      activeSensorApi: 'device-motion',
      statusText:
        prev.motionPermission === 'denied'
          ? 'Permission Denied'
          : prev.statusText === 'Motion Sensors Unsupported'
          ? prev.statusText
          : 'Active & Listening',
    }));
  }, [handleDeviceMotion]);

  const stopTracking = useCallback(() => {
    if (typeof window !== 'undefined' && isListeningDeviceMotionRef.current) {
      window.removeEventListener('devicemotion', handleDeviceMotion);
      isListeningDeviceMotionRef.current = false;
    }

    if (probeTimeoutRef.current) {
      window.clearTimeout(probeTimeoutRef.current);
      probeTimeoutRef.current = null;
    }

    setTrackerState((prev) => ({
      ...prev,
      isTracking: false,
      activeSensorApi: 'none',
      statusText: 'Tracking Paused',
    }));
  }, [handleDeviceMotion]);

  // iOS 13+ DeviceMotionEvent.requestPermission handling
  const requestPermissions = useCallback(async (): Promise<boolean> => {
    let motionStatus: 'prompt' | 'granted' | 'denied' | 'unsupported' = 'unsupported';
    let errorMsg: string | null = null;

    if (typeof window !== 'undefined' && 'DeviceMotionEvent' in window) {
      const DME = DeviceMotionEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      if (typeof DME.requestPermission === 'function') {
        try {
          const res = await DME.requestPermission();
          if (res === 'granted') {
            motionStatus = 'granted';
          } else {
            motionStatus = 'denied';
            errorMsg =
              'Motion permission was denied. Enable Motion & Orientation Access in iOS Safari Settings.';
          }
        } catch {
          motionStatus = 'denied';
          errorMsg =
            'Motion permission request was blocked. Tap Allow when prompted or check Safari Settings.';
        }
      } else {
        motionStatus = 'granted';
      }
    } else {
      errorMsg = 'No DeviceMotion sensor is available on this device.';
    }

    motionPermissionRef.current = motionStatus;
    const isGranted = motionStatus === 'granted';

    setTrackerState((prev) => ({
      ...prev,
      isSupported: motionStatus !== 'unsupported',
      motionPermission: motionStatus,
      hasPermissions: isGranted,
      sensorError: errorMsg,
      statusText: isGranted
        ? 'Active & Listening'
        : motionStatus === 'denied'
        ? 'Permission Denied'
        : motionStatus === 'unsupported'
        ? 'Motion Sensors Unsupported'
        : 'Permissions Needed',
    }));

    if (isGranted) {
      startTracking();
    }

    return isGranted;
  }, [startTracking]);

  // Manual test step helper (used only by Settings "Test 1 Step" button)
  const simulateStep = useCallback(() => {
    handleStepConfirmed(1);
  }, [handleStepConfirmed]);

  // Reset filter & re-attach listener when returning from background
  const refreshOnResume = useCallback(() => {
    if (typeof window === 'undefined') return;
    const now = Date.now();
    if (now - lastResumeSyncRef.current < 1500) return;
    lastResumeSyncRef.current = now;

    stepDetectorRef.current.reset();
    lastPeakPerfTimeRef.current = null;
    setTrackerState((prev) => ({
      ...prev,
      consecutivePeaks: 0,
      intervalSinceLastPeakMs: null,
    }));

    if (autoStart) {
      startTracking();
    }
  }, [autoStart, startTracking]);

  useEffect(() => {
    if (autoStart) {
      startTracking();
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        refreshOnResume();
      }
    };

    const handlePageShow = () => {
      refreshOnResume();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pageshow', handlePageShow);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pageshow', handlePageShow);
      stopTracking();
    };
  }, [autoStart, startTracking, stopTracking, refreshOnResume]);

  return {
    ...trackerState,
    debugMode,
    debugLogs,
    toggleDebugMode,
    clearDebugLogs,
    requestPermissions,
    startTracking,
    stopTracking,
    simulateStep,
    refreshOnResume,
  };
}
