"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { toast } from "sonner";
import {
  auth,
  isAdminUser,
  signInWithGoogle,
  signOutUser,
} from "@/lib/firebase/client";
import {
  fetchProductsClient,
  saveCartClient,
  saveWishlistClient,
  subscribeCart,
  subscribeWishlist,
} from "@/lib/firebase/store-api";
import { URUGUAY_DEPARTMENTS } from "@/lib/uruguay/shipping";
import type { CartItem, Product } from "@/types/store";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ExternalLink, ShieldCheck } from "lucide-react";

const DEPARTMENT_STORAGE_KEY = "goltex_uy_department";

interface StoreContextValue {
  user: User | null;
  authLoading: boolean;
  isAdmin: boolean;
  products: Product[];
  productsLoading: boolean;
  refreshProducts: () => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  wishlistIds: string[];
  department: string;
  setDepartment: (dept: string) => void;
  ensureSignedIn: () => Promise<User | null>;
  logout: () => Promise<void>;
  addToCart: (item: CartItem, openDrawer?: boolean) => Promise<boolean>;
  addManyToCart: (items: CartItem[], openDrawer?: boolean) => Promise<boolean>;
  updateCartQty: (productId: string, size: string, qty: number) => Promise<void>;
  removeFromCart: (productId: string, size: string) => Promise<void>;
  clearCart: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function mergeCartItems(base: CartItem[], additions: CartItem[]): CartItem[] {
  const next = base.map((c) => ({ ...c }));
  for (const incoming of additions) {
    const idx = next.findIndex(
      (c) => c.productId === incoming.productId && c.size === incoming.size
    );
    if (idx >= 0) {
      next[idx] = {
        ...next[idx],
        quantity: Math.min(20, next[idx].quantity + incoming.quantity),
      };
    } else if (next.length < 30) {
      next.push({
        ...incoming,
        quantity: Math.max(1, Math.min(20, incoming.quantity)),
      });
    }
  }
  return next;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [department, setDepartmentState] = useState<string>("Montevideo");
  const [browserFallback, setBrowserFallback] = useState<{
    open: boolean;
    url: string;
    message: string;
  }>({ open: false, url: "", message: "" });

  const cartRef = useRef<CartItem[]>(cart);
  const wishlistRef = useRef<string[]>(wishlistIds);

  useEffect(() => {
    cartRef.current = cart;
  }, [cart]);

  useEffect(() => {
    wishlistRef.current = wishlistIds;
  }, [wishlistIds]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DEPARTMENT_STORAGE_KEY);
      if (
        saved &&
        (URUGUAY_DEPARTMENTS as readonly string[]).includes(saved)
      ) {
        setDepartmentState(saved);
      }
    } catch {
      // Ignore storage access errors in restricted browsers
    }
  }, []);

  const setDepartment = useCallback((dept: string) => {
    if (!(URUGUAY_DEPARTMENTS as readonly string[]).includes(dept)) return;
    setDepartmentState(dept);
    try {
      window.localStorage.setItem(DEPARTMENT_STORAGE_KEY, dept);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const refreshProducts = useCallback(async () => {
    setProductsLoading(true);
    try {
      const list = await fetchProductsClient();
      setProducts(list);
    } catch (err) {
      console.error(err);
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshProducts();
  }, [refreshProducts]);

  useEffect(() => {
    let unsubCart: (() => void) | null = null;
    let unsubWishlist: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      unsubCart?.();
      unsubWishlist?.();
      unsubCart = null;
      unsubWishlist = null;

      setUser(currentUser);
      setAuthLoading(false);

      if (!currentUser) {
        setCart([]);
        setWishlistIds([]);
        return;
      }

      unsubCart = subscribeCart(currentUser.uid, (items) => setCart(items));
      unsubWishlist = subscribeWishlist(currentUser.uid, (ids) =>
        setWishlistIds(ids)
      );
    });

    return () => {
      unsubCart?.();
      unsubWishlist?.();
      unsubAuth();
    };
  }, []);

  const ensureSignedIn = useCallback(async (): Promise<User | null> => {
    if (auth.currentUser) return auth.currentUser;
    const res = await signInWithGoogle();
    if (res.ok) {
      toast.success(`¡Hola, ${res.user.displayName || "bienvenido"}!`);
      return res.user;
    }
    if (res.needsExternalBrowser) {
      setBrowserFallback({
        open: true,
        url: res.standaloneUrl,
        message: res.message,
      });
    } else {
      toast.error(res.message);
    }
    return null;
  }, []);

  const logout = useCallback(async () => {
    try {
      await signOutUser();
      setCart([]);
      setWishlistIds([]);
      setIsCartOpen(false);
      toast.info("Cerraste sesión.");
    } catch {
      toast.error("No pudimos cerrar sesión. Intentá nuevamente.");
    }
  }, []);

  const commitCartOptimistic = useCallback(
    async (uid: string, prevCart: CartItem[], nextCart: CartItem[]): Promise<boolean> => {
      cartRef.current = nextCart;
      setCart(nextCart);
      try {
        await saveCartClient(uid, nextCart);
        return true;
      } catch (err) {
        cartRef.current = prevCart;
        setCart(prevCart);
        toast.error(
          err instanceof Error ? err.message : "No pudimos actualizar tu carrito."
        );
        return false;
      }
    },
    []
  );

  const addToCart = useCallback(
    async (item: CartItem, openDrawer = true): Promise<boolean> => {
      const activeUser = await ensureSignedIn();
      if (!activeUser) return false;

      const prevCart = cartRef.current;
      const nextCart = mergeCartItems(prevCart, [item]);
      const ok = await commitCartOptimistic(activeUser.uid, prevCart, nextCart);
      if (ok && openDrawer) {
        toast.success(`Agregaste "${item.title}" (talle ${item.size}) al carrito`);
        setIsCartOpen(true);
      }
      return ok;
    },
    [ensureSignedIn, commitCartOptimistic]
  );

  const addManyToCart = useCallback(
    async (items: CartItem[], openDrawer = false): Promise<boolean> => {
      if (items.length === 0) return false;
      const activeUser = await ensureSignedIn();
      if (!activeUser) return false;

      const prevCart = cartRef.current;
      const nextCart = mergeCartItems(prevCart, items);
      const ok = await commitCartOptimistic(activeUser.uid, prevCart, nextCart);
      if (ok && openDrawer) {
        setIsCartOpen(true);
      }
      return ok;
    },
    [ensureSignedIn, commitCartOptimistic]
  );

  const updateCartQty = useCallback(
    async (productId: string, size: string, qty: number) => {
      const activeUser = auth.currentUser;
      if (!activeUser) return;
      const clamped = Math.max(1, Math.min(20, qty));
      const prevCart = cartRef.current;
      const nextCart = prevCart.map((c) =>
        c.productId === productId && c.size === size
          ? { ...c, quantity: clamped }
          : c
      );
      await commitCartOptimistic(activeUser.uid, prevCart, nextCart);
    },
    [commitCartOptimistic]
  );

  const removeFromCart = useCallback(
    async (productId: string, size: string) => {
      const activeUser = auth.currentUser;
      if (!activeUser) return;
      const prevCart = cartRef.current;
      const nextCart = prevCart.filter(
        (c) => !(c.productId === productId && c.size === size)
      );
      const ok = await commitCartOptimistic(activeUser.uid, prevCart, nextCart);
      if (ok) {
        toast.info("Producto quitado del carrito.");
      }
    },
    [commitCartOptimistic]
  );

  const clearCart = useCallback(async () => {
    const activeUser = auth.currentUser;
    if (!activeUser) return;
    const prevCart = cartRef.current;
    await commitCartOptimistic(activeUser.uid, prevCart, []);
  }, [commitCartOptimistic]);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const activeUser = await ensureSignedIn();
      if (!activeUser) return;
      const prevIds = wishlistRef.current;
      const exists = prevIds.includes(productId);
      const nextIds = exists
        ? prevIds.filter((id) => id !== productId)
        : [...prevIds, productId];

      wishlistRef.current = nextIds;
      setWishlistIds(nextIds);
      try {
        await saveWishlistClient(activeUser.uid, nextIds);
        toast.success(
          exists ? "Quitado de tus favoritos." : "Guardado en tus favoritos."
        );
      } catch (err) {
        wishlistRef.current = prevIds;
        setWishlistIds(prevIds);
        toast.error(
          err instanceof Error
            ? err.message
            : "No pudimos actualizar tus favoritos."
        );
      }
    },
    [ensureSignedIn]
  );

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );
  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      user,
      authLoading,
      isAdmin: isAdminUser(user),
      products,
      productsLoading,
      refreshProducts,
      cart,
      cartCount,
      cartSubtotal,
      isCartOpen,
      openCart,
      closeCart,
      wishlistIds,
      department,
      setDepartment,
      ensureSignedIn,
      logout,
      addToCart,
      addManyToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      toggleWishlist,
    }),
    [
      user,
      authLoading,
      products,
      productsLoading,
      refreshProducts,
      cart,
      cartCount,
      cartSubtotal,
      isCartOpen,
      openCart,
      closeCart,
      wishlistIds,
      department,
      setDepartment,
      ensureSignedIn,
      logout,
      addToCart,
      addManyToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      toggleWishlist,
    ]
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
      <Dialog
        open={browserFallback.open}
        onOpenChange={(open) => setBrowserFallback((prev) => ({ ...prev, open }))}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-bold text-[#0B0D11]">
              <ShieldCheck className="size-5 text-[#0077C2]" />
              Ingresar con Google
            </DialogTitle>
            <DialogDescription className="text-sm text-neutral-600">
              {browserFallback.message}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3 pt-2">
            <a
              href={browserFallback.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B0D11] px-4 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
            >
              <ExternalLink className="size-4 text-[#24B3F0]" />
              Abrir en el navegador para iniciar sesión
            </a>
            <button
              type="button"
              onClick={() =>
                setBrowserFallback((prev) => ({ ...prev, open: false }))
              }
              className="rounded-xl border border-neutral-300 px-4 py-2.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50"
            >
              Seguir navegando como visitante
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore debe usarse dentro de StoreProvider.");
  }
  return ctx;
}
