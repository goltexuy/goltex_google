"use client";

import React from "react";
import Link from "next/link";
import { Shield } from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { AdminNav } from "@/components/admin/AdminNav";

export function AdminPageShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { user, authLoading, isAdmin, ensureSignedIn } = useStore();

  if (authLoading) {
    return (
      <div className="mx-auto max-w-[1240px] px-4 py-8 sm:px-5">
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-[680px] px-4 py-14 text-center">
        <div className="rounded-2xl border border-black/[0.07] bg-white p-8 shadow-float">
          <Shield className="mx-auto size-11 text-[#0077C2]" />
          <h1 className="mt-3 font-display text-xl font-bold text-[#0B0D11]">
            Panel Administrador de GOLTEX.uy
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Iniciá sesión con la cuenta administradora autorizada para acceder a las herramientas de gestión.
          </p>
          <button
            type="button"
            onClick={() => void ensureSignedIn()}
            className="press mt-5 rounded-xl bg-[#0B0D11] px-5 py-2.5 text-sm font-bold text-white hover:bg-neutral-800"
          >
            Ingresar con Google
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-[680px] px-4 py-14 text-center">
        <div className="rounded-2xl border border-red-200 bg-white p-8 shadow-float">
          <Shield className="mx-auto size-11 text-red-600" />
          <h1 className="mt-3 font-display text-xl font-bold text-[#0B0D11]">
            Acceso restringido
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Tu cuenta ({user.email}) tiene permisos de comprador. Solo la cuenta administradora autorizada puede gestionar la tienda.
          </p>
          <Link
            href="/"
            className="press mt-5 inline-block rounded-xl bg-[#0B0D11] px-5 py-2.5 text-sm font-bold text-white"
          >
            Volver a la tienda
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1240px] space-y-6 px-4 py-7 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-float">
        <div>
          <div className="flex items-center gap-3">
            <img
              src="/logos/logo_horizontal_texto_negro.webp"
              alt="GOLTEX.uy"
              className="h-7 w-auto object-contain"
            />
            <span className="rounded-full bg-[#E0F4FD] px-2.5 py-0.5 text-[11px] font-bold text-[#0077C2]">
              Admin
            </span>
          </div>
          <h1 className="mt-2 font-display text-xl font-bold text-[#0B0D11] sm:text-2xl">
            {title}
          </h1>
          <p className="text-xs text-neutral-500">
            {subtitle} · Sesión: {user.email}
          </p>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>

      <AdminNav />

      {children}
    </div>
  );
}
