import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

const REQUIRED_ENV = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
] as const;

type RequiredEnvKey = (typeof REQUIRED_ENV)[number];

export type FirebaseConfig = {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
};

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;
let initializationError: Error | null = null;

/**
 * Next.js only inlines NEXT_PUBLIC_* values for static property access.
 * Dynamic lookups like process.env[key] work on the server but are empty in the browser.
 */
function readPublicEnv(): Record<RequiredEnvKey, string> {
  return {
    NEXT_PUBLIC_FIREBASE_API_KEY:
      process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim() ?? "",
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN:
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() ?? "",
    NEXT_PUBLIC_FIREBASE_PROJECT_ID:
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() ?? "",
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET:
      process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() ?? "",
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID:
      process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim() ?? "",
    NEXT_PUBLIC_FIREBASE_APP_ID:
      process.env.NEXT_PUBLIC_FIREBASE_APP_ID?.trim() ?? "",
  };
}

export function getMissingFirebaseEnv() {
  const env = readPublicEnv();
  return REQUIRED_ENV.filter((key) => env[key].length === 0);
}

export function isFirebaseConfigured() {
  return getMissingFirebaseEnv().length === 0;
}

export function getFirebaseConfig(): FirebaseConfig {
  const env = readPublicEnv();
  const missing = REQUIRED_ENV.filter((key) => env[key].length === 0);

  if (missing.length > 0) {
    throw new Error(
      `Firebase is not configured. Missing environment variables: ${missing.join(", ")}. Copy .env.local.example to .env.local and fill in your Firebase web app keys.`,
    );
  }

  return {
    apiKey: env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };
}

export function getFirebaseInitializationError() {
  return initializationError;
}

function createFirebaseApp() {
  try {
    if (app) {
      return app;
    }

    app = getApps().length > 0 ? getApp() : initializeApp(getFirebaseConfig());
    initializationError = null;
    return app;
  } catch (error) {
    initializationError =
      error instanceof Error
        ? error
        : new Error("Failed to initialize Firebase. Check your environment variables.");
    throw initializationError;
  }
}

/**
 * Firebase Authentication instance.
 * Throws if environment variables are missing or initialization fails.
 */
export function getFirebaseAuth() {
  if (!auth) {
    auth = getAuth(createFirebaseApp());
  }

  return auth;
}

/**
 * Cloud Firestore instance.
 * Throws if environment variables are missing or initialization fails.
 */
export function getFirebaseDb() {
  if (!db) {
    db = getFirestore(createFirebaseApp());
  }

  return db;
}

/** Lazily initialized Auth instance (undefined until first successful getFirebaseAuth call). */
export function getAuthInstance() {
  return auth;
}

/** Lazily initialized Firestore instance (undefined until first successful getFirebaseDb call). */
export function getDbInstance() {
  return db;
}
