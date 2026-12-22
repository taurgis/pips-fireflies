/** @file Crash reports. A stand-in that sends nothing; package P1 takes the real one from Wind-Ups. */

export const crashReportsAvailable = () => false;
export function setCrashReports() {}
export function watchForCrashes() {}
