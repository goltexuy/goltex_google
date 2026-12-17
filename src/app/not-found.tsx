import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[700px] px-4 py-16 text-center">
      <div className="rounded-2xl border border-black/[0.07] bg-white p-8 shadow-float">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#F3F5F8] text-[#0077C2]">
          <SearchX className="size-7" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-[#0B0D11]">
          No encontramos esa página
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          Es posible que la página o producto haya cambiado o que el enlace ya no esté disponible.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="press rounded-xl bg-[#0B0D11] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-neutral-800"
          >
            Ir al inicio
          </Link>
          <Link
            href="/products"
            className="press rounded-xl border border-neutral-300 px-5 py-2.5 text-sm font-bold text-[#0B0D11] transition hover:bg-neutral-50"
          >
            Ver catálogo
          </Link>
        </div>
      </div>
    </div>
  );
}
