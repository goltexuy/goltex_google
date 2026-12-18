import { NextResponse } from "next/server";
import { adminDb, requireAdmin } from "@/lib/firebase/admin";
import {
  ensureCatalogSeeded,
  getProductCostsMapServer,
} from "@/lib/catalog/server-catalog";
import { formatUYU } from "@/lib/uruguay/shipping";
import type { ManualSale, Order, Product, SocialMetric } from "@/types/store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const authResult = await requireAdmin(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { ok: false, error: authResult.error },
      { status: authResult.status }
    );
  }

  try {
    await ensureCatalogSeeded();
    const [manualSnap, ordersSnap, productsSnap, socialSnap, productCostMap] =
      await Promise.all([
        adminDb.collection("manual_sales").get(),
        adminDb.collection("orders").get(),
        adminDb.collection("products").get(),
        adminDb.collection("social_metrics").get(),
        getProductCostsMapServer(),
      ]);

    const manualSales = manualSnap.docs
      .map((d) => d.data() as ManualSale)
      .filter((s) => s.status !== "Cancelada");
    const webOrders = ordersSnap.docs.map((d) => d.data() as Order);
    const products = productsSnap.docs.map((d) => d.data() as Product);
    const socialMetrics = socialSnap.docs
      .map((d) => d.data() as SocialMetric)
      .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));

    const productTeamMap = new Map<string, string>();
    for (const p of products) {
      productTeamMap.set(p.id, p.team || "GOLTEX.uy");
    }

    type UnifiedRow = {
      channel: string;
      department: string;
      revenue: number;
      cost: number;
      shipping: number;
      profit: number;
      units: number;
      items: {
        title: string;
        team: string;
        quantity: number;
        revenue: number;
        cost: number;
      }[];
    };

    const unified: UnifiedRow[] = [];

    for (const s of manualSales) {
      const units = s.items.reduce((acc, it) => acc + it.quantity, 0);
      unified.push({
        channel: s.salesChannel,
        department: s.buyerDepartment || "Montevideo",
        revenue: s.totalRevenue,
        cost: s.totalCost,
        shipping: s.shippingCost,
        profit: s.netProfit,
        units,
        items: s.items.map((it) => ({
          title: it.productTitle,
          team: it.team || "GOLTEX.uy",
          quantity: it.quantity,
          revenue: it.unitPrice * it.quantity,
          cost: it.unitCost * it.quantity,
        })),
      });
    }

    for (const o of webOrders) {
      const orderCost = o.items.reduce(
        (sum, it) => sum + (productCostMap.get(it.productId) ?? 0) * it.quantity,
        0
      );
      const units = o.items.reduce((acc, it) => acc + it.quantity, 0);
      unified.push({
        channel: "Web GOLTEX.uy",
        department: o.shippingDepartment || "Montevideo",
        revenue: o.total,
        cost: orderCost,
        shipping: o.shippingCost,
        profit: o.total - orderCost - o.shippingCost,
        units,
        items: o.items.map((it) => ({
          title: it.title,
          team: productTeamMap.get(it.productId) || "GOLTEX.uy",
          quantity: it.quantity,
          revenue: it.unitPrice * it.quantity,
          cost: (productCostMap.get(it.productId) ?? 0) * it.quantity,
        })),
      });
    }

    const totalRevenue = unified.reduce((s, u) => s + u.revenue, 0);
    const totalCost = unified.reduce((s, u) => s + u.cost, 0);
    const totalShipping = unified.reduce((s, u) => s + u.shipping, 0);
    const totalAdSpend = socialMetrics.reduce((s, m) => s + m.adSpend, 0);
    const grossProfit = totalRevenue - totalCost - totalShipping;
    const netProfitAfterAds = grossProfit - totalAdSpend;
    const profitMarginPercent =
      totalRevenue > 0 ? Math.round((grossProfit / totalRevenue) * 100) : 0;
    const totalSalesCount = unified.length;
    const totalUnitsSold = unified.reduce((s, u) => s + u.units, 0);
    const averageTicket =
      totalSalesCount > 0 ? Math.round(totalRevenue / totalSalesCount) : 0;

    const channelMap = new Map<
      string,
      { channel: string; count: number; units: number; revenue: number; profit: number }
    >();
    for (const u of unified) {
      const cur = channelMap.get(u.channel) ?? {
        channel: u.channel,
        count: 0,
        units: 0,
        revenue: 0,
        profit: 0,
      };
      cur.count += 1;
      cur.units += u.units;
      cur.revenue += u.revenue;
      cur.profit += u.profit;
      channelMap.set(u.channel, cur);
    }
    const byChannel = Array.from(channelMap.values()).sort(
      (a, b) => b.revenue - a.revenue
    );

    const productMap = new Map<
      string,
      { team: string; title: string; units: number; revenue: number; cost: number; profit: number }
    >();
    for (const u of unified) {
      for (const it of u.items) {
        const cur = productMap.get(it.title) ?? {
          team: it.team,
          title: it.title,
          units: 0,
          revenue: 0,
          cost: 0,
          profit: 0,
        };
        cur.units += it.quantity;
        cur.revenue += it.revenue;
        cur.cost += it.cost;
        cur.profit += it.revenue - it.cost;
        productMap.set(it.title, cur);
      }
    }
    const topProducts = Array.from(productMap.values())
      .sort((a, b) => b.units - a.units || b.revenue - a.revenue)
      .slice(0, 8);

    const deptMap = new Map<
      string,
      { department: string; count: number; revenue: number }
    >();
    for (const u of unified) {
      const cur = deptMap.get(u.department) ?? {
        department: u.department,
        count: 0,
        revenue: 0,
      };
      cur.count += 1;
      cur.revenue += u.revenue;
      deptMap.set(u.department, cur);
    }
    const byDepartment = Array.from(deptMap.values()).sort(
      (a, b) => b.revenue - a.revenue
    );

    let inventoryRetailValue = 0;
    let inventoryCostValue = 0;
    let totalStockUnits = 0;
    for (const p of products) {
      const units = p.variants.reduce((acc, s) => acc + s.stock, 0);
      totalStockUnits += units;
      inventoryRetailValue += units * p.price;
      inventoryCostValue += units * (productCostMap.get(p.id) ?? 0);
    }

    const socialSummaryMap = new Map<
      string,
      {
        platform: string;
        latestFollowers: number;
        totalReach: number;
        totalInteractions: number;
        totalInquiries: number;
        totalAdSpend: number;
        attributedSalesCount: number;
        attributedRevenue: number;
      }
    >();

    for (const m of socialMetrics) {
      const cur = socialSummaryMap.get(m.platform) ?? {
        platform: m.platform,
        latestFollowers: m.followers,
        totalReach: 0,
        totalInteractions: 0,
        totalInquiries: 0,
        totalAdSpend: 0,
        attributedSalesCount: 0,
        attributedRevenue: 0,
      };
      cur.latestFollowers = Math.max(cur.latestFollowers, m.followers);
      cur.totalReach += m.reach;
      cur.totalInteractions += m.interactions;
      cur.totalInquiries += m.inquiries;
      cur.totalAdSpend += m.adSpend;
      socialSummaryMap.set(m.platform, cur);
    }

    for (const ch of byChannel) {
      const existing = socialSummaryMap.get(ch.channel);
      if (existing) {
        existing.attributedSalesCount += ch.count;
        existing.attributedRevenue += ch.revenue;
      } else if (["Instagram", "TikTok", "Facebook", "WhatsApp"].includes(ch.channel)) {
        socialSummaryMap.set(ch.channel, {
          platform: ch.channel,
          latestFollowers: 0,
          totalReach: 0,
          totalInteractions: 0,
          totalInquiries: 0,
          totalAdSpend: 0,
          attributedSalesCount: ch.count,
          attributedRevenue: ch.revenue,
        });
      }
    }

    const socialSummary = Array.from(socialSummaryMap.values()).sort(
      (a, b) =>
        b.attributedRevenue - a.attributedRevenue ||
        b.latestFollowers - a.latestFollowers
    );

    const insights: string[] = [];
    if (byChannel.length > 0) {
      const top = byChannel[0];
      const share =
        totalRevenue > 0 ? Math.round((top.revenue / totalRevenue) * 100) : 0;
      insights.push(
        `Tu canal que más factura es ${top.channel}, con ${top.count} venta(s) que representan el ${share}% de tus ingresos.`
      );
    }
    if (totalSalesCount > 0) {
      insights.push(
        `Por cada $U 100 vendidos obtenés aproximadamente $U ${profitMarginPercent} de ganancia bruta antes de pauta.`
      );
    } else {
      insights.push(
        "Todavía no hay ventas registradas: cargá una venta manual o recibí pedidos desde la web para ver métricas de margen y departamentos."
      );
    }
    if (totalAdSpend > 0) {
      insights.push(
        `Llevás ${formatUYU(totalAdSpend)} invertidos en redes sociales, con ganancia neta tras pauta de ${formatUYU(netProfitAfterAds)}.`
      );
    }
    insights.push(
      `Tenés ${totalStockUnits} camisetas físicas en stock (${products.length} modelos) valuadas en ${formatUYU(inventoryRetailValue)} a precio de venta.`
    );

    return NextResponse.json({
      ok: true,
      summary: {
        totalRevenue,
        totalCost,
        totalShipping,
        totalAdSpend,
        grossProfit,
        netProfitAfterAds,
        profitMarginPercent,
        totalSalesCount,
        totalUnitsSold,
        averageTicket,
        totalStockUnits,
        inventoryRetailValue,
        inventoryCostValue,
      },
      byChannel,
      topProducts,
      byDepartment,
      socialSummary,
      socialMetrics,
      insights,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "No se pudo generar el dashboard.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
