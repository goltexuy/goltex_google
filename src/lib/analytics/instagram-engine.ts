import type {
  InstagramAccountSnapshot,
  InstagramDailyRecord,
  InstagramPostRecord,
} from "@/types/store";

export type PillarStatus = "Excelente" | "Bien" | "A mejorar" | "Crítico";

export interface TopicBreakdown {
  topic: string;
  postsCount: number;
  avgReach: number;
  avgViews: number;
  avgProfileVisits: number;
  totalProfileVisits: number;
  avgSaves: number;
  savesPer1kReach: number;
  visitsPer1kReach: number;
  avgInteractions: number;
  avgNewFollowers: number;
  responseRatePercent: number;
}

export interface FormatBreakdown {
  format: string;
  postsCount: number;
  avgReach: number;
  avgProfileVisits: number;
  avgInteractions: number;
  avgNewFollowers: number;
}

export interface TimeSlotPerformance {
  slotLabel: string;
  postsCount: number;
  avgReach: number;
  avgResponseScore: number;
}

export interface TomorrowRecommendation {
  priority: "Alta" | "Media";
  pillar: "Distribución" | "Respuesta" | "Crecimiento";
  title: string;
  action: string;
  reason: string;
}

export interface InstagramAnalyticsReport {
  hasData: boolean;
  periodLabel: string;
  postsAnalyzed: number;
  daysAnalyzed: number;
  distribution: {
    score: number;
    status: PillarStatus;
    totalReach: number;
    totalViews: number;
    nonFollowerSharePercent: number;
    viewsPerPerson: number;
    avgReachPerPost: number;
    bestFormatForReach: string;
    formatCaveat: string;
    bestTimeSlot: string;
    diagnosis: string;
  };
  response: {
    score: number;
    status: PillarStatus;
    totalProfileVisits: number;
    profileVisitRatePercent: number;
    totalInteractions: number;
    totalSaves: number;
    savesPer1kReach: number;
    saveRatePercent: number;
    engagementRatePercent: number;
    bestTopicForResponse: string;
    diagnosis: string;
  };
  growth: {
    score: number;
    status: PillarStatus;
    totalFollowers: number;
    netFollowersGained: number;
    totalFollows: number;
    totalUnfollows: number;
    visitToFollowerRatePercent: number;
    followersFromPosts: number;
    postsWithFollowerData: number;
    bestTopicForGrowth: string;
    diagnosis: string;
  };
  byTopic: TopicBreakdown[];
  byFormat: FormatBreakdown[];
  byTimeSlot: TimeSlotPerformance[];
  topPostsDistribution: InstagramPostRecord[];
  topPostsResponse: InstagramPostRecord[];
  topPostsGrowth: InstagramPostRecord[];
  tomorrowPlan: TomorrowRecommendation[];
}

function classifyTopic(text: string): string {
  const t = text.toLowerCase();
  if (/sorteo|ganá|reyes|participás|raffle|giveaway|concurso/.test(t)) {
    return "Sorteos y Promos";
  }
  if (/conjunto|musculosa|short|entrenamiento|training|sleeveless|tank top/.test(t)) {
    return "Conjuntos / Entrenamiento";
  }
  if (/peñarol|nacional|defensor|danubio|decano|tricolor|curcc|uruguay/.test(t)) {
    return "Fútbol Uruguayo";
  }
  if (
    /national team|selección|argentina|brasil|brazil|portugal|españa|francia|alemania|noruega|norway|colombia|celeste/.test(
      t
    )
  ) {
    return "Selecciones";
  }
  if (/retro|vintage|199\d|200\d|198\d|clásic|beckham|valderrama|romário|romario|cantona/.test(t)) {
    return "Retro - Clubes Europeos";
  }
  if (/real madrid|barcelona|barça|milan|liverpool|arsenal|manchester|chelsea|bayern|psg|como|boca|river/.test(t)) {
    return "Clubes Europeos";
  }
  return "Otros / Catálogo General";
}

function formatMediaLabel(media: string): string {
  const m = media.toUpperCase();
  if (m === "CAROUSEL") return "Carrusel";
  if (m === "IMAGE") return "Imagen";
  if (m === "VIDEO" || m === "REEL") return "Reel / Video";
  return media || "Carrusel";
}

function getTimeSlot(dateStr: string): string {
  const trimmed = dateStr.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return "Sin hora registrada";
  }
  const isoCandidate = /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}/.test(trimmed)
    ? `${trimmed.replace(" ", "T")}Z`
    : trimmed;
  const d = new Date(isoCandidate);
  if (Number.isNaN(d.getTime())) return "Sin hora registrada";

  const uyHourStr = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Montevideo",
    hour: "2-digit",
    hour12: false,
  }).format(d);
  const h = Number(uyHourStr) % 24;

  if (h >= 6 && h < 12) return "Mañana (06:00 - 12:00 UY)";
  if (h >= 12 && h < 18) return "Tarde (12:00 - 18:00 UY)";
  if (h >= 18 && h <= 23) return "Noche (18:00 - 24:00 UY)";
  return "Madrugada (00:00 - 06:00 UY)";
}

function statusFromScore(score: number): PillarStatus {
  if (score >= 80) return "Excelente";
  if (score >= 60) return "Bien";
  if (score >= 40) return "A mejorar";
  return "Crítico";
}

export function buildInstagramAnalyticsReport(
  posts: InstagramPostRecord[],
  daily: InstagramDailyRecord[],
  snapshot: InstagramAccountSnapshot | null
): InstagramAnalyticsReport {
  const hasData = posts.length > 0 || daily.length > 0 || Boolean(snapshot);

  const dailyReachSum = daily.reduce((s, d) => s + d.accountsReached, 0);
  const dailyViewsSum = daily.reduce((s, d) => s + d.views, 0);
  const postsReachSum = posts.reduce((s, p) => s + p.alcance, 0);
  const postsViewsSum = posts.reduce((s, p) => s + p.vistas, 0);

  const totalReach = snapshot?.reach || dailyReachSum || postsReachSum;
  const totalViews = snapshot?.views || dailyViewsSum || postsViewsSum;
  const nonFollowerReach = snapshot?.nonFollowerReach || 0;
  const nonFollowerSharePercent =
    totalReach > 0 && nonFollowerReach > 0
      ? Math.min(100, Math.round((nonFollowerReach / totalReach) * 100))
      : 0;
  const viewsPerPerson =
    totalReach > 0 ? Number((totalViews / totalReach).toFixed(2)) : 0;
  const avgReachPerPost =
    posts.length > 0 ? Math.round(postsReachSum / posts.length) : 0;

  const dailyVisitsSum = daily.reduce((s, d) => s + d.profileVisits, 0);
  const dailyInteractionsSum = daily.reduce((s, d) => s + d.contentInteractions, 0);
  const postsVisitsSum = posts.reduce((s, p) => s + p.visitasPerfil, 0);
  const postsInteractionsSum = posts.reduce((s, p) => s + p.interacciones, 0);
  const totalSaves = posts.reduce((s, p) => s + p.guardados, 0);

  const totalProfileVisits =
    snapshot?.profileVisits || dailyVisitsSum || postsVisitsSum;
  const totalInteractions =
    snapshot?.interactions || dailyInteractionsSum || postsInteractionsSum;
  const profileVisitRatePercent =
    totalReach > 0
      ? Number(((totalProfileVisits / totalReach) * 100).toFixed(2))
      : 0;
  const saveRatePercent =
    postsReachSum > 0
      ? Number(((totalSaves / postsReachSum) * 100).toFixed(2))
      : 0;
  const engagementRatePercent =
    totalReach > 0
      ? Number(((totalInteractions / totalReach) * 100).toFixed(2))
      : 0;

  const totalFollows = daily.reduce((s, d) => s + d.follows, 0);
  const totalUnfollows = daily.reduce((s, d) => s + d.unfollows, 0);
  const netFollowersGained = totalFollows - totalUnfollows;
  const latestDailyFollowers = daily.reduce(
    (max, d) => Math.max(max, d.activeFollowers),
    0
  );
  const totalFollowers = snapshot?.followers || latestDailyFollowers;
  const followersFromPosts = posts.reduce((s, p) => s + p.seguidoresNuevos, 0);
  const visitToFollowerRatePercent =
    totalProfileVisits > 0
      ? Number(
          (((totalFollows || followersFromPosts) / totalProfileVisits) * 100).toFixed(2)
        )
      : 0;

  const topicMap = new Map<
    string,
    {
      postsCount: number;
      reach: number;
      views: number;
      visits: number;
      saves: number;
      interactions: number;
      newFollowers: number;
    }
  >();

  const formatMap = new Map<
    string,
    {
      postsCount: number;
      reach: number;
      visits: number;
      interactions: number;
      newFollowers: number;
    }
  >();

  const timeMap = new Map<
    string,
    { postsCount: number; reach: number; visits: number; interactions: number }
  >();

  for (const p of posts) {
    const topic = classifyTopic(p.captionSummary);
    const curT = topicMap.get(topic) ?? {
      postsCount: 0,
      reach: 0,
      views: 0,
      visits: 0,
      saves: 0,
      interactions: 0,
      newFollowers: 0,
    };
    curT.postsCount += 1;
    curT.reach += p.alcance;
    curT.views += p.vistas;
    curT.visits += p.visitasPerfil;
    curT.saves += p.guardados;
    curT.interactions += p.interacciones;
    curT.newFollowers += p.seguidoresNuevos;
    topicMap.set(topic, curT);

    const fmt = p.tipoMedia || "CAROUSEL";
    const curF = formatMap.get(fmt) ?? {
      postsCount: 0,
      reach: 0,
      visits: 0,
      interactions: 0,
      newFollowers: 0,
    };
    curF.postsCount += 1;
    curF.reach += p.alcance;
    curF.visits += p.visitasPerfil;
    curF.interactions += p.interacciones;
    curF.newFollowers += p.seguidoresNuevos;
    formatMap.set(fmt, curF);

    const slot = getTimeSlot(p.publishedAt);
    const curS = timeMap.get(slot) ?? {
      postsCount: 0,
      reach: 0,
      visits: 0,
      interactions: 0,
    };
    curS.postsCount += 1;
    curS.reach += p.alcance;
    curS.visits += p.visitasPerfil;
    curS.interactions += p.interacciones;
    timeMap.set(slot, curS);
  }

  const byTopic: TopicBreakdown[] = Array.from(topicMap.entries())
    .map(([topic, t]) => {
      const denom = Math.max(t.reach, t.visits);
      const rawResp =
        denom > 0 ? ((t.visits + t.interactions + t.saves) / denom) * 100 : 0;
      return {
        topic,
        postsCount: t.postsCount,
        avgReach: Math.round(t.reach / t.postsCount),
        avgViews: Math.round(t.views / t.postsCount),
        avgProfileVisits: Number((t.visits / t.postsCount).toFixed(1)),
        totalProfileVisits: t.visits,
        avgSaves: Number((t.saves / t.postsCount).toFixed(1)),
        savesPer1kReach:
          t.reach > 0 ? Number(((t.saves / t.reach) * 1000).toFixed(1)) : 0,
        visitsPer1kReach:
          t.reach > 0 ? Number(((t.visits / t.reach) * 1000).toFixed(1)) : 0,
        avgInteractions: Number((t.interactions / t.postsCount).toFixed(1)),
        avgNewFollowers: Number((t.newFollowers / t.postsCount).toFixed(1)),
        responseRatePercent: Number(Math.min(100, rawResp).toFixed(2)),
      };
    })
    .sort(
      (a, b) =>
        b.totalProfileVisits - a.totalProfileVisits ||
        b.savesPer1kReach - a.savesPer1kReach
    );

  const byFormat: FormatBreakdown[] = Array.from(formatMap.entries())
    .map(([format, f]) => ({
      format: formatMediaLabel(format),
      postsCount: f.postsCount,
      avgReach: Math.round(f.reach / f.postsCount),
      avgProfileVisits: Number((f.visits / f.postsCount).toFixed(1)),
      avgInteractions: Number((f.interactions / f.postsCount).toFixed(1)),
      avgNewFollowers: Number((f.newFollowers / f.postsCount).toFixed(1)),
    }))
    .sort((a, b) => b.postsCount - a.postsCount || b.avgReach - a.avgReach);

  const byTimeSlot: TimeSlotPerformance[] = Array.from(timeMap.entries())
    .map(([slotLabel, s]) => ({
      slotLabel,
      postsCount: s.postsCount,
      avgReach: Math.round(s.reach / s.postsCount),
      avgResponseScore: Number(
        ((s.visits + s.interactions) / s.postsCount).toFixed(1)
      ),
    }))
    .sort((a, b) => b.avgReach - a.avgReach);

  const savesPer1kReach =
    postsReachSum > 0
      ? Number(((totalSaves / postsReachSum) * 1000).toFixed(1))
      : 0;
  const postsWithFollowerData = posts.filter(
    (p) => p.seguidoresNuevos > 0
  ).length;

  const distScore = !hasData
    ? 0
    : Math.min(
        100,
        Math.round(
          (nonFollowerSharePercent > 70
            ? 40
            : Math.round(nonFollowerSharePercent * 0.55)) +
            (avgReachPerPost >= 250
              ? 40
              : Math.round((avgReachPerPost / 250) * 40)) +
            (viewsPerPerson >= 2.5
              ? 20
              : Math.round((viewsPerPerson / 2.5) * 20))
        )
      );

  const respScore = !hasData
    ? 0
    : Math.min(
        100,
        Math.round(
          (profileVisitRatePercent >= 8
            ? 45
            : Math.round((profileVisitRatePercent / 8) * 45)) +
            (engagementRatePercent >= 3
              ? 35
              : Math.round((engagementRatePercent / 3) * 35)) +
            (saveRatePercent >= 1.5
              ? 20
              : Math.round((saveRatePercent / 1.5) * 20))
        )
      );

  const growthScore = !hasData
    ? 0
    : Math.min(
        100,
        Math.round(
          (visitToFollowerRatePercent >= 12
            ? 50
            : Math.round((visitToFollowerRatePercent / 12) * 50)) +
            (netFollowersGained >= 300
              ? 50
              : Math.round((Math.max(0, netFollowersGained) / 300) * 50))
        )
      );

  const reliableFormats = byFormat.filter((f) => f.postsCount >= 3);
  const bestFormatForReach =
    (reliableFormats[0] ?? byFormat[0])?.format || "Carrusel";
  const formatCaveat =
    reliableFormats.length <= 1
      ? `Muestra concentrada en ${bestFormatForReach} (${byFormat
          .map((f) => `${f.postsCount} ${f.format}`)
          .join(", ") || "sin muestra"}): sumá variedad de formatos para comparar rendimiento.`
      : `Comparación con muestra suficiente (${reliableFormats
          .map((f) => `${f.postsCount} ${f.format}`)
          .join(", ")}).`;

  const reliableSlots = byTimeSlot.filter(
    (s) => s.slotLabel !== "Sin hora registrada"
  );
  const bestTimeSlot =
    reliableSlots.length > 0
      ? reliableSlots[0].slotLabel
      : "Sin hora registrada (fijar 19:00 UY para comparar)";

  const organicCatalogTopics = byTopic.filter(
    (t) => t.topic !== "Sorteos y Promos" && t.postsCount >= 1
  );
  const bestTopicForResponse =
    (organicCatalogTopics[0] ?? byTopic[0])?.topic || "Fútbol Uruguayo";
  const bestTopicForGrowth =
    [...(organicCatalogTopics.length > 0 ? organicCatalogTopics : byTopic)].sort(
      (a, b) => b.avgNewFollowers - a.avgNewFollowers
    )[0]?.topic || bestTopicForResponse;

  const weakestCatalogTopic =
    organicCatalogTopics.length >= 2
      ? organicCatalogTopics[organicCatalogTopics.length - 1]
      : null;

  const distDiagnosis =
    nonFollowerSharePercent >= 75
      ? `El alcance de cuenta (${totalReach.toLocaleString("es-UY")}) incluye Stories, pauta y posteos anteriores; medí cada posteo nuevo contra tu promedio (${avgReachPerPost} alcance/post).`
      : avgReachPerPost > 0
      ? `Alcance promedio de ${avgReachPerPost} cuentas por post. Probá portadas limpias con equipo y dorsal visible.`
      : "Cargá publicaciones o resumen de cuenta para diagnosticar tu distribución.";

  const respDiagnosis =
    profileVisitRatePercent >= 5
      ? `Intención de compra sólida (${profileVisitRatePercent}% entra al perfil; ${savesPer1kReach} guardados por cada 1.000 de alcance).`
      : `Actualmente ${profileVisitRatePercent}% entra a tu perfil tras ver un post. Sumá CTA claro a catálogo, precio y talles.`;

  const growthDiagnosis =
    postsWithFollowerData < posts.length
      ? `Conversión visita → seguidor de ${visitToFollowerRatePercent}%. ${postsWithFollowerData} de ${posts.length} posts registran seguidores nuevos propios.`
      : `De cada 100 visitas al perfil, te siguen ${visitToFollowerRatePercent}. Reforzá destacadas con stock real y entregas.`;

  const topPostsDistribution = [...posts]
    .sort((a, b) => b.alcance - a.alcance)
    .slice(0, 5);
  const topPostsResponse = [...posts]
    .sort(
      (a, b) =>
        b.visitasPerfil + b.guardados - (a.visitasPerfil + a.guardados)
    )
    .slice(0, 5);
  const topPostsGrowth = [...posts]
    .sort((a, b) => b.seguidoresNuevos - a.seguidoresNuevos)
    .slice(0, 5);

  const tomorrowPlan: TomorrowRecommendation[] = [];
  if (hasData) {
    const topCatalog = organicCatalogTopics[0] ?? byTopic[0];
    tomorrowPlan.push({
      priority: "Alta",
      pillar: "Respuesta",
      title: `Test mañana (24h): 1 posteo de "${bestTopicForResponse}" en ${bestFormatForReach} a las 19:00 UY`,
      action:
        "Mostrá precio en $U, talles disponibles y envío nacional en la primera placa con CTA directo al catálogo GOLTEX.uy.",
      reason: `Es la temática con mejor volumen de visitas al perfil (${topCatalog?.totalProfileVisits ?? 0} visitas en ${topCatalog?.postsCount ?? 0} post/s).`,
    });

    if (
      weakestCatalogTopic &&
      topCatalog &&
      weakestCatalogTopic.topic !== topCatalog.topic &&
      weakestCatalogTopic.avgProfileVisits < topCatalog.avgProfileVisits * 0.4
    ) {
      tomorrowPlan.push({
        priority: "Alta",
        pillar: "Respuesta",
        title: `Reforzá el gancho de "${weakestCatalogTopic.topic}"`,
        action: `Tus posteos de "${weakestCatalogTopic.topic}" promedian ${weakestCatalogTopic.avgProfileVisits} visitas al perfil. Probá mostrar fotos reales frente/dorso y talles en portada.`,
        reason: `Frente a "${topCatalog.topic}" (${topCatalog.avgProfileVisits} visitas/post), hay margen claro de mejora en clics al perfil.`,
      });
    }

    tomorrowPlan.push({
      priority: "Media",
      pillar: "Crecimiento",
      title: "Medí a las 24 horas con la regla de los 3 pilares",
      action: `Compará el posteo nuevo usando Guardados / 1.000 alcance (meta > ${savesPer1kReach}), Visitas al perfil y Altas de seguidores.`,
      reason:
        "Comparar publicaciones de la misma edad permite distinguir el impacto real del gancho visual frente al horario.",
    });
  }

  return {
    hasData,
    periodLabel: snapshot?.periodLabel || "Último período registrado",
    postsAnalyzed: posts.length,
    daysAnalyzed: daily.length,
    distribution: {
      score: distScore,
      status: statusFromScore(distScore),
      totalReach,
      totalViews,
      nonFollowerSharePercent,
      viewsPerPerson,
      avgReachPerPost,
      bestFormatForReach,
      formatCaveat,
      bestTimeSlot,
      diagnosis: distDiagnosis,
    },
    response: {
      score: respScore,
      status: statusFromScore(respScore),
      totalProfileVisits,
      profileVisitRatePercent,
      totalInteractions,
      totalSaves,
      savesPer1kReach,
      saveRatePercent,
      engagementRatePercent,
      bestTopicForResponse,
      diagnosis: respDiagnosis,
    },
    growth: {
      score: growthScore,
      status: statusFromScore(growthScore),
      totalFollowers,
      netFollowersGained,
      totalFollows,
      totalUnfollows,
      visitToFollowerRatePercent,
      followersFromPosts,
      postsWithFollowerData,
      bestTopicForGrowth,
      diagnosis: growthDiagnosis,
    },
    byTopic,
    byFormat,
    byTimeSlot,
    topPostsDistribution,
    topPostsResponse,
    topPostsGrowth,
    tomorrowPlan,
  };
}

export function answerInstagramQuestion(
  question: string,
  report: InstagramAnalyticsReport
): string {
  if (!report.hasData) {
    return "Todavía no hay métricas cargadas. Registrá tus publicaciones o el resumen de cuenta arriba para generar diagnóstico en base a tus números.";
  }
  const q = question.toLowerCase();

  if (/mañana|public|subir|contenido|camiseta|tema/.test(q)) {
    const top = report.tomorrowPlan[0];
    if (top) {
      return `Para mañana te recomiendo: ${top.title}. ${top.action} Motivo: ${top.reason}`;
    }
  }

  if (/hora|horario|cuando|cuándo|día/.test(q)) {
    const slots = report.byTimeSlot
      .slice(0, 2)
      .map((s) => `${s.slotLabel} (${s.avgReach} alcance prom.)`)
      .join(" y ");
    return `Tu mejor franja horaria según tus ${report.postsAnalyzed} publicaciones es ${slots || report.distribution.bestTimeSlot}.`;
  }

  if (/crec|seguir|seguidor|bio/.test(q)) {
    return `CRECIMIENTO (${report.growth.status} · ${report.growth.score}/100): Tenés ${report.growth.totalFollowers.toLocaleString("es-UY")} seguidores (${report.growth.netFollowersGained >= 0 ? "+" : ""}${report.growth.netFollowersGained} netos). El ${report.growth.visitToFollowerRatePercent}% de quienes visitan tu perfil te siguen. ${report.growth.diagnosis}`;
  }

  if (/distrib|alcance|vista|gente nueva/.test(q)) {
    return `DISTRIBUCIÓN (${report.distribution.status} · ${report.distribution.score}/100): Llegaste a ${report.distribution.totalReach.toLocaleString("es-UY")} cuentas (${report.distribution.totalViews.toLocaleString("es-UY")} vistas, ${report.distribution.nonFollowerSharePercent}% no seguidores). ${report.distribution.diagnosis}`;
  }

  if (/respuest|visit|guardad|interac|venta|compr/.test(q)) {
    return `RESPUESTA (${report.response.status} · ${report.response.score}/100): Lograste ${report.response.totalProfileVisits.toLocaleString("es-UY")} visitas al perfil (${report.response.profileVisitRatePercent}% del alcance) y ${report.response.totalSaves} guardados. El tema con mejor respuesta es "${report.response.bestTopicForResponse}". ${report.response.diagnosis}`;
  }

  return `Resumen: Distribución ${report.distribution.score}/100 (${report.distribution.totalReach.toLocaleString("es-UY")} alcance), Respuesta ${report.response.score}/100 (${report.response.totalProfileVisits.toLocaleString("es-UY")} visitas al perfil) y Crecimiento ${report.growth.score}/100 (${report.growth.totalFollowers.toLocaleString("es-UY")} seguidores). Próximo paso sugerido: publicar un ${report.distribution.bestFormatForReach} de "${report.response.bestTopicForResponse}" en ${report.distribution.bestTimeSlot}.`;
}
