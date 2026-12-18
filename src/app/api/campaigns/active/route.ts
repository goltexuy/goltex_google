import { NextResponse } from "next/server";
import {
  listActiveHeroBannersServer,
  listActiveSiteCampaignsServer,
} from "@/lib/campaigns/server-campaigns";

export const dynamic = "force-dynamic";

export async function GET() {
  const [banners, campaigns] = await Promise.all([
    listActiveHeroBannersServer(),
    listActiveSiteCampaignsServer(),
  ]);
  return NextResponse.json({ banners, campaigns });
}
