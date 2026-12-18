"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Heart,
  LogOut,
  MapPin,
  Package,
  Save,
  Shield,
  ShoppingBag,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/context/StoreProvider";
import { URUGUAY_DEPARTMENTS } from "@/lib/uruguay/shipping";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";

export default function MyAccountPage() {
  const {
    user,
    authLoading,
    isAdmin,
    userProfile,
    saveUserProfile,
    ensureSignedIn,
    logout,
    wishlistIds,
    cartCount,
    setIsFavoritesOpen,
    openCart,
  } = useStore();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [documentId, setDocumentId] = useState("");
  const [dept, setDept] = useState("Montevideo");
  const [locality, setLocality] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setName(userProfile.name || user?.displayName || "");
      setPhone(userProfile.phone || "");
      setDocumentId(userProfile.documentId || "");
      setDept(userProfile.department || "Montevideo");
      setLocality(userProfile.locality || "");
      setStreetAddress(userProfile.streetAddress || "");
      setPostalCode(userProfile.postalCode || "");
    } else if (user) {
      setName(user.displayName || "");
    }
  }, [user, userProfile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Ingresá tu nombre completo.");
      return;
    }
    setSaving(true);
    try {
      await saveUserProfile({
        name: name.trim(),
        phone: phone.trim(),
        documentId: documentId.trim(),
        department: dept,
        locality: locality.trim(),
        streetAddress: streetAddress.trim(),
        postalCode: postalCode.trim(),
      });
      toast.success("Datos de cuenta y envío actualizados en GOLTEX.uy.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "No pudimos guardar tus datos."
      );
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-10">
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-[680px] px-4 py-14">
        <Card className="p-8 text-center">
          <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#E0F4FD] text-[#0077C2]">
            <UserIcon className="size-7" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-[#0B0D11]">
            Ingresá a tu cuenta GOLTEX.uy
          </h1>
          <p className="mt-2 text-sm text-neutral-600">
            Iniciá sesión con Google para guardar tus datos predeterminados de envío en Uruguay, ver favoritos y hacer seguimiento de tus compras.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              type="button"
              variant="ink"
              onClick={() => void ensureSignedIn()}
            >
              Ingresar con Google
            </Button>
            <Button asChild variant="outline">
              <Link href="/products">Ver catálogo</Link>
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1040px] space-y-6 px-4 py-7 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/"
            className="mb-1 inline-flex items-center gap-1.5 text-xs font-bold text-[#0077C2] hover:underline"
          >
            <ArrowLeft className="size-3.5" />
            Volver a la tienda
          </Link>
          <h1 className="font-display text-2xl font-bold text-[#0B0D11]">
            Mi cuenta · {name || user.displayName || "GOLTEX.uy"}
          </h1>
          <p className="text-xs text-neutral-500">
            {user.email} · {isAdmin ? "Cuenta Administradora" : "Cuenta personal"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && (
            <Button asChild variant="ink" size="sm">
              <Link href="/admin">
                <Shield className="size-4 text-[#24B3F0]" />
                Panel Administrador
              </Link>
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void logout()}
            className="hover:border-red-300 hover:text-red-600"
          >
            <LogOut className="size-4" />
            Cerrar sesión
          </Button>
        </div>
      </div>

      {/* Quick Activity Cards */}
      <div className="grid gap-3.5 sm:grid-cols-3">
        <Link
          href="/orders"
          className="flex items-center gap-3.5 rounded-2xl border border-black/[0.06] bg-white p-4 shadow-float transition hover:-translate-y-0.5 hover:border-[#24B3F0]/60"
        >
          <div className="grid size-11 place-items-center rounded-xl bg-[#0B0D11] text-[#24B3F0]">
            <Package className="size-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#0B0D11]">Mis compras</p>
            <p className="text-xs text-neutral-500">
              Seguimiento en vivo de envíos
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setIsFavoritesOpen(true)}
          className="flex items-center gap-3.5 rounded-2xl border border-black/[0.06] bg-white p-4 text-left shadow-float transition hover:-translate-y-0.5 hover:border-[#24B3F0]/60"
        >
          <div className="grid size-11 place-items-center rounded-xl bg-[#E0F4FD] text-[#0077C2]">
            <Heart className="size-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#0B0D11]">
              Favoritos ({wishlistIds.length})
            </p>
            <p className="text-xs text-neutral-500">
              Camisetas guardadas para después
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={openCart}
          className="flex items-center gap-3.5 rounded-2xl border border-black/[0.06] bg-white p-4 text-left shadow-float transition hover:-translate-y-0.5 hover:border-[#24B3F0]/60"
        >
          <div className="grid size-11 place-items-center rounded-xl bg-emerald-50 text-[#0E9F6E]">
            <ShoppingBag className="size-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#0B0D11]">
              Mi carrito ({cartCount})
            </p>
            <p className="text-xs text-neutral-500">
              Revisar y finalizar pedido
            </p>
          </div>
        </button>
      </div>

      {/* Default Shipping Form */}
      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSave} className="space-y-5">
            <div className="flex items-center gap-2 border-b border-black/[0.06] pb-3">
              <MapPin className="size-5 text-[#0077C2]" />
              <h2 className="font-display text-base font-bold text-[#0B0D11]">
                Datos personales y dirección predeterminada en Uruguay
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="acc-name">Nombre y apellido *</Label>
                <Input
                  id="acc-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Martín Rodríguez"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="acc-phone">Celular de contacto</Label>
                <Input
                  id="acc-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ej. 099 123 456"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="acc-doc">Cédula de Identidad (opcional)</Label>
                <Input
                  id="acc-doc"
                  value={documentId}
                  onChange={(e) => setDocumentId(e.target.value)}
                  placeholder="Ej. 4.123.456-7"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="acc-dept">Departamento predeterminado</Label>
                <select
                  id="acc-dept"
                  value={dept}
                  onChange={(e) => setDept(e.target.value)}
                  className="h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm text-[#0B0D11] outline-none focus:border-[#0077C2]"
                >
                  {URUGUAY_DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="acc-loc">Barrio o localidad</Label>
                <Input
                  id="acc-loc"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  placeholder="Ej. Pocitos, Centro, Ciudad de la Costa"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="acc-cp">Código postal</Label>
                <Input
                  id="acc-cp"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="Ej. 11300"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="acc-addr">Calle, número y apartamento / esquina</Label>
              <Input
                id="acc-addr"
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                placeholder="Ej. Av. 18 de Julio 1450, Apto 402"
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="ink" disabled={saving}>
                <Save className="size-4 text-[#24B3F0]" />
                {saving ? "Guardando..." : "Guardar mis datos"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
