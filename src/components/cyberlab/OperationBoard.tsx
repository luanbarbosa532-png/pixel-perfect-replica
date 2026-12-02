import {
  Activity,
  AlertTriangle,
  Bug,
  CheckCircle2,
  Fish,
  KeyRound,
  Link2,
  Mail,
  Search,
  ShieldCheck,
  Waves,
  Waypoints,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { visibleEntities } from "@/lib/cyberlab/engine";
import { getOperationMeta } from "@/lib/cyberlab/campaignMeta";
import type { Entity, MissionDef, SimState } from "@/lib/cyberlab/types";
import { cn } from "@/lib/utils";

function EntityCard({
  e,
  s,
  run,
  badge,
}: {
  e: Entity;
  s: SimState;
  run: (c: string, src: "painel") => void;
  badge?: string;
}) {
  const done = s.investigated.includes(e.id);
  const linked = s.linkedEvidence?.includes(e.id);
  return (
    <article
      className={cn(
        "rounded-md border p-3 transition-colors",
        done ? "border-primary/40 bg-card" : "border-border bg-secondary/30",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] text-accent">
          {e.id} · {badge ?? e.kind}
        </span>
        {done ? (
          <span className="flex items-center gap-1 font-mono text-[10px] text-primary">
            <CheckCircle2 className="size-3" aria-hidden />
            Analisado
          </span>
        ) : (
          <span className="font-mono text-[10px] text-warning">Pendente</span>
        )}
      </div>
      <p className="mt-1.5 text-sm font-medium">{e.label}</p>
      <p className="mt-1 text-xs text-muted-foreground">{done ? e.finding : e.summary}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {!done && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => run(`investigate ${e.id}`, "painel")}
          >
            <Search className="size-3.5" />
            Analisar
          </Button>
        )}
        {done && (
          <Button
            size="sm"
            variant="outline"
            disabled={linked}
            onClick={() => run(`link ${e.id}`, "painel")}
          >
            <Link2 className="size-3.5" />
            {linked ? "Associado" : "Associar ao caso"}
          </Button>
        )}
      </div>
    </article>
  );
}

export function OperationBoard({
  def,
  s,
  run,
}: {
  def: MissionDef;
  s: SimState;
  run: (c: string, src: "painel") => void;
}) {
  const meta = getOperationMeta(def.id);
  const vis = visibleEntities(def, s);
  const byId = (id: string) => vis.find((e) => e.id === id);
  const latest = s.history[s.history.length - 1];

  if (def.id === "m1-phishing") {
    const msgs = vis.filter((e) => e.kind === "mensagem");
    const domains = vis.filter((e) => e.kind === "dominio");
    const rest = vis.filter((e) => e.kind !== "mensagem" && e.kind !== "dominio");
    return (
      <div className="min-h-[520px] space-y-5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <Fish className="size-5 text-accent" aria-hidden />
            <div>
              <p className="font-mono text-[10px] text-accent">
                {meta.code} · {meta.codename}
              </p>
              <h2 className="text-sm font-semibold">
                Inspetor de comunicações e cabeçalhos fictícios
              </h2>
            </div>
          </div>
          <span className="font-mono text-[10px] text-muted-foreground">SPF · DKIM · PROXY</span>
        </div>
        <div>
          <h3 className="section-heading flex items-center gap-1.5">
            <Mail className="size-3.5 text-accent" aria-hidden />
            Mensagens reportadas ({msgs.length})
          </h3>
          <div className="mt-2.5 grid gap-3 md:grid-cols-2">
            {msgs.map((e) => (
              <EntityCard key={e.id} e={e} s={s} run={run} badge="E-MAIL" />
            ))}
          </div>
        </div>
        {domains.length > 0 && (
          <div>
            <h3 className="section-heading">Domínios correlacionados</h3>
            <div className="mt-2.5 grid gap-3 md:grid-cols-2">
              {domains.map((e) => (
                <EntityCard key={e.id} e={e} s={s} run={run} badge="DOMÍNIO" />
              ))}
            </div>
          </div>
        )}
        {rest.length > 0 && (
          <div>
            <h3 className="section-heading">Proxy e identidades expostas</h3>
            <div className="mt-2.5 grid gap-3 md:grid-cols-2">
              {rest.map((e) => (
                <EntityCard key={e.id} e={e} s={s} run={run} />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (def.id === "m2-forca-bruta") {
    const ips = vis.filter((e) => e.kind === "ip");
    const others = vis.filter((e) => e.kind !== "ip");
    return (
      <div className="min-h-[520px] space-y-5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <KeyRound className="size-5 text-warning" aria-hidden />
            <div>
              <p className="font-mono text-[10px] text-warning">
                {meta.code} · {meta.codename}
              </p>
              <h2 className="text-sm font-semibold">Monitor de autenticação e padrões de acesso</h2>
            </div>
          </div>
          <span className="font-mono text-[10px] text-muted-foreground">CICLO {s.tick}</span>
        </div>
        {ips.length > 0 && (
          <div>
            <h3 className="section-heading">Comparação de origens (IP externo vs NAT legítimo)</h3>
            <div className="mt-2.5 grid gap-3 md:grid-cols-2">
              {ips.map((e) => (
                <EntityCard key={e.id} e={e} s={s} run={run} badge="ORIGEM IP" />
              ))}
            </div>
          </div>
        )}
        <div>
          <h3 className="section-heading">Alertas, registros de login e contas</h3>
          <div className="mt-2.5 grid gap-3 md:grid-cols-2">
            {others.map((e) => (
              <EntityCard key={e.id} e={e} s={s} run={run} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (def.id === "m3-ddos") {
    return (
      <div className="min-h-[520px] space-y-5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <Waves className="size-5 text-destructive" aria-hidden />
            <div>
              <p className="font-mono text-[10px] text-destructive">
                {meta.code} · {meta.codename}
              </p>
              <h2 className="text-sm font-semibold">
                Telemetria de disponibilidade e tráfego simulado
              </h2>
            </div>
          </div>
          <span className="font-mono text-[10px] text-muted-foreground">DADOS SIMULADOS</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-md border border-destructive/40 bg-destructive/5 p-3">
            <p className="font-mono text-[10px] text-destructive">TRÁFEGO ANÔMALO</p>
            <p className="mt-1 font-display text-2xl font-bold">{latest?.attack ?? 0} req/s</p>
          </div>
          <div className="rounded-md border border-accent/40 bg-accent/5 p-3">
            <p className="font-mono text-[10px] text-accent">CLIENTES LEGÍTIMOS</p>
            <p className="mt-1 font-display text-2xl font-bold">{latest?.legit ?? 0} req/s</p>
          </div>
          <div className="rounded-md border border-border bg-secondary/30 p-3">
            <p className="font-mono text-[10px] text-muted-foreground">DISPONIBILIDADE</p>
            <p className="mt-1 font-display text-2xl font-bold">{Math.round(s.health)}%</p>
            <Progress value={s.health} className="mt-2" />
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {vis.map((e) => (
            <EntityCard key={e.id} e={e} s={s} run={run} />
          ))}
        </div>
      </div>
    );
  }

  if (def.id === "m4-malware") {
    const chain = [
      { step: "1. Origem", label: "outlook.exe → anexo fatura_pdf.exe", id: "ARQ-FATURA" },
      { step: "2. Persistência", label: "HKCU\\...\\Run\\Sync → upd.exe", id: "HOST-PC17" },
      { step: "3. Comando e Controle", label: "update-sync.example:443 (60 s)", id: "NET-C2" },
    ];
    return (
      <div className="min-h-[520px] space-y-5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <Bug className="size-5 text-warning" aria-hidden />
            <div>
              <p className="font-mono text-[10px] text-warning">
                {meta.code} · {meta.codename}
              </p>
              <h2 className="text-sm font-semibold">
                Bancada de análise forense digital (amostra inerte)
              </h2>
            </div>
          </div>
          <span className="font-mono text-[10px] text-muted-foreground">CADEIA DE EXECUÇÃO</span>
        </div>
        <div className="grid gap-2 md:grid-cols-3">
          {chain.map((c) => {
            const revealed = !!byId(c.id);
            const analyzed = s.investigated.includes(c.id);
            return (
              <div
                key={c.id}
                className={cn(
                  "rounded-md border p-3 text-xs",
                  analyzed
                    ? "border-primary/50 bg-primary/5"
                    : revealed
                      ? "border-warning/50 bg-warning/5"
                      : "border-dashed border-border opacity-60",
                )}
              >
                <p className="font-mono text-[10px] text-accent">{c.step}</p>
                <p className="mt-1 font-mono text-[11px]">
                  {analyzed
                    ? c.label
                    : revealed
                      ? `${c.id} · aguardando análise`
                      : "Aguardando descoberta no alerta"}
                </p>
              </div>
            );
          })}
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {vis.map((e) => (
            <EntityCard key={e.id} e={e} s={s} run={run} />
          ))}
        </div>
      </div>
    );
  }

  // OP-00 Triagem & OP-05 Operação Aurora (Multivetor)
  const isFinal = def.id === "m5-final";
  const vectors = isFinal
    ? [
        { name: "DDoS", done: s.applied.includes("block:FAIXA-BOT") },
        { name: "Phishing", done: s.applied.includes("block:DOM-FALSO") },
        { name: "Credencial VPN", done: s.applied.includes("reset:ACC-PEDRO") },
        {
          name: "Malware & C2",
          done: s.applied.includes("isolate:HOST-ENG04") && s.applied.includes("block:NET-C2"),
        },
      ]
    : [];

  return (
    <div className="min-h-[520px] space-y-5 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          {isFinal ? (
            <Waypoints className="size-5 text-accent" aria-hidden />
          ) : (
            <ShieldCheck className="size-5 text-primary" aria-hidden />
          )}
          <div>
            <p className="font-mono text-[10px] text-accent">
              {meta.code} · {meta.codename}
            </p>
            <h2 className="text-sm font-semibold">
              {isFinal ? "Matriz de correlação multivetor" : "Painel de triagem operacional"}
            </h2>
          </div>
        </div>
        <span className="flex items-center gap-1 font-mono text-[10px] text-muted-foreground">
          <Activity className="size-3" aria-hidden />
          {s.investigated.length}/{vis.length} visíveis analisados
        </span>
      </div>
      {isFinal && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {vectors.map((v) => (
            <div
              key={v.name}
              className={cn(
                "rounded-md border p-2.5 text-xs",
                v.done
                  ? "border-primary/50 bg-primary/10 text-primary"
                  : "border-warning/40 bg-warning/5 text-warning",
              )}
            >
              <p className="font-mono text-[10px]">{v.done ? "CONTIDO" : "ATIVO"}</p>
              <p className="mt-1 font-semibold text-foreground">{v.name}</p>
            </div>
          ))}
        </div>
      )}
      <div className="grid gap-3 md:grid-cols-2">
        {vis.map((e) => (
          <EntityCard key={e.id} e={e} s={s} run={run} />
        ))}
      </div>
      {s.critical && (
        <p className="flex items-center gap-2 rounded-md border border-destructive/50 bg-destructive/10 p-3 text-xs text-destructive">
          <AlertTriangle className="size-4 shrink-0" aria-hidden />
          {s.critical}
        </p>
      )}
    </div>
  );
}
