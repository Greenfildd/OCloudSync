export const BATTERY_THRESHOLDS = [0, 10, 20, 30, 40, 50] as const;

export interface BatteryStatus extends EventTarget {
  readonly level: number;
}

export async function readBatteryStatus(): Promise<BatteryStatus | undefined> {
  const batteryNavigator = navigator as Navigator & { getBattery?: () => Promise<BatteryStatus> };
  try {
    return await batteryNavigator.getBattery?.();
  } catch {
    return undefined;
  }
}

export function batteryIsLow(level: number | undefined, threshold: number): boolean {
  return threshold > 0 && BATTERY_THRESHOLDS.some(value => value === threshold) &&
    level !== undefined && level >= 0 && level <= 1 && level <= threshold / 100;
}

export class LowBatteryError extends Error {
  constructor(remote = false) {
    super(remote ? "The paired device is paused due to low battery." : "Sync paused due to low battery.");
  }
}
