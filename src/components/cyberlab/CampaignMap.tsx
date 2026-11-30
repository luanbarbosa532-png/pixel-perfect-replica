import { Bug, CheckCircle2, CircleDot, Fish, KeyRound, Lock, PlayCircle, ShieldCheck, Waves, Waypoints } from "lucide-react";
import { MISSIONS } from "@/lib/cyberlab/missions";
import { bestScore, missionStatus, passedMissions, type MissionStatus, type ProgressData } from "@/lib/cyberlab/progress";
import { getOperationMeta } from "@/lib/cyberlab/campaignMeta";
import { cn } from "@/lib/utils";

const OP_ICONS: Record<string, typeof ShieldCheck> = {
  "m0-plantao": ShieldCheck,
  "m1-phishing": Fish,
  "m2-forca-bruta": KeyRound,
  "m3-ddos": Waves,
  "m4-malware": Bug,
  "m5-final": Waypoints,
};

function statusRing(st: MissionStatus, selected: boolean) {
  if (selected) return "border-accent bg-accent/15 text-accent shadow-glow-accent";
  if (st === "concluida") return "border-primary/80 bg-primary/10 text-primary";
  if (st === "em andamento") return "border-warning/80 bg-warning/10 text-warning";
  if (st === "disponivel") return "border-accent/60 bg-card text-accent";
  return "border-border bg-card/70 text-muted-foreground";
}

function StatusGlyph({ status }: { status: MissionStatus }) {
  if (status === "concluida") return <CheckCircle2 className="size-3.5 text-primary" aria-hidden />;
  if (status === "em andamento") return <PlayCircle className="size-3.5 text-warning" aria-hidden />;
  if (status === "disponivel") return <CircleDot className="size-3.5 text-accent" aria-hidden />;
  return <Lock className="size-3.5 text-muted-foreground" aria-hidden />;
}

export function CampaignMap({
  data,
  selectedId,
  onSelect,
}: {
  data: ProgressData;
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const passed = passedMissions(data);

  const edges = MISSIONS.flatMap((from) => {
    const fromMeta = getOperationMeta(from.id);
    const fromSt = missionStatus(from, data);
    return fromMeta.leadsTo.map((toId) => {
      const toMeta = getOperationMeta(toId);
      const toMission = MISSIONS.find((m) => m.id === toId);
      const toSt = toMission ? missionStatus(toMission, data) : "bloqueada";
      const active = fromSt === "concluida" && toSt !== "bloqueada";
      const done = fromSt === "concluida" && toSt === "concluida";
      return { key: `${from.id}-${toId}`, x1: fromMeta.pos.x, y1: fromMeta.pos.y, x2: toMeta.pos.x, y2: toMeta.pos.y, active, done };
    });
  });

  const discoveries = MISSIONS.filter((m) => passed.has(m.id)).map((m) => ({
    id: m.id,
    code: getOperationMeta(m.id).code,
    text: getOperationMeta(m.id).discovery,
  }));

  return (
    <div className="space-y-4">
      <section
        aria-label="Mapa narrativo de operações"
        className="panel relative overflow-hidden bg-grid p-4 md:p-5"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] uppercase text-accent">
              MAPA DE INTELIGÊNCIA CIBERNÉTICA · AMBIENTE FICTÍCIO
            </p>
            <p className="text-xs text-muted-foreground">
              Selecione uma operação para inspecionar objetivos, ferramentas e conexões narrativas.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 font-mono text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1"><CheckCircle2 className="size-3 text-primary" /> Concluída</span>
            <span className="flex items-center gap-1"><PlayCircle className="size-3 text-warning" /> Em andamento</span>
            <span className="flex items-center gap-1"><CircleDot className="size-3 text-accent" /> Disponível</span>
            <span className="flex items-center gap-1"><Lock className="size-3" /> Bloqueada</span>
          </div>
        </div>

        {/* Desktop asymmetric intelligence network map */}
        <div className="relative hidden h-[440px] w-full rounded-md border border-border/70 bg-terminal/80 lg:block">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 size-full"
            aria-hidden
          >
            {/* Sector backdrops */}
            <rect x="2" y="8" width="22" height="84" rx="2" fill="oklch(0.2 0.016 252 / 35%)" stroke="oklch(0.29 0.018 250 / 50%)" strokeWidth="0.25" />
            <rect x="26" y="8" width="52" height="84" rx="2" fill="oklch(0.18 0.02 246 / 28%)" stroke="oklch(0.29 0.018 250 / 50%)" strokeWidth="0.25" />
            <rect x="80" y="8" width="18" height="84" rx="2" fill="oklch(0.22 0.03 25 / 18%)" stroke="oklch(0.65 0.21 24 / 35%)" strokeWidth="0.25" />
            {edges.map((e) => {
              const midX = (e.x1 + e.x2) / 2;
              const dPath = `M ${e.x1} ${e.y1} C ${midX} ${e.y1}, ${midX} ${e.y2}, ${e.x2} ${e.y2}`;
              return (
                <path
                  key={e.key}
                  d={dPath}
                  fill="none"
                  stroke={
                    e.done
                      ? "oklch(0.82 0.17 154)"
                      : e.active
                        ? "oklch(0.8 0.14 206)"
                        : "oklch(0.35 0.02 250)"
                  }
                  strokeWidth={e.done || e.active ? "0.65" : "0.45"}
                  strokeDasharray={e.done || e.active ? undefined : "1.5 1.5"}
                />
              );
            })}
          </svg>

          <span className="pointer-events-none absolute left-4 top-3 font-mono text-[10px] text-muted-foreground">
            FASE 1 · TRIAGEM
          </span>
          <span className="pointer-events-none absolute left-[28%] top-3 font-mono text-[10px] text-accent">
            FASE 2 · OPERAÇÕES TEMÁTICAS (4 VETORES)
          </span>
          <span className="pointer-events-none absolute right-4 top-3 font-mono text-[10px] text-destructive">
            CONVERGÊNCIA
          </span>

          {MISSIONS.map((m) => {
            const meta = getOperationMeta(m.id);
            const st = missionStatus(m, data);
            const selected = selectedId === m.id;
            const best = bestScore(m.id, data);
            const Icon = OP_ICONS[m.id] ?? ShieldCheck;
            const optionalCount = m.objectives.filter((o) => !o.required).length;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelect(m.id)}
                aria-pressed={selected}
                style={{ left: `${meta.pos.x}%`, top: `${meta.pos.y}%` }}
                className={cn(
                  "group absolute w-44 -translate-x-1/2 -translate-y-1/2 rounded-lg border p-3 text-left transition-all hover:border-accent focus-visible:outline-2",
                  statusRing(st, selected),
                  st === "bloqueada" && !selected && "opacity-75",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold">
                    <Icon className="size-3.5 shrink-0" aria-hidden />
                    {meta.code}
                  </span>
                  <StatusGlyph status={st} />
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs font-semibold leading-snug text-foreground">
                  {meta.codename}
                </p>
                <p className="mt-1 truncate text-[10px] text-muted-foreground">{m.org.replace(" (fictícia)", "")}</p>
                <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-muted-foreground">
                  <span>{best !== null ? `Nota ${best}` : `~${meta.estimatedMinutes} min`}</span>
                  {optionalCount > 0 && <span>+{optionalCount} bônus</span>}
                </div>
              </button>
            );
          })}
        </div>

        {/* Mobile & tablet vertical investigative trail */}
        <ol className="relative space-y-3 border-l-2 border-border pl-5 lg:hidden">
          {MISSIONS.map((m) => {
            const meta = getOperationMeta(m.id);
            const st = missionStatus(m, data);
            const selected = selectedId === m.id;
            const best = bestScore(m.id, data);
            const Icon = OP_ICONS[m.id] ?? ShieldCheck;
            return (
              <li key={m.id} className="relative">
                <span
                  className={cn(
                    "absolute -left-[29px] top-4 grid size-5 place-items-center rounded-full border bg-background",
                    st === "concluida"
                      ? "border-primary text-primary"
                      : st === "em andamento"
                        ? "border-warning text-warning"
                        : st === "disponivel"
                          ? "border-accent text-accent"
                          : "border-border text-muted-foreground",
                  )}
                  aria-hidden
                >
                  <Icon className="size-3" />
                </span>
                <button
                  type="button"
                  onClick={() => onSelect(m.id)}
                  aria-pressed={selected}
                  className={cn(
                    "w-full rounded-lg border p-3 text-left transition-colors",
                    statusRing(st, selected),
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold">
                      {meta.code} · {meta.sector}
                    </span>
                    <StatusGlyph status={st} />
                  </div>
                  <p className="mt-1 text-sm font-semibold text-foreground">{meta.codename}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {m.title} · {best !== null ? `Melhor: ${best}` : `~${meta.estimatedMinutes} min`}
                  </p>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Narrative discovery timeline */}
      <section className="panel p-4" aria-label="Linha temporal narrativa">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="section-heading">Linha temporal de inteligência descoberta</h2>
          <span className="font-mono text-[10px] text-muted-foreground">
            {discoveries.length}/{MISSIONS.length} descobertas registradas
          </span>
        </div>
        {discoveries.length ? (
          <ol className="mt-3 grid gap-3 md:grid-cols-2">
            {discoveries.map((item) => (
              <li key={item.id} className="border-l-2 border-primary/70 pl-3 text-xs">
                <span className="font-mono text-[10px] text-primary">{item.code} · CONFIRMADO</span>
                <p className="mt-1 text-foreground">{item.text}</p>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-2 text-xs text-muted-foreground">
            Conclua sua primeira operação para registrar descobertas que conectam os incidentes da campanha.
          </p>
        )}
      </section>
    </div>
  );
}