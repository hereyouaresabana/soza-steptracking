// Configurable Step Detection Thresholds & Timing Constants
export const DEFAULT_MIN_PEAK = 10.5; // m/s² (minimum peak magnitude including ~9.8 gravity)
export const DEFAULT_MAX_PEAK = 25.0; // m/s² (peaks above this are treated as shakes and ignored)
export const DEFAULT_MIN_GAP = 300; // ms (minimum gap between accepted peaks)
export const DEFAULT_MAX_GAP = 1000; // ms (max interval before rhythm tracker resets)
export const DEFAULT_REQUIRED_STEPS = 3; // consecutive valid peaks needed before counting
export const DEFAULT_ALPHA = 0.2; // exponential smoothing low-pass filter factor
export const DEFAULT_MAX_ROTATION_RATE = 300; // deg/s max rotation magnitude at peak
export const DEFAULT_INTERVAL_TOLERANCE = 0.5; // 50% max deviation from running average of last 4 intervals
export const DEFAULT_INTERVAL_WINDOW = 4; // number of recent intervals to average

export interface StepDetectorConfig {
  MIN_PEAK?: number;
  MAX_PEAK?: number;
  MIN_GAP?: number;
  MAX_GAP?: number;
  REQUIRED_STEPS?: number;
  ALPHA?: number;
  MAX_ROTATION_RATE?: number;
  INTERVAL_TOLERANCE?: number;
  INTERVAL_WINDOW?: number;
  debug?: boolean;
}

export type PeakRejectionReason =
  | 'TOO_WEAK_BELOW_MIN_PEAK'
  | 'TOO_STRONG_ABOVE_MAX_PEAK'
  | 'HIGH_ROTATION_SHAKE'
  | 'TOO_FAST_BELOW_MIN_GAP'
  | 'RHYTHM_RESET_MAX_GAP'
  | 'RHYTHM_RESET_IRREGULAR_INTERVAL';

export interface PeakDebugEntry {
  id: number;
  timestamp: number;
  magnitude: number;
  intervalMs: number | null;
  rotationRate: number;
  accepted: boolean;
  reason: PeakRejectionReason | 'ACCEPTED';
  consecutivePeaks: number;
  stepsAdded: number;
}

export interface StepSampleResult {
  rawMagnitude: number;
  filteredMagnitude: number;
  isLocalPeak: boolean;
  peakValue: number | null;
  peakAccepted: boolean;
  stepsAdded: number;
  consecutivePeaks: number;
  rejectionReason: PeakRejectionReason | null;
  debugEntry: PeakDebugEntry | null;
}

export class StepDetector {
  public readonly MIN_PEAK: number;
  public readonly MAX_PEAK: number;
  public readonly MIN_GAP: number;
  public readonly MAX_GAP: number;
  public readonly REQUIRED_STEPS: number;
  public readonly ALPHA: number;
  public readonly MAX_ROTATION_RATE: number;
  public readonly INTERVAL_TOLERANCE: number;
  public readonly INTERVAL_WINDOW: number;
  public debug: boolean;

  // Low-pass magnitude filter & 3-sample sliding window for local peak detection
  private filteredMagnitude: number | null = null;
  private prevPrevFiltered: number | null = null;
  private prevFiltered: number | null = null;
  private prevTimestamp: number = 0;
  private prevRotationRate: number = 0;

  // Rhythm & timing validation state
  private lastAcceptedPeakTime: number = 0;
  private lastAnyPeakTime: number = 0;
  private consecutivePeaks: number = 0;
  private recentIntervals: number[] = [];
  private debugSeq: number = 0;

  constructor(config: StepDetectorConfig = {}) {
    this.MIN_PEAK = config.MIN_PEAK ?? DEFAULT_MIN_PEAK;
    this.MAX_PEAK = config.MAX_PEAK ?? DEFAULT_MAX_PEAK;
    this.MIN_GAP = config.MIN_GAP ?? DEFAULT_MIN_GAP;
    this.MAX_GAP = config.MAX_GAP ?? DEFAULT_MAX_GAP;
    this.REQUIRED_STEPS = config.REQUIRED_STEPS ?? DEFAULT_REQUIRED_STEPS;
    this.ALPHA = config.ALPHA ?? DEFAULT_ALPHA;
    this.MAX_ROTATION_RATE = config.MAX_ROTATION_RATE ?? DEFAULT_MAX_ROTATION_RATE;
    this.INTERVAL_TOLERANCE = config.INTERVAL_TOLERANCE ?? DEFAULT_INTERVAL_TOLERANCE;
    this.INTERVAL_WINDOW = config.INTERVAL_WINDOW ?? DEFAULT_INTERVAL_WINDOW;
    this.debug = config.debug ?? false;
  }

  public setDebug(enabled: boolean): void {
    this.debug = enabled;
  }

  public getConsecutivePeaks(): number {
    return this.consecutivePeaks;
  }

  /**
   * Reset rhythm tracking state (e.g. on shake, pause, or broken cadence).
   */
  public resetRhythm(): void {
    this.consecutivePeaks = 0;
    this.recentIntervals = [];
    this.lastAcceptedPeakTime = 0;
  }

  /**
   * Reset all filter and rhythm state completely.
   */
  public reset(): void {
    this.filteredMagnitude = null;
    this.prevPrevFiltered = null;
    this.prevFiltered = null;
    this.prevTimestamp = 0;
    this.prevRotationRate = 0;
    this.lastAnyPeakTime = 0;
    this.resetRhythm();
  }

  /**
   * Feed a raw DeviceMotion sample:
   * - accelerationIncludingGravity (x, y, z in m/s²)
   * - rotationRate (rotAlpha, rotBeta, rotGamma in deg/s)
   * - timestamp (ms)
   */
  public processSample(
    x: number,
    y: number,
    z: number,
    timestamp: number,
    rotAlpha: number = 0,
    rotBeta: number = 0,
    rotGamma: number = 0
  ): StepSampleResult {
    const currentRotationRate = Math.sqrt(
      rotAlpha * rotAlpha + rotBeta * rotBeta + rotGamma * rotGamma
    );

    // 1. Magnitude & exponential low-pass filter (alpha = 0.2)
    const rawMagnitude = Math.sqrt(x * x + y * y + z * z);
    if (this.filteredMagnitude === null) {
      this.filteredMagnitude = rawMagnitude;
    } else {
      this.filteredMagnitude =
        this.ALPHA * rawMagnitude + (1 - this.ALPHA) * this.filteredMagnitude;
    }

    const currentFiltered = this.filteredMagnitude;
    let isLocalPeak = false;
    let peakValue: number | null = null;
    let peakAccepted = false;
    let stepsAdded = 0;
    let rejectionReason: PeakRejectionReason | null = null;
    let debugEntry: PeakDebugEntry | null = null;

    // 2. Local peak detection: previous sample strictly higher than both neighbours
    if (this.prevPrevFiltered !== null && this.prevFiltered !== null) {
      if (this.prevFiltered > this.prevPrevFiltered && this.prevFiltered > currentFiltered) {
        isLocalPeak = true;
        peakValue = this.prevFiltered;
        const peakTime = this.prevTimestamp;
        const peakRotationRate = this.prevRotationRate;

        const intervalMs =
          this.lastAcceptedPeakTime > 0
            ? Math.round(peakTime - this.lastAcceptedPeakTime)
            : this.lastAnyPeakTime > 0
            ? Math.round(peakTime - this.lastAnyPeakTime)
            : null;

        this.lastAnyPeakTime = peakTime;

        // 3. Peak magnitude, rotation, timing & cadence checks
        if (peakValue < this.MIN_PEAK) {
          rejectionReason = 'TOO_WEAK_BELOW_MIN_PEAK';
        } else if (peakValue > this.MAX_PEAK) {
          rejectionReason = 'TOO_STRONG_ABOVE_MAX_PEAK';
          this.resetRhythm();
        } else if (peakRotationRate > this.MAX_ROTATION_RATE) {
          rejectionReason = 'HIGH_ROTATION_SHAKE';
          this.resetRhythm();
        } else if (this.lastAcceptedPeakTime === 0) {
          peakAccepted = true;
          this.lastAcceptedPeakTime = peakTime;
          this.consecutivePeaks = 1;
          this.recentIntervals = [];
        } else {
          const gap = peakTime - this.lastAcceptedPeakTime;

          if (gap < this.MIN_GAP) {
            rejectionReason = 'TOO_FAST_BELOW_MIN_GAP';
          } else if (gap > this.MAX_GAP) {
            rejectionReason = 'RHYTHM_RESET_MAX_GAP';
            this.resetRhythm();
            // Start fresh rhythm with this peak as #1
            this.lastAcceptedPeakTime = peakTime;
            this.consecutivePeaks = 1;
          } else {
            // Interval consistency check: > 50% deviation from running avg of last 4 intervals
            let rhythmBroken = false;
            if (this.recentIntervals.length > 0) {
              const avgInterval =
                this.recentIntervals.reduce((sum, val) => sum + val, 0) /
                this.recentIntervals.length;
              if (Math.abs(gap - avgInterval) / avgInterval > this.INTERVAL_TOLERANCE) {
                rhythmBroken = true;
              }
            }

            if (rhythmBroken) {
              rejectionReason = 'RHYTHM_RESET_IRREGULAR_INTERVAL';
              this.resetRhythm();
            } else {
              peakAccepted = true;
              this.lastAcceptedPeakTime = peakTime;
              this.recentIntervals.push(gap);
              if (this.recentIntervals.length > this.INTERVAL_WINDOW) {
                this.recentIntervals.shift();
              }
              this.consecutivePeaks += 1;

              // Count 3 steps once 3 consecutive valid peaks are reached, then 1 per peak
              if (this.consecutivePeaks === this.REQUIRED_STEPS) {
                stepsAdded = this.REQUIRED_STEPS;
              } else if (this.consecutivePeaks > this.REQUIRED_STEPS) {
                stepsAdded = 1;
              }
            }
          }
        }

        this.debugSeq += 1;
        debugEntry = {
          id: this.debugSeq,
          timestamp: Date.now(),
          magnitude: Number(peakValue.toFixed(2)),
          intervalMs,
          rotationRate: Number(peakRotationRate.toFixed(1)),
          accepted: peakAccepted,
          reason: peakAccepted ? 'ACCEPTED' : rejectionReason ?? 'TOO_WEAK_BELOW_MIN_PEAK',
          consecutivePeaks: this.consecutivePeaks,
          stepsAdded,
        };

        if (this.debug) {
          console.log('[Soza StepDetector]', debugEntry);
        }
      }
    }

    // Advance 3-sample sliding window
    this.prevPrevFiltered = this.prevFiltered;
    this.prevFiltered = currentFiltered;
    this.prevTimestamp = timestamp;
    this.prevRotationRate = currentRotationRate;

    return {
      rawMagnitude,
      filteredMagnitude: currentFiltered,
      isLocalPeak,
      peakValue,
      peakAccepted,
      stepsAdded,
      consecutivePeaks: this.consecutivePeaks,
      rejectionReason,
      debugEntry,
    };
  }
}
