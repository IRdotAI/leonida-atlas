/*
 * Accounts (optional). Leonida Atlas always saves progress in the browser; signing in also keeps a copy in
 * the cloud so it follows you to other devices. Accounts use Firebase (Authentication + Cloud Firestore).
 *
 * To switch accounts on, paste your Firebase web app config here (Firebase console → Project settings →
 * Your apps → Web app → "Config"). These values are public by design: access is controlled by the
 * Firestore security rules in firestore.rules, which only let each signed-in user read and write their
 * own progress document.
 *
 * Leave it as null to run without accounts — the Sign in button then explains that accounts aren't on yet.
 */
window.CLOUD_CONFIG = null;
