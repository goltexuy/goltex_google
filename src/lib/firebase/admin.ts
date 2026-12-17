import { initializeApp, getApps, getApp } from "firebase-admin/app";
import { getAuth, type DecodedIdToken } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import firebaseConfig from "../../../firebase-applet-config.json";

const adminApp = getApps().length
  ? getApp()
  : initializeApp({ projectId: firebaseConfig.projectId });

export const adminDb = getFirestore(
  adminApp,
  firebaseConfig.firestoreDatabaseId
);
export const adminAuth = getAuth(adminApp);

export const ADMIN_EMAIL = "goltexuy@gmail.com";

export async function verifyBearerToken(
  req: Request
): Promise<DecodedIdToken | null> {
  const authHeader = req.headers.get("authorization") || "";
  if (!authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  try {
    return await adminAuth.verifyIdToken(token);
  } catch {
    return null;
  }
}

export async function requireUser(
  req: Request
): Promise<{ ok: true; token: DecodedIdToken } | { ok: false; status: number; error: string }> {
  const decoded = await verifyBearerToken(req);
  if (!decoded) {
    return {
      ok: false,
      status: 401,
      error: "Debés iniciar sesión con Google para realizar esta acción.",
    };
  }
  return { ok: true, token: decoded };
}

export async function requireAdmin(
  req: Request
): Promise<{ ok: true; token: DecodedIdToken } | { ok: false; status: number; error: string }> {
  const decoded = await verifyBearerToken(req);
  if (!decoded) {
    return {
      ok: false,
      status: 401,
      error: "Autenticación requerida.",
    };
  }
  if (
    decoded.email?.toLowerCase() !== ADMIN_EMAIL ||
    decoded.email_verified !== true
  ) {
    return {
      ok: false,
      status: 403,
      error: "Acceso exclusivo para la cuenta administradora autorizada.",
    };
  }
  return { ok: true, token: decoded };
}
