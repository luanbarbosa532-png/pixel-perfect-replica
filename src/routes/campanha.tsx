import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowUpRight, Award, ShieldCheck, Waypoints } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AppShell, PageTitle } from "@/components/cyberlab/AppShell";
import { CampaignMap } from "@/components/cyberlab/CampaignMap";
import { MissionDetailDrawer } from "@/components/cyberlab/MissionDetailDrawer";
import {
  CAMPAIGN_INFO,
  developedCompetencies,
  getOperationMeta,
} from "@/lib/cyberlab/campaignMeta";
import { MISSIONS } from "@/lib/cyberlab/missions";
import { level, nextMission, passedMissions, useProgress, xp } from "@/lib/cyberlab/progress";

export const Route = createFileRoute("/campanha")({
  head: () => ({
    meta: [
      { title: "Central de Campanhas — CyberLab" },
      {
        name: "description",
        content:
          "Mapa narrativo de operações cibernéticas do CyberLab, do primeiro plantão à Operação Aurora.",
      },
      { property: "og:title", content: "Central de Campanhas — CyberLab" },
      {
        property: "og:description",
        content: "Seis missões progressivas de resposta a incidentes simulados.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <AppShell>
      <Campanha />
    </AppShell>
  ),
});

function Campanha() {
  const d = useProgress();
  const passed = passedMissions(d);
  const next = nextMission(d);
  const [selectedId, setSelectedId] = useState<string>(() => next?.id ?? "m0-plantao");
  const selected = MISSIONS.find((m) => m.id === selectedId) ?? MISSIONS[0];
  const points = xp(d);
  const lv = level(points);
  const pct = Math.round((passed.size / MISSIONS.length) * 100);
  const competencies = developedCompetencies(d);
  if (!selected) return null;

  return (
    <>
      <PageTitle
        title="Central de Campanhas"
        subtitle="Aprovação exige 70 pontos e todos os objetivos obrigatórios, sem falha crítica."
      >
        {next && (
          <Button asChild>
            <Link to="/missao/$missaoId" params={{ missaoId: next.id }}>
              Próxima recomendada: {getOperationMeta(next.id).code}
              <ArrowUpRight />
            </Link>
          </Button>
        )}
      </PageTitle>

      {/* Briefing de inteligência da campanha */}
      <section className="mb-6 border-y border-border py-6" aria-label="Briefing da campanha">
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <p className="flex items-center gap-2 font-mono text-[10px] text-accent">
              <Waypoints className="size-3.5" aria-hidden />
              CAMPANHA ATIVA · CENTRAL DE INTELIGÊNCIA
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold">{CAMPAIGN_INFO.name}</h2>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{CAMPAIGN_INFO.subtitle}</p>
            <div className="mt-4">
              <p className="section-heading">Competências desenvolvidas</p>
              {competencies.length ? (
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {competencies.map((c) => (
                    <li
                      key={c}
                      className="rounded-full border border-primary/40 bg-primary/10 px-2.5 py-0.5 text-[11px] text-primary"
                    >
                      {c}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Conclua a OP-00 para registrar suas primeiras competências operacionais.
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-col justify-between gap-4 border-t border-border pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <ShieldCheck className="size-3.5 text-primary" aria-hidden />
                  Nível {lv.n}
                </p>
                <p className="mt-1 font-display text-lg font-bold">{lv.title}</p>
                <p className="font-mono text-[11px] text-muted-foreground">
                  {points} XP acumulados
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Award className="size-3.5 text-accent" aria-hidden />
                  Operações
                </p>
                <p className="mt-1 font-display text-lg font-bold">
                  {passed.size}/{MISSIONS.length}
                </p>
                <p className="font-mono text-[11px] text-muted-foreground">
                  {MISSIONS.length - passed.size} pendentes
                </p>
              </div>
            </div>
            <div>
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-muted-foreground">Progresso da campanha</span>
                <span className="text-primary">{pct}%</span>
              </div>
              <Progress value={pct} className="mt-2" />
            </div>
          </div>
        </div>
      </section>

      {/* Composição assimétrica: Mapa narrativo + Painel lateral de detalhes */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <CampaignMap
          data={d}
          selectedId={selected.id}
          onSelect={(id) => {
            setSelectedId(id);
            if (window.innerWidth < 1024)
              requestAnimationFrame(() => {
                document.getElementById("mission-detail")?.scrollIntoView({ block: "start" });
              });
          }}
        />
        <MissionDetailDrawer key={selected.id} mission={selected} data={d} />
      </div>
    </>
  );
}
