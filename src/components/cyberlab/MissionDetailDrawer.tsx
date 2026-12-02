import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowUpRight,
  CheckCircle2,
  Circle,
  Clock,
  GraduationCap,
  Lock,
  RotateCcw,
  Sparkles,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/cyberlab/StatusBadge";
import { createInitialState, objectiveMet } from "@/lib/cyberlab/engine";
import { LESSONS } from "@/lib/cyberlab/content";
import { getMission } from "@/lib/cyberlab/missions";
import { getOperationMeta } from "@/lib/cyberlab/campaignMeta";
import {
  bestScore,
  lockReasons,
  missionStatus,
  passedMissions,
  update,
  type ProgressData,
} from "@/lib/cyberlab/progress";
import type { MissionDef } from "@/lib/cyberlab/types";

export function MissionDetailDrawer({
  mission,
  data,
}: {
  mission: MissionDef;
  data: ProgressData;
}) {
  const navigate = useNavigate();
  const meta = getOperationMeta(mission.id);
  const status = missionStatus(mission, data);
  const reasons = lockReasons(mission, data);
  const best = bestScore(mission.id, data);
  const activeSim = data.active[mission.id];
  const passed = passedMissions(data);
  const carryOverUnlocked =
    meta.carryOverFrom && passed.has(meta.carryOverFrom.missionId) ? meta.carryOverFrom : null;

  const requiredObjs = mission.objectives.filter((o) => o.required);
  const optionalObjs = mission.objectives.filter((o) => !o.required);

  const missingLessons = mission.prereqLessons
    .filter((id) => !data.lessonsDone.includes(id))
    .map((id) => LESSONS.find((l) => l.id === id))
    .filter((l) => l !== undefined);

  const startFreshAttempt = () => {
    if (reasons.length || activeSim?.status !== "ended") return;
    update((p) => ({ ...p, active: { ...p.active, [mission.id]: createInitialState(mission) } }));
    navigate({ to: "/missao/$missaoId", params: { missaoId: mission.id } });
  };

  const primaryLabel =
    status === "em andamento"
      ? "Continuar operação"
      : status === "concluida"
        ? activeSim?.status === "ended"
          ? "Revisar relatório"
          : "Abrir operação"
        : "Iniciar operação";

  return (
    <aside
      aria-label={`Detalhes de ${meta.codename}`}
      id="mission-detail"
      className="animate-fade-up flex min-w-0 scroll-mt-20 flex-col gap-5 border-l-2 border-accent/50 pl-5 xl:sticky xl:top-20"
    >
      <div className="border-b border-border pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs text-accent">
            {meta.code} · {meta.sector}
          </span>
          <StatusBadge status={status} />
        </div>
        <h2 className="mt-2 font-display text-xl font-bold">{meta.codename}</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {mission.title} · {mission.org}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-[11px] text-muted-foreground">
          <span>{mission.difficulty}</span>
          <span aria-hidden>·</span>
          <span className="flex items-center gap-1">
            <Clock className="size-3.5 text-accent" aria-hidden />~{meta.estimatedMinutes} min
            (estimativa)
          </span>
          {best !== null && (
            <>
              <span aria-hidden>·</span>
              <span className="text-primary">Melhor nota: {best}/100</span>
            </>
          )}
        </div>
      </div>

      <div className="space-y-3 text-sm">
        <p className="leading-relaxed text-foreground">{mission.briefing}</p>
        <p className="border-l-2 border-accent/70 pl-3 text-xs text-muted-foreground">
          {meta.atmosphere}
        </p>
        {carryOverUnlocked && (
          <div className="rounded-md border border-primary/40 bg-primary/5 p-3 text-xs">
            <p className="flex items-center gap-1.5 font-mono text-[10px] text-primary">
              <Sparkles className="size-3.5" aria-hidden />
              INTELIGÊNCIA HERDADA DE {getOperationMeta(carryOverUnlocked.missionId).code}
            </p>
            <p className="mt-1 text-foreground">{carryOverUnlocked.intel}</p>
          </div>
        )}
      </div>

      <div>
        <h3 className="section-heading">Objetivos principais</h3>
        <ul className="mt-2.5 space-y-2 text-xs">
          {requiredObjs.map((o) => {
            const done = activeSim ? objectiveMet(o, activeSim) : status === "concluida";
            return (
              <li key={o.id} className="flex items-start gap-2">
                {done ? (
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden />
                ) : (
                  <Circle className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                )}
                <span>{o.label}</span>
              </li>
            );
          })}
        </ul>
        {optionalObjs.length > 0 && (
          <>
            <h3 className="section-heading mt-4">Objetivos opcionais</h3>
            <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
              {optionalObjs.map((o) => (
                <li key={o.id} className="flex items-start gap-2">
                  <Circle className="mt-0.5 size-3.5 shrink-0 text-accent/70" aria-hidden />
                  <span>{o.label}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-1">
        <div>
          <h3 className="section-heading">Competências praticadas</h3>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {meta.competencies.map((c) => (
              <li
                key={c}
                className="rounded border border-border bg-secondary/70 px-2 py-0.5 text-[11px] text-foreground"
              >
                {c}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="section-heading flex items-center gap-1.5">
            <Wrench className="size-3" aria-hidden />
            Prévia das ferramentas
          </h3>
          <p className="mt-1.5 font-mono text-[11px] text-muted-foreground">
            {meta.tools.join(" · ")}
          </p>
        </div>
      </div>

      {status === "bloqueada" ? (
        <div className="rounded-md border border-warning/40 bg-warning/5 p-3.5 text-xs">
          <p className="flex items-center gap-2 font-medium text-warning">
            <Lock className="size-4 shrink-0" aria-hidden />
            Requisitos para desbloquear
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
            {reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap gap-2">
            {missingLessons.map((l) => (
              <Button key={l.id} asChild size="sm" variant="outline">
                <Link to="/academia/$licaoId" params={{ licaoId: l.id }}>
                  <GraduationCap className="size-3.5" />
                  Estudar: {l.title}
                </Link>
              </Button>
            ))}
            {mission.prereqMissions
              .filter((id) => !passed.has(id))
              .map((id) => {
                const prev = getMission(id);
                if (!prev) return null;
                return (
                  <Button key={id} asChild size="sm" variant="secondary">
                    <Link to="/missao/$missaoId" params={{ missaoId: prev.id }}>
                      Ir para {getOperationMeta(prev.id).code}
                      <ArrowUpRight className="size-3.5" />
                    </Link>
                  </Button>
                );
              })}
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2 border-t border-border pt-4">
          <Button asChild className="flex-1">
            <Link to="/missao/$missaoId" params={{ missaoId: mission.id }}>
              {primaryLabel}
              <ArrowUpRight className="size-4" />
            </Link>
          </Button>
          {status === "concluida" && activeSim?.status === "ended" && (
            <Button variant="outline" onClick={startFreshAttempt}>
              <RotateCcw className="size-4" />
              Nova tentativa
            </Button>
          )}
        </div>
      )}
    </aside>
  );
}
