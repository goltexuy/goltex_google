import React, { Suspense } from "react";
import { HomeClient } from "@/components/home/HomeClient";
import { listActiveHeroBannersServer } from "@/lib/campaigns/server-campaigns";
import { Skeleton } from "@/components/ui/skeleton";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initialBanners = await listActiveHeroBannersServer().catch(() => []);

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1240px] space-y-6 px-4 py-8 sm:px-5">
          <Skeleton className="h-[360px] w-full rounded-2xl" />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Skeleton className="h-72 w-full rounded-2xl" />
            <Skeleton className="h-72 w-full rounded-2xl" />
            <Skeleton className="h-72 w-full rounded-2xl" />
            <Skeleton className="h-72 w-full rounded-2xl" />
          </div>
        </div>
      }
    >
      <HomeClient initialBanners={initialBanners} />
    </Suspense>
  );
}
