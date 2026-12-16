/**
 * Detects whether the app is running inside an installed PWA, TWA (Android APK),
 * or Capacitor native wrapper rather than a regular browser tab.
 */
export function isStandaloneApp() {
  if (typeof window === 'undefined') return false;

  const isStandaloneMedia =
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.matchMedia?.('(display-mode: fullscreen)')?.matches;
  const isIOSStandalone = window.navigator?.standalone === true;
  const isAndroidTWA = document.referrer?.startsWith('android-app://');
  const isCapacitor = Boolean(window.Capacitor?.isNativePlatform?.());

  return Boolean(isStandaloneMedia || isIOSStandalone || isAndroidTWA || isCapacitor);
}
