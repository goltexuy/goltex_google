"use client";

import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from "@/lib/firebase/client";
import type {
  CartItem,
  Order,
  Product,
  ProductQuestion,
} from "@/types/store";

export async function getAuthHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) return {};
  const token = await user.getIdToken();
  return { Authorization: `Bearer ${token}` };
}

export async function fetchProductsClient(): Promise<Product[]> {
  try {
    const res = await fetch("/api/products", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { products?: Product[] };
      if (Array.isArray(data.products)) {
        return data.products;
      }
    }
  } catch {
    // Fallback to client Firestore query below
  }

  const q = query(
    collection(db, "products"),
    where("status", "==", "active")
  );
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => d.data() as Product)
    .sort((a, b) => b.soldCount - a.soldCount);
}

export async function fetchProductQuestionsClient(
  productId: string
): Promise<ProductQuestion[]> {
  try {
    const q = query(
      collection(db, "questions"),
      where("productId", "==", productId),
      where("isPublic", "==", true)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as ProductQuestion)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "questions");
  }
}

export async function submitQuestionClient(params: {
  productId: string;
  productTitle?: string;
  question: string;
}): Promise<ProductQuestion> {
  const headers = await getAuthHeaders();
  if (!headers.Authorization) {
    throw new Error("Debés iniciar sesión para hacer una pregunta.");
  }
  const res = await fetch(
    `/api/products/${encodeURIComponent(params.productId)}/questions`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      body: JSON.stringify({ question: params.question }),
    }
  );
  const data = (await res.json().catch(() => ({}))) as {
    question?: ProductQuestion;
    error?: string;
  };
  if (!res.ok || !data.question) {
    throw new Error(data.error || "No se pudo enviar tu pregunta.");
  }
  return data.question;
}

export function subscribeCart(
  uid: string,
  onItems: (items: CartItem[]) => void
): Unsubscribe {
  const ref = doc(db, "carts", uid);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onItems([]);
        return;
      }
      const data = snap.data() as { items?: CartItem[] };
      onItems(Array.isArray(data.items) ? data.items : []);
    },
    (err) => handleFirestoreError(err, OperationType.GET, `carts/${uid}`)
  );
}

export async function saveCartClient(
  _uid: string,
  items: CartItem[]
): Promise<void> {
  const headers = await getAuthHeaders();
  if (!headers.Authorization) {
    throw new Error("Debés iniciar sesión para actualizar tu carrito.");
  }
  const res = await fetch("/api/cart", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: JSON.stringify({
      items: items.slice(0, 30).map((item) => ({
        productId: item.productId,
        size: item.size,
        quantity: item.quantity,
        customName: item.customName || "",
        customNumber: item.customNumber || "",
      })),
    }),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || "No se pudo guardar el carrito.");
  }
}

export function subscribeWishlist(
  uid: string,
  onIds: (productIds: string[]) => void
): Unsubscribe {
  const ref = doc(db, "wishlists", uid);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onIds([]);
        return;
      }
      const data = snap.data() as { productIds?: string[] };
      onIds(Array.isArray(data.productIds) ? data.productIds : []);
    },
    (err) => handleFirestoreError(err, OperationType.GET, `wishlists/${uid}`)
  );
}

export async function saveWishlistClient(
  _uid: string,
  productIds: string[]
): Promise<void> {
  const headers = await getAuthHeaders();
  if (!headers.Authorization) {
    throw new Error("Debés iniciar sesión para guardar favoritos.");
  }
  const res = await fetch("/api/wishlist", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: JSON.stringify({
      productIds: productIds.slice(0, 50),
    }),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || "No se pudieron guardar tus favoritos.");
  }
}

export function subscribeUserOrders(
  uid: string,
  onOrders: (orders: Order[]) => void
): Unsubscribe {
  const q = query(collection(db, "orders"), where("ownerId", "==", uid));
  return onSnapshot(
    q,
    (snap) => {
      const orders = snap.docs
        .map((d) => d.data() as Order)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onOrders(orders);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, "orders")
  );
}

export async function fetchProfileClient(): Promise<
  import("@/types/store").UserProfile | null
> {
  const headers = await getAuthHeaders();
  if (!headers.Authorization) return null;
  const res = await fetch("/api/profile", { headers, cache: "no-store" });
  if (!res.ok) return null;
  const data = (await res.json().catch(() => ({}))) as {
    profile?: import("@/types/store").UserProfile;
  };
  return data.profile ?? null;
}

export async function saveProfileClient(payload: {
  name: string;
  phone: string;
  documentId: string;
  department: string;
  locality: string;
  streetAddress: string;
  postalCode: string;
}): Promise<import("@/types/store").UserProfile> {
  const headers = await getAuthHeaders();
  if (!headers.Authorization) {
    throw new Error("Debés iniciar sesión para guardar tu perfil.");
  }
  const res = await fetch("/api/profile", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as {
    profile?: import("@/types/store").UserProfile;
    error?: string;
  };
  if (!res.ok || !data.profile) {
    throw new Error(data.error || "No pudimos guardar tus datos.");
  }
  return data.profile;
}

