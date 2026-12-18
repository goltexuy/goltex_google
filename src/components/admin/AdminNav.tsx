"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  ClipboardList,
  Megaphone,
  Package,
  ReceiptText,
  Sparkles,
} from "lucide-react";

const ADMIN_TABS = [
  { href: "/admin", label: "Catálogo y Pedidos", icon: Package },
  { href: "/admin/dashboard", label: "Dashboard Dueño", icon: BarChart3 },
  { href: "/admin/ventas", label: "Ventas Multicanal", icon: ReceiptText },
  { href: "/admin/articulos", label: "Lista Rápida", icon: ClipboardList },
  { href: "/admin/campanas", label: "Banners y Sorteos", icon: Megaphone },
  { href: "/admin/instagram-ai", label: "Análisis Instagram", icon: Sparkles },
];

export function AdminNav() {
  const pathname = usePathname() || "/admin";

  return (
    <nav
      aria-label="Módulos del panel administrador"
      className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-black/[0.06] bg-white p-1.5 shadow-float"
    >
      {ADMIN_TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive =
          tab.href === "/admin"
            ? pathname === "/admin" || pathname.startsWith("/admin/products")
            : pathname.startsWith(tab.href);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
              isActive
                ? "bg-[#0B0D11] text-[#24B3F0] shadow-sm"
                : "text-neutral-600 hover:bg-[#F3F5F8] hover:text-[#0B0D11]"
            }`}
          >
            <Icon className="size-4 shrink-0" />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
