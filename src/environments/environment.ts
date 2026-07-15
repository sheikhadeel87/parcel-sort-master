// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  supabaseUrl: 'https://zubgxmkztrjgjzirnibu.supabase.co',
  supabaseAnonKey:
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp1Ymd4bWt6dHJqZ2p6aXJuaWJ1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM0NDY1OTgsImV4cCI6MjA5OTAyMjU5OH0.znKcAvSeVTyo50iDQguPrAnrCVevQntjnCjnrKidEzc',
  cloudSyncDelayMs: 45_000,
  localSaveDelayMs: 600,
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
