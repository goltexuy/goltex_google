"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { getAuthHeaders } from "@/lib/firebase/store-api";
import { useStore } from "@/context/StoreProvider";
import {
  CATEGORY_LABELS,
  type JerseyVersion,
  type Product,
  type ProductCategory,
  type ProductSpec,
  type ProductVariant,
} from "@/types/store";

const CURATED_GALLERY = [
  "/catalog/uruguay-2026/01.webp",
  "/catalog/penarol-curcc-2026-aniversario-1891/01.webp",
  "/catalog/nacional-2026/01.webp",
  "/catalog/argentina-2026-messi-10/01.webp",
  "/catalog/real-madrid-2026-valverde-8/01.webp",
  "/catalog/manchester-united-1993-1995-cantona-7/01.webp",
  "/catalog/barcelona-2011-messi-10/01.webp",
  "/catalog/brasil-1994-romario-11/01.webp",
];

async function compressImageToDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const maxDim = 820;
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No pudimos procesar la imagen.");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);

  let dataUrl = canvas.toDataURL("image/webp", 0.78);
  if (!dataUrl.startsWith("data:image/webp") || dataUrl.length > 260000) {
    dataUrl = canvas.toDataURL("image/jpeg", 0.72);
  }
  if (dataUrl.length > 300000) {
    throw new Error(
      "La imagen sigue siendo muy pesada después de comprimir. Probá con otra más liviana."
    );
  }
  return dataUrl;
}

export function AdminProductForm({ initial }: { initial?: Product }) {
  const router = useRouter();
  const { refreshProducts } = useStore();

  const [title, setTitle] = useState(initial?.title || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [category, setCategory] = useState<ProductCategory>(
    initial?.category || "futbol-uruguayo"
  );
  const [subcategory, setSubcategory] = useState(
    initial?.subcategory || "Fútbol Uruguayo"
  );
  const [brand, setBrand] = useState(initial?.brand || "Adidas");
  const [team, setTeam] = useState(initial?.team || "");
  const [season, setSeason] = useState(initial?.season || "2026");
  const [version, setVersion] = useState<JerseyVersion>(
    initial?.version || "Hincha (Stadium)"
  );
  const [price, setPrice] = useState(
    initial !== undefined ? String(initial.price) : "2200"
  );
  const [costPrice, setCostPrice] = useState(
    initial?.costPrice !== undefined ? String(initial.costPrice) : "0"
  );
  const [originalPrice, setOriginalPrice] = useState(
    initial?.originalPrice ? String(initial.originalPrice) : ""
  );
  const [installments, setInstallments] = useState(
    String(initial?.installments || 12)
  );
  const [isFullShipping, setIsFullShipping] = useState(
    initial?.isFullShipping ?? true
  );
  const [freeShipping, setFreeShipping] = useState(
    initial?.freeShipping ?? false
  );
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [status, setStatus] = useState<"active" | "archived">(
    initial?.status || "active"
  );
  const [images, setImages] = useState<string[]>(
    initial ? initial.images : [CURATED_GALLERY[0]]
  );
  const [urlInput, setUrlInput] = useState("");
  const [variants, setVariants] = useState<ProductVariant[]>(
    initial?.variants?.length
      ? initial.variants
      : [
          { size: "M", stock: 4, sku: "GX-M-01" },
          { size: "L", stock: 4, sku: "GX-L-01" },
          { size: "XL", stock: 4, sku: "GX-XL-01" },
        ]
  );
  const [specs, setSpecs] = useState<ProductSpec[]>(
    initial?.specs?.length
      ? initial.specs
      : [{ label: "Material", value: "Poliéster deportivo" }]
  );
  const [saving, setSaving] = useState(false);

  const handleAddUrlImage = () => {
    const trimmed = urlInput.trim();
    if (!trimmed.startsWith("https://")) {
      toast.error("La URL externa debe comenzar con https://");
      return;
    }
    if (images.length >= 6) {
      toast.error("Máximo 6 imágenes por producto.");
      return;
    }
    setImages((prev) => [...prev, trimmed]);
    setUrlInput("");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (images.length >= 6) {
      toast.error("Máximo 6 imágenes por producto.");
      return;
    }
    try {
      const compressed = await compressImageToDataUrl(file);
      setImages((prev) => [...prev, compressed]);
      toast.success("Imagen comprimida y agregada.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Error al cargar la imagen."
      );
    } finally {
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      toast.error("Ingresá un precio válido (0 para 'Consultar precio').");
      return;
    }
    const cleanVariants = variants.map((v) => ({
      size: v.size.trim(),
      stock: Math.max(0, Math.round(Number(v.stock) || 0)),
      sku: v.sku.trim(),
    }));
    if (
      cleanVariants.length === 0 ||
      cleanVariants.some((v) => !v.size || !v.sku)
    ) {
      toast.error("Cada talle debe tener nombre de talle y SKU completos.");
      return;
    }

    setSaving(true);
    try {
      const headers = await getAuthHeaders();
      const payload = {
        title: title.trim(),
        description: description.trim(),
        category,
        subcategory: subcategory.trim(),
        brand: brand.trim(),
        team: team.trim() || undefined,
        season: season.trim() || undefined,
        version,
        price: Math.round(numericPrice),
        costPrice: Math.max(0, Math.round(Number(costPrice) || 0)),
        originalPrice: originalPrice ? Math.round(Number(originalPrice)) : null,
        installments: Number(installments),
        isFullShipping,
        freeShipping,
        featured,
        status,
        images,
        variants: cleanVariants,
        specs: specs
          .filter((s) => s.label.trim() && s.value.trim())
          .map((s) => ({ label: s.label.trim(), value: s.value.trim() })),
      };

      const endpoint = initial
        ? `/api/admin/products/${initial.id}`
        : "/api/admin/products";
      const method = initial ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...headers,
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(data.error || "No pudimos guardar el producto.");
        return;
      }
      await refreshProducts();
      toast.success(initial ? "Camiseta actualizada." : "Camiseta publicada.");
      router.push("/admin");
    } catch {
      toast.error("Error de red al guardar el producto.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-black/[0.06] bg-white p-6 shadow-float"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-neutral-700">
            Nombre de la camiseta
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm outline-none focus:border-[#0077C2]"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-neutral-700">
            Colección
          </label>
          <select
            value={category}
            onChange={(e) => {
              const nextCat = e.target.value as ProductCategory;
              setCategory(nextCat);
              setSubcategory(CATEGORY_LABELS[nextCat]);
            }}
            className="h-10 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm"
          >
            {(Object.keys(CATEGORY_LABELS) as ProductCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-neutral-700">
            Versión
          </label>
          <select
            value={version}
            onChange={(e) => setVersion(e.target.value as JerseyVersion)}
            className="h-10 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm"
          >
            <option value="Hincha (Stadium)">Hincha (Stadium)</option>
            <option value="Jugador (Authentic)">Jugador (Authentic)</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-neutral-700">
            Equipo / Selección
          </label>
          <input
            type="text"
            value={team}
            onChange={(e) => setTeam(e.target.value)}
            placeholder="Ej. Uruguay, Peñarol, Real Madrid"
            className="h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-neutral-700">
            Temporada
          </label>
          <input
            type="text"
            value={season}
            onChange={(e) => setSeason(e.target.value)}
            placeholder="Ej. 2026 o 1993/1995"
            className="h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-neutral-700">
            Marca
          </label>
          <input
            type="text"
            required
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-neutral-700">
            Estado en catálogo
          </label>
          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as "active" | "archived")
            }
            className="h-10 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm"
          >
            <option value="active">Activa en tienda</option>
            <option value="archived">Pausada / Archivada</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-neutral-700">
            Precio actual ($U · 0 = Consultar precio)
          </label>
          <input
            type="number"
            required
            min={0}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-neutral-700">
            Costo de mercadería ($U, uso interno)
          </label>
          <input
            type="number"
            min={0}
            value={costPrice}
            onChange={(e) => setCostPrice(e.target.value)}
            className="h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-neutral-700">
            Precio anterior tachado ($U, opcional)
          </label>
          <input
            type="number"
            min={0}
            value={originalPrice}
            onChange={(e) => setOriginalPrice(e.target.value)}
            placeholder="Dejar vacío si no tiene descuento"
            className="h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-neutral-700">
            Cuotas sin recargo (máx. 12)
          </label>
          <input
            type="number"
            min={1}
            max={12}
            value={installments}
            onChange={(e) => setInstallments(e.target.value)}
            className="h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-5 pt-4 text-sm">
          <label className="flex items-center gap-2 font-medium">
            <input
              type="checkbox"
              checked={isFullShipping}
              onChange={(e) => setIsFullShipping(e.target.checked)}
              className="size-4 accent-[#0B0D11]"
            />
            Entrega inmediata (Montevideo)
          </label>
          <label className="flex items-center gap-2 font-medium">
            <input
              type="checkbox"
              checked={freeShipping}
              onChange={(e) => setFreeShipping(e.target.checked)}
              className="size-4 accent-[#0B0D11]"
            />
            Envío sin costo
          </label>
          <label className="flex items-center gap-2 font-medium">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="size-4 accent-[#0077C2]"
            />
            Destacada
          </label>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-neutral-700">
            Descripción
          </label>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-neutral-300 p-3 text-sm outline-none focus:border-[#0077C2]"
          />
        </div>
      </div>

      {/* Images Section */}
      <div className="space-y-3 border-t border-black/[0.06] pt-5">
        <h2 className="font-display text-sm font-bold text-[#0B0D11]">
          Fotos de la camiseta (máximo 6 · opcional si usa silueta visual)
        </h2>

        <div className="flex flex-wrap gap-3">
          {images.map((img, idx) => (
            <div
              key={idx}
              className="relative size-20 overflow-hidden rounded-xl border border-black/[0.08] bg-[#F3F5F8] p-1.5"
            >
              <img
                src={img}
                alt={`Imagen ${idx + 1}`}
                className="h-full w-full object-contain"
              />
              <button
                type="button"
                onClick={() =>
                  setImages((prev) => prev.filter((_, i) => i !== idx))
                }
                className="absolute right-1 top-1 rounded-full bg-red-600 p-0.5 text-white"
                aria-label="Quitar imagen"
              >
                <Trash2 className="size-3" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="flex gap-2">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Pegar URL HTTPS de imagen..."
              className="h-9 flex-1 rounded-xl border border-neutral-300 px-3 text-xs"
            />
            <button
              type="button"
              onClick={handleAddUrlImage}
              className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#0B0D11] px-3 text-xs font-bold text-[#0B0D11] hover:bg-neutral-100"
            >
              <ImagePlus className="size-3.5 text-[#0077C2]" />
              Agregar URL
            </button>
          </div>

          <label className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-400 bg-[#FAFAFB] px-3 text-xs font-semibold text-neutral-700 hover:bg-neutral-100">
            <Upload className="size-3.5 text-[#0077C2]" />
            <span>Subir foto desde tu PC (compresión automática)</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => void handleFileUpload(e)}
              className="sr-only"
            />
          </label>
        </div>

        <div>
          <p className="mb-1.5 text-xs font-medium text-neutral-500">
            O elegí fotos reales del catálogo GOLTEX.uy:
          </p>
          <div className="flex flex-wrap gap-2">
            {CURATED_GALLERY.map((path) => (
              <button
                key={path}
                type="button"
                onClick={() => {
                  if (images.includes(path) || images.length >= 6) return;
                  setImages((prev) => [...prev, path]);
                }}
                className="size-12 overflow-hidden rounded-lg border border-black/[0.08] bg-[#F3F5F8] p-1 hover:border-[#0077C2]"
              >
                <img
                  src={path}
                  alt={path}
                  className="h-full w-full object-contain"
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Variants */}
      <div className="space-y-3 border-t border-black/[0.06] pt-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-bold text-[#0B0D11]">
            Talles y stock
          </h2>
          <button
            type="button"
            onClick={() =>
              setVariants((prev) => [
                ...prev,
                { size: "XXL", stock: 2, sku: `GX-${prev.length + 1}` },
              ])
            }
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0077C2]"
          >
            <Plus className="size-3.5" />
            Agregar talle
          </button>
        </div>
        <div className="space-y-2">
          {variants.map((v, idx) => (
            <div key={idx} className="grid grid-cols-[1fr_1fr_1.2fr_auto] gap-2">
              <input
                type="text"
                value={v.size}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, size: e.target.value } : item
                    )
                  )
                }
                placeholder="Talle (S, M, L, XL, XXL)"
                className="h-9 rounded-xl border border-neutral-300 px-2.5 text-xs"
              />
              <input
                type="number"
                min={0}
                value={v.stock}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((item, i) =>
                      i === idx
                        ? { ...item, stock: Number(e.target.value) }
                        : item
                    )
                  )
                }
                placeholder="Stock"
                className="h-9 rounded-xl border border-neutral-300 px-2.5 text-xs"
              />
              <input
                type="text"
                value={v.sku}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, sku: e.target.value } : item
                    )
                  )
                }
                placeholder="SKU"
                className="h-9 rounded-xl border border-neutral-300 px-2.5 text-xs"
              />
              {variants.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setVariants((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="px-2 text-red-600"
                >
                  <Trash2 className="size-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Specs */}
      <div className="space-y-3 border-t border-black/[0.06] pt-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-bold text-[#0B0D11]">
            Especificaciones técnicas
          </h2>
          <button
            type="button"
            onClick={() =>
              setSpecs((prev) => [...prev, { label: "", value: "" }])
            }
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0077C2]"
          >
            <Plus className="size-3.5" />
            Agregar ficha
          </button>
        </div>
        <div className="space-y-2">
          {specs.map((sp, idx) => (
            <div key={idx} className="grid grid-cols-[1fr_1.5fr_auto] gap-2">
              <input
                type="text"
                value={sp.label}
                onChange={(e) =>
                  setSpecs((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, label: e.target.value } : item
                    )
                  )
                }
                placeholder="Atributo (ej. Dorsal)"
                className="h-9 rounded-xl border border-neutral-300 px-2.5 text-xs"
              />
              <input
                type="text"
                value={sp.value}
                onChange={(e) =>
                  setSpecs((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, value: e.target.value } : item
                    )
                  )
                }
                placeholder="Valor (ej. Messi #10)"
                className="h-9 rounded-xl border border-neutral-300 px-2.5 text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  setSpecs((prev) => prev.filter((_, i) => i !== idx))
                }
                className="px-2 text-red-600"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t border-black/[0.06] pt-4">
        <button
          type="button"
          onClick={() => router.push("/admin")}
          className="rounded-xl border border-neutral-300 px-4 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={saving}
          className="press rounded-xl bg-[#0B0D11] px-6 py-2.5 text-sm font-bold text-white hover:bg-neutral-800 disabled:opacity-60"
        >
          {saving
            ? "Guardando..."
            : initial
            ? "Guardar cambios"
            : "Publicar camiseta"}
        </button>
      </div>
    </form>
  );
}
