export const environment = {
  production: true,
  supabaseUrl: 'https://zubgxmkztrjgjzirnibu.supabase.co',
  supabaseAnonKey:
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp1Ymd4bWt6dHJqZ2p6aXJuaWJ1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM0NDY1OTgsImV4cCI6MjA5OTAyMjU5OH0.znKcAvSeVTyo50iDQguPrAnrCVevQntjnCjnrKidEzc',
  cloudSyncDelayMs: 45_000,
  localSaveDelayMs: 600,
  adStubDelayMs: 800,
  admob: {
    /** Set false and replace unit IDs when you have a real AdMob app */
    useTestAds: true,
    testingDevices: [] as string[],
    rewardedUnitId: 'ca-app-pub-3940256099942544/5223354917',
    interstitialUnitId: 'ca-app-pub-3940256099942544/1033173712',
    interstitialMinLevel: 4,
    interstitialEveryNShifts: 4,
  },
};
