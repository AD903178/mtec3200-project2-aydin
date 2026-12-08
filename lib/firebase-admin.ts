import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import type { ServiceAccount } from "firebase-admin";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getServiceAccount(): ServiceAccount {
  const serializedAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!serializedAccount) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_KEY is not configured.");
  }

  let accountValue: unknown;
  try {
    accountValue = JSON.parse(serializedAccount);
  } catch {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_KEY must contain valid JSON.");
  }

  if (!isRecord(accountValue)) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_KEY must contain a service account.");
  }

  const { project_id: projectId, client_email: clientEmail, private_key: privateKey } =
    accountValue;
  if (
    typeof projectId !== "string" ||
    typeof clientEmail !== "string" ||
    typeof privateKey !== "string"
  ) {
    throw new Error("Firebase service account fields are incomplete.");
  }

  return { projectId, clientEmail, privateKey };
}

function getFirebaseAdminApp() {
  const appName = "disasterready-community-admin";
  const existingApp = getApps().find((app) => app.name === appName);
  if (existingApp) return existingApp;

  return initializeApp(
    { credential: cert(getServiceAccount()) },
    appName
  );
}

export function getCommunityAuth() {
  return getAuth(getFirebaseAdminApp());
}

export function getCommunityDatabase() {
  return getFirestore(getFirebaseAdminApp());
}

export { FieldValue };
