"use client";

import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import firebaseConfig from "../../../firebase-applet-config.json";

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const ADMIN_EMAIL = "goltexuy@gmail.com";

export function isAdminUser(user: User | null | undefined): boolean {
  return Boolean(
    user &&
      user.email?.toLowerCase() === ADMIN_EMAIL &&
      user.emailVerified !== false
  );
}

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: { providerId?: string | null; email?: string | null }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const u = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u?.uid ?? null,
      email: u?.email ?? null,
      emailVerified: u?.emailVerified ?? null,
      isAnonymous: u?.isAnonymous ?? null,
      tenantId: u?.tenantId ?? null,
      providerInfo:
        u?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export type SignInResult =
  | { ok: true; user: User }
  | {
      ok: false;
      needsExternalBrowser: boolean;
      standaloneUrl: string;
      message: string;
    };

export async function signInWithGoogle(): Promise<SignInResult> {
  if (typeof window !== "undefined") {
    const standaloneUrl = new URL(window.location.href);
    if (standaloneUrl.hostname === "127.0.0.1") {
      standaloneUrl.hostname = "localhost";
      window.location.replace(standaloneUrl.toString());
      return {
        ok: false,
        needsExternalBrowser: false,
        standaloneUrl: standaloneUrl.toString(),
        message: "Redirigiendo a localhost para iniciar sesión...",
      };
    }

    if (window.self !== window.top) {
      return {
        ok: false,
        needsExternalBrowser: true,
        standaloneUrl: standaloneUrl.toString(),
        message:
          "Para iniciar sesión con Google de forma segura, abrí la tienda en una pestaña nueva del navegador.",
      };
    }
  }

  const standaloneUrl =
    typeof window !== "undefined" ? window.location.href : "http://localhost:8080";

  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const cred = await signInWithPopup(auth, provider);
    return { ok: true, user: cred.user };
  } catch (err: unknown) {
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: unknown }).code)
        : "";
    if (
      code === "auth/popup-blocked" ||
      code === "auth/popup-closed-by-user" ||
      code === "auth/cancelled-popup-request" ||
      code === "auth/unauthorized-domain"
    ) {
      return {
        ok: false,
        needsExternalBrowser: true,
        standaloneUrl,
        message:
          code === "auth/unauthorized-domain"
            ? "Este dominio está propagándose o necesita abrirse desde la URL autorizada."
            : "El navegador bloqueó o cerró la ventana emergente de Google. Podés abrir la tienda en una pestaña nueva para continuar.",
      };
    }
    return {
      ok: false,
      needsExternalBrowser: false,
      standaloneUrl,
      message:
        err instanceof Error
          ? err.message
          : "No se pudo completar el inicio de sesión con Google.",
    };
  }
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}
