"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { JerseyVisual } from "@/components/store/JerseyVisual";
import type { Product } from "@/types/store";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

interface ProductGalleryProps {
  product: Product;
  activeView: "front" | "back";
  onChangeView: (view: "front" | "back") => void;
  customName: string;
  customNumber: string;
}

type GallerySlide =
  | { type: "photo"; url: string }
  | { type: "front-fallback" }
  | { type: "back" };

export function ProductGallery({
  product,
  activeView,
  onChangeView,
  customName,
  customNumber,
}: ProductGalleryProps) {
  const photos = useMemo(
    () =>
      Array.from(
        new Set(
          (product.images || [])
            .map((url) => (url || "").trim())
            .filter(Boolean)
        )
      ),
    [product.images]
  );

  const slides = useMemo<GallerySlide[]>(() => {
    const items: GallerySlide[] =
      photos.length > 0
        ? photos.map((url) => ({ type: "photo", url }))
        : [{ type: "front-fallback" }];
    items.push({ type: "back" });
    return items;
  }, [photos]);

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const backSlideIndex = slides.length - 1;

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    const idx = emblaApi.selectedScrollSnap();
    setSelectedIndex(idx);
    onChangeView(idx === backSlideIndex ? "back" : "front");
  }, [emblaApi, backSlideIndex, onChangeView]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  useEffect(() => {
    if (!emblaApi) return;
    if (activeView === "back" && selectedIndex !== backSlideIndex) {
      emblaApi.scrollTo(backSlideIndex);
    } else if (activeView === "front" && selectedIndex === backSlideIndex) {
      emblaApi.scrollTo(0);
    }
  }, [activeView, backSlideIndex, emblaApi, selectedIndex]);

  useEffect(() => {
    setSelectedIndex(0);
    emblaApi?.scrollTo(0, true);
  }, [product.id, emblaApi]);

  const activeSlide = slides[selectedIndex] ?? slides[0];

  return (
    <>
      <div className="flex flex-col-reverse gap-3.5 sm:flex-row">
        {/* Thumbnails */}
        <div className="no-scrollbar flex shrink-0 gap-2.5 overflow-x-auto sm:flex-col sm:overflow-visible">
          {slides.map((slide, idx) => {
            const isSelected = selectedIndex === idx;
            return (
              <button
                key={slide.type === "photo" ? slide.url : slide.type}
                type="button"
                onClick={() => emblaApi?.scrollTo(idx)}
                className={`relative size-16 shrink-0 overflow-hidden rounded-xl border-2 bg-[#F3F5F8] transition ${
                  isSelected
                    ? "border-[#0077C2] ring-2 ring-[#24B3F0]/25"
                    : "border-black/[0.08] opacity-80 hover:border-neutral-400 hover:opacity-100"
                }`}
                aria-label={
                  slide.type === "back"
                    ? "Vista previa de espalda y dorsal"
                    : `Ver imagen ${idx + 1} de ${product.title}`
                }
              >
                {slide.type === "photo" ? (
                  <img
                    src={slide.url}
                    alt={`${product.title} vista ${idx + 1}`}
                    className="h-full w-full object-contain p-1"
                  />
                ) : slide.type === "front-fallback" ? (
                  <JerseyVisual product={product} imgClassName="p-1" />
                ) : (
                  <JerseyVisual
                    product={product}
                    showBackPreview
                    customName={customName}
                    customNumber={customNumber}
                  />
                )}
                {slide.type === "back" && (
                  <span className="absolute inset-x-0 bottom-0 bg-[#0B0D11]/85 py-0.5 text-center text-[9px] font-bold uppercase tracking-wide text-[#24B3F0]">
                    Dorso
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Embla Main Viewport */}
        <div className="group relative aspect-[4/3] flex-1 overflow-hidden rounded-2xl border border-black/[0.06] bg-[#F3F5F8]">
          <div
            ref={emblaRef}
            className="h-full w-full cursor-grab overflow-hidden active:cursor-grabbing"
          >
            <div className="flex h-full">
              {slides.map((slide, idx) => (
                <div
                  key={
                    slide.type === "photo"
                      ? `main-${slide.url}`
                      : `main-${slide.type}-${idx}`
                  }
                  className="relative h-full min-w-0 flex-[0_0_100%]"
                >
                  {slide.type === "photo" ? (
                    <img
                      src={slide.url}
                      alt={product.title}
                      className="h-full w-full select-none object-contain p-4"
                      draggable={false}
                    />
                  ) : (
                    <JerseyVisual
                      product={product}
                      showBackPreview={slide.type === "back"}
                      customName={customName}
                      customNumber={customNumber}
                      priority={idx === 0}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {product.discountPercent > 0 && (
            <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-[#0B0D11] px-3 py-1 font-display text-xs font-bold text-white">
              -{product.discountPercent}% OFF
            </span>
          )}

          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => emblaApi?.scrollPrev()}
                disabled={selectedIndex === 0}
                aria-label="Imagen anterior"
                className="absolute left-2.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-[#0B0D11] shadow-md transition hover:bg-white disabled:opacity-0"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => emblaApi?.scrollNext()}
                disabled={selectedIndex === slides.length - 1}
                aria-label="Siguiente imagen"
                className="absolute right-2.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-[#0B0D11] shadow-md transition hover:bg-white disabled:opacity-0"
              >
                <ChevronRight className="size-4" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Ampliar imagen"
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-xl border border-black/[0.08] bg-white/95 px-3 py-1.5 text-xs font-bold text-[#0B0D11] shadow-sm transition hover:bg-white"
          >
            <Maximize2 className="size-3.5 text-[#0077C2]" />
            Ampliar
          </button>
        </div>
      </div>

      {/* Fullscreen Lightbox Dialog */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="sm:max-w-[760px]">
          <DialogTitle className="font-display text-base font-bold text-[#0B0D11]">
            {product.title}
          </DialogTitle>
          <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl bg-[#F3F5F8] p-4">
            {activeSlide.type === "photo" ? (
              <img
                src={activeSlide.url}
                alt={product.title}
                className="h-full w-full object-contain"
              />
            ) : (
              <JerseyVisual
                product={product}
                showBackPreview={activeSlide.type === "back"}
                customName={customName}
                customNumber={customNumber}
                priority
              />
            )}
          </div>
          {slides.length > 1 && (
            <div className="flex items-center justify-center gap-2 pt-1">
              {slides.map((slide, idx) => (
                <button
                  key={`lb-${idx}`}
                  type="button"
                  onClick={() => emblaApi?.scrollTo(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === selectedIndex
                      ? "w-7 bg-[#0077C2]"
                      : "w-2 bg-neutral-300 hover:bg-neutral-400"
                  }`}
                  aria-label={`Ver vista ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
