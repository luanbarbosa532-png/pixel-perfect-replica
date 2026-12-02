import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Radio, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MISSIONS } from "@/lib/cyberlab/missions";
import { getOperationMeta, developedCompetencies } from "@/lib/cyberlab/campaignMeta";
import { nextMission, missionStatus, type ProgressData } from "@/lib/cyberlab/progress";
import { cn } from "@/lib/utils";

export function ShiftBriefing({ data }: { data: ProgressData }) {
  const current = MISSIONS.find((m) => data.active[m.id]?.status === "active") ?? nextMission(data);
  const state = current ? data.active[current.id] : undefined;
  const skills = developedCompetencies(data);
  return (
    <section className="mb-6 border-y border-border py-6" aria-label="Briefing do turno">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-mono text-xs text-accent">
          <Radio className="size-4" /> SOC ATLÂNTICO / TURNO DE {data.demo?.name.toUpperCase()}
        </p>
        <span className="font-mono text-xs text-warning">
          TREINAMENTO LOCAL · INCIDENTES FICTÍCIOS
        </span>
      </div>
      <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <p className="section-heading">
            {state?.status === "active" ? "Investigação em andamento" : "Próxima operação"}
          </p>
          <h2 className="mt-2 text-2xl font-bold">
            {current ? getOperationMeta(current.id).codename : "Campanha concluída"}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            {current?.briefing ??
              "Todas as operações foram aprovadas. Seus relatórios e tentativas permanecem disponíveis."}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {current && (
              <Button asChild>
                <Link to="/missao/$missaoId" params={{ missaoId: current.id }}>
                  {state?.status === "active" ? "Continuar investigação" : "Abrir investigação"}
                  <ArrowUpRight />
                </Link>
              </Button>
            )}
            <Button asChild variant="outline">
              <Link to="/campanha">
                Central de Campanhas
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
          {skills.length > 0 && (
            <p className="mt-4 text-xs text-muted-foreground">
              <span className="text-primary">Competências confirmadas:</span>{" "}
              {skills.slice(-3).join(" · ")}
            </p>
          )}
        </div>
        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck className="size-4 text-accent" />
            <h3 className="section-heading">Rede de operações</h3>
          </div>
          <div className="relative">
            <svg
              viewBox="0 0 600 200"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <path
                d="M 100 45 H 500 M 100 150 H 500 M 100 45 V 150 M 300 45 V 150 M 500 45 V 150"
                fill="none"
                stroke="var(--border)"
                strokeWidth="2"
                strokeDasharray="5 5"
              />
            </svg>
            <ul className="relative grid grid-cols-3 gap-3">
              {MISSIONS.map((m) => {
                const status = missionStatus(m, data);
                const meta = getOperationMeta(m.id);
                return (
                  <li key={m.id}>
                    <Button
                      asChild
                      variant="ghost"
                      className={cn(
                        "block h-auto w-full whitespace-normal rounded-md border bg-card p-3 text-left",
                        status === "concluida"
                          ? "border-primary/50"
                          : status === "em andamento"
                            ? "border-warning/50"
                            : "border-border",
                      )}
                    >
                      <Link
                        to={status === "bloqueada" ? "/campanha" : "/missao/$missaoId"}
                        params={{ missaoId: m.id }}
                      >
                        <span
                          className={cn(
                            "block font-mono text-xs",
                            status === "concluida"
                              ? "text-primary"
                              : status === "em andamento"
                                ? "text-warning"
                                : "text-accent",
                          )}
                        >
                          {meta.code}
                        </span>
                        <span className="mt-1 block text-xs">
                          {m.order === 0
                            ? "Triagem"
                            : m.order === 5
                              ? "Aurora"
                              : meta.codename.split(":")[0]}
                        </span>
                        <span className="mt-2 block text-[11px] text-muted-foreground">
                          {status === "concluida"
                            ? "Concluída"
                            : status === "disponivel"
                              ? "Disponível"
                              : status === "bloqueada"
                                ? "Bloqueada"
                                : "Em andamento"}
                        </span>
                      </Link>
                    </Button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
