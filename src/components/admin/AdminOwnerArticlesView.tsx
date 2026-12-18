"use client";

import React, { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  ClipboardList,
  Download,
  Edit3,
  FileSpreadsheet,
  FilterX,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/context/StoreProvider";
import { getAuthHeaders } from "@/lib/firebase/store-api";
import { formatUYU } from "@/lib/uruguay/shipping";
import { AdminPageShell } from "@/components/admin/AdminPageShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { OwnerArticle } from "@/types/store";

interface EnrichedOwnerArticle extends OwnerArticle {
  inStore: boolean;
  matchedProduct: {
    id: string;
    title: string;
    price: number;
    slug: string;
    category: string;
  } | null;
}

interface MissingStoreProduct {
  id: string;
  title: string;
  team: string;
  price: number;
}

type StatusFilter = "todos" | "activos" | "inactivos";
type WebFilter = "todos" | "en-web" | "faltan";
type CostFilter = "todos" | "con-costo" | "sin-costo";

export function AdminOwnerArticlesView() {
  const { isAdmin } = useStore();
  const [articles, setArticles] = useState<EnrichedOwnerArticle[]>([]);
  const [storeProductsCount, setStoreProductsCount] = useState(0);
  const [missingInOwnerList, setMissingInOwnerList] = useState<MissingStoreProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);

  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newCostPrice, setNewCostPrice] = useState("");
  const [savingNew, setSavingNew] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editCostPrice, setEditCostPrice] = useState("");

  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("todos");
  const [webFilter, setWebFilter] = useState<WebFilter>("todos");
  const [costFilter, setCostFilter] = useState<CostFilter>("todos");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);

  const loadArticles = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/owner-articles", {
        headers,
        cache: "no-store",
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        articles?: EnrichedOwnerArticle[];
        storeProductsCount?: number;
        missingInOwnerList?: MissingStoreProduct[];
      };
      if (res.ok && data.ok) {
        setArticles(data.articles || []);
        setStoreProductsCount(data.storeProductsCount ?? 0);
        setMissingInOwnerList(data.missingInOwnerList || []);
      }
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadArticles();
  }, [loadArticles]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setSavingNew(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/owner-articles", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({
          name: newName.trim(),
          price: Math.max(0, Math.round(Number(newPrice) || 0)),
          costPrice: Math.max(0, Math.round(Number(newCostPrice) || 0)),
          isActive: true,
        }),
      });
      if (!res.ok) {
        toast.error("No pudimos agregar el artículo.");
        return;
      }
      setNewName("");
      setNewPrice("");
      setNewCostPrice("");
      toast.success("Artículo agregado a la lista rápida.");
      await loadArticles();
    } finally {
      setSavingNew(false);
    }
  };

  const handleImportFromStore = async () => {
    setImporting(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/owner-articles", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({ action: "import_from_store" }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
      };
      if (res.ok && data.ok) {
        toast.success(data.message || "Catálogo importado.");
        await loadArticles();
      } else {
        toast.error(data.message || "No pudimos importar.");
      }
    } finally {
      setImporting(false);
    }
  };

  const startEdit = (row: EnrichedOwnerArticle) => {
    setEditingId(row.id);
    setEditName(row.name);
    setEditPrice(String(row.price));
    setEditCostPrice(String(row.costPrice));
  };

  const handleSaveEdit = async (id: string) => {
    const headers = await getAuthHeaders();
    const res = await fetch(`/api/admin/owner-articles/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify({
        name: editName.trim(),
        price: Math.max(0, Math.round(Number(editPrice) || 0)),
        costPrice: Math.max(0, Math.round(Number(editCostPrice) || 0)),
      }),
    });
    if (res.ok) {
      setEditingId(null);
      toast.success("Cambios guardados.");
      await loadArticles();
    } else {
      toast.error("No pudimos actualizar.");
    }
  };

  const handleDelete = async (id: string) => {
    const headers = await getAuthHeaders();
    const res = await fetch(`/api/admin/owner-articles/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers,
    });
    if (res.ok) {
      toast.success("Artículo quitado.");
      await loadArticles();
    }
  };

  const handleBulkStatus = async (isActive: boolean) => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    setBulkBusy(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/owner-articles", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({ ids, isActive }),
      });
      if (res.ok) {
        setSelectedIds(new Set());
        toast.success(`${ids.length} artículos actualizados.`);
        await loadArticles();
      }
    } finally {
      setBulkBusy(false);
    }
  };

  const filtered = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return articles.filter((a) => {
      if (statusFilter === "activos" && !a.isActive) return false;
      if (statusFilter === "inactivos" && a.isActive) return false;
      if (webFilter === "en-web" && !a.inStore) return false;
      if (webFilter === "faltan" && a.inStore) return false;
      if (costFilter === "con-costo" && a.costPrice <= 0) return false;
      if (costFilter === "sin-costo" && a.costPrice > 0) return false;
      if (q && !a.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [articles, deferredSearch, statusFilter, webFilter, costFilter]);

  const handleExportCsv = () => {
    const header = "Nombre,Precio_UYU,Costo_UYU,Margen_Pct,Activo,En_Web";
    const lines = filtered.map((r) => {
      const margin =
        r.price > 0 && r.costPrice > 0
          ? Math.round(((r.price - r.costPrice) / r.price) * 100)
          : 0;
      const safeName = `"${r.name.replace(/"/g, '""')}"`;
      return `${safeName},${r.price},${r.costPrice},${margin},${r.isActive ? "SI" : "NO"},${
        r.inStore ? "SI" : "NO"
      }`;
    });
    const blob = new Blob([[header, ...lines].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "goltex-lista-rapida.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminPageShell
      title="Lista Rápida del Dueño y Márgenes"
      subtitle={`Control de precios, costos, márgenes y cruce automático contra los ${storeProductsCount} modelos publicados en la tienda`}
      actions={
        <>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
          >
            <Download className="size-4" />
            Exportar CSV
          </Button>
          <Button
            type="button"
            variant="celeste"
            size="sm"
            disabled={importing}
            onClick={() => void handleImportFromStore()}
          >
            {importing ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <FileSpreadsheet className="size-4" />
            )}
            Importar faltantes de la web ({missingInOwnerList.length})
          </Button>
        </>
      }
    >
      {/* Quick Add Form */}
      <Card>
        <CardContent className="pt-5">
          <form
            onSubmit={handleAdd}
            className="grid items-end gap-3 sm:grid-cols-12"
          >
            <div className="sm:col-span-5">
              <label className="mb-1 block text-xs font-semibold text-neutral-600">
                Nombre del artículo
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ej. Peñarol 2026 Versión Jugador"
                className="h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-[#0077C2]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-neutral-600">
                Venta ($U)
              </label>
              <input
                type="number"
                min={0}
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="2200"
                className="h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-neutral-600">
                Costo ($U)
              </label>
              <input
                type="number"
                min={0}
                value={newCostPrice}
                onChange={(e) => setNewCostPrice(e.target.value)}
                placeholder="1100"
                className="h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-3">
              <Button
                type="submit"
                variant="ink"
                disabled={savingNew}
                className="w-full"
              >
                <Plus className="size-4 text-[#24B3F0]" />
                {savingNew ? "Agregando..." : "Agregar a lista"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Filters & Bulk Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[0.06] bg-white p-4 shadow-float">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 size-3.5 text-neutral-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar artículo..."
              className="h-9 rounded-xl border border-neutral-200 pl-8 pr-3 text-xs outline-none focus:border-[#0077C2]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="h-9 rounded-xl border border-neutral-200 bg-white px-2.5 text-xs font-semibold"
          >
            <option value="todos">Estado: Todos</option>
            <option value="activos">Solo activos</option>
            <option value="inactivos">Solo inactivos</option>
          </select>
          <select
            value={webFilter}
            onChange={(e) => setWebFilter(e.target.value as WebFilter)}
            className="h-9 rounded-xl border border-neutral-200 bg-white px-2.5 text-xs font-semibold"
          >
            <option value="todos">Cruce Web: Todos</option>
            <option value="en-web">En la web</option>
            <option value="faltan">Sin publicar</option>
          </select>
          <select
            value={costFilter}
            onChange={(e) => setCostFilter(e.target.value as CostFilter)}
            className="h-9 rounded-xl border border-neutral-200 bg-white px-2.5 text-xs font-semibold"
          >
            <option value="todos">Costo: Todos</option>
            <option value="con-costo">Con costo</option>
            <option value="sin-costo">Falta costo</option>
          </select>
          {(search ||
            statusFilter !== "todos" ||
            webFilter !== "todos" ||
            costFilter !== "todos") && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch("");
                setStatusFilter("todos");
                setWebFilter("todos");
                setCostFilter("todos");
              }}
            >
              <FilterX className="size-3.5" />
              Limpiar
            </Button>
          )}
        </div>

        {selectedIds.size > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#0077C2]">
              {selectedIds.size} seleccionados
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={bulkBusy}
              onClick={() => void handleBulkStatus(true)}
            >
              Activar
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={bulkBusy}
              onClick={() => void handleBulkStatus(false)}
            >
              Desactivar
            </Button>
          </div>
        )}
      </div>

      {/* Spreadsheet Table */}
      <div className="overflow-x-auto rounded-2xl border border-black/[0.06] bg-white shadow-float">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-neutral-500">
            <Loader2 className="size-4 animate-spin text-[#0077C2]" />
            Cargando lista rápida...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-neutral-500">
            <ClipboardList className="mx-auto mb-2 size-8 text-neutral-300" />
            Tu lista rápida está vacía. Tocá &ldquo;Importar faltantes de la web&rdquo; para traer los {storeProductsCount} modelos del catálogo.
          </div>
        ) : (
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-black/[0.06] bg-[#FAFAFB] text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="w-9 px-3 py-3">
                  <input
                    type="checkbox"
                    checked={
                      filtered.length > 0 &&
                      filtered.every((r) => selectedIds.has(r.id))
                    }
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedIds(new Set(filtered.map((r) => r.id)));
                      } else {
                        setSelectedIds(new Set());
                      }
                    }}
                    className="size-4 accent-[#0B0D11]"
                    aria-label="Seleccionar todos"
                  />
                </th>
                <th className="px-4 py-3">Artículo</th>
                <th className="px-4 py-3">Precio Venta</th>
                <th className="px-4 py-3">Costo</th>
                <th className="px-4 py-3">Margen</th>
                <th className="px-4 py-3">Estado Web</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05]">
              {filtered.map((row) => {
                const isEditing = editingId === row.id;
                const marginPct =
                  row.price > 0 && row.costPrice > 0
                    ? Math.round(((row.price - row.costPrice) / row.price) * 100)
                    : null;

                return (
                  <tr key={row.id} className="hover:bg-[#FAFAFB]">
                    <td className="px-3 py-2.5">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(row.id)}
                        onChange={(e) => {
                          setSelectedIds((prev) => {
                            const next = new Set(prev);
                            if (e.target.checked) next.add(row.id);
                            else next.delete(row.id);
                            return next;
                          });
                        }}
                        className="size-4 accent-[#0B0D11]"
                      />
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-[#0B0D11]">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="h-8 w-full rounded-lg border border-[#0077C2] px-2 text-xs"
                        />
                      ) : (
                        <span className={!row.isActive ? "line-through text-neutral-400" : ""}>
                          {row.name}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 tabular">
                      {isEditing ? (
                        <input
                          type="number"
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          className="h-8 w-24 rounded-lg border border-[#0077C2] px-2 text-xs"
                        />
                      ) : (
                        formatUYU(row.price)
                      )}
                    </td>
                    <td className="px-4 py-2.5 tabular">
                      {isEditing ? (
                        <input
                          type="number"
                          value={editCostPrice}
                          onChange={(e) => setEditCostPrice(e.target.value)}
                          className="h-8 w-24 rounded-lg border border-[#0077C2] px-2 text-xs"
                        />
                      ) : row.costPrice > 0 ? (
                        formatUYU(row.costPrice)
                      ) : (
                        <span className="text-xs text-neutral-400">Sin costo</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 tabular">
                      {marginPct !== null ? (
                        <Badge variant={marginPct >= 30 ? "success" : "warning"}>
                          {marginPct}% ({formatUYU(row.price - row.costPrice)})
                        </Badge>
                      ) : (
                        <span className="text-xs text-neutral-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      {row.matchedProduct ? (
                        <Link
                          href={`/${row.matchedProduct.category}/${row.matchedProduct.slug}`}
                          className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-[#0E9F6E] hover:underline"
                        >
                          <CheckCircle2 className="size-3" />
                          En tienda
                        </Link>
                      ) : (
                        <Badge variant="outline">Solo lista</Badge>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {isEditing ? (
                          <>
                            <button
                              type="button"
                              onClick={() => void handleSaveEdit(row.id)}
                              className="rounded-lg bg-[#0E9F6E] p-1.5 text-white"
                              title="Guardar"
                            >
                              <Check className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="rounded-lg border border-neutral-200 p-1.5 text-neutral-600"
                              title="Cancelar"
                            >
                              <X className="size-3.5" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => startEdit(row)}
                              className="rounded-lg border border-neutral-200 p-1.5 text-neutral-700 hover:bg-neutral-100"
                              title="Editar inline"
                            >
                              <Edit3 className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDelete(row.id)}
                              className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                              title="Quitar"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </AdminPageShell>
  );
}
