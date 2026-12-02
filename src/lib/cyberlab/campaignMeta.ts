import type { ProgressData } from "./progress";
import { passedMissions } from "./progress";

export interface OperationMeta {
  id: string;
  code: string;
  codename: string;
  sector: string;
  atmosphere: string;
  estimatedMinutes: number;
  competencies: string[];
  tools: string[];
  /** Coordenadas percentuais (0-100) no mapa de inteligência desktop. */
  pos: { x: number; y: number };
  /** Missões conectadas a partir desta no mapa narrativo. */
  leadsTo: string[];
  /** Descoberta narrativa registrada ao concluir esta operação. */
  discovery: string;
  /** Contexto herdado quando a operação anterior foi concluída. */
  carryOverFrom?: { missionId: string; intel: string };
}

export const CAMPAIGN_INFO = {
  name: "Operação Atlântico — Rede de Incidentes",
  subtitle:
    "Quatro incidentes aparentemente isolados em organizações fictícias revelam uma mesma infraestrutura de ataque convergindo para a Operação Aurora.",
};

export const OPERATION_META: Record<string, OperationMeta> = {
  "m0-plantao": {
    id: "m0-plantao",
    code: "OP-00",
    codename: "TRIAGEM: PRIMEIRO PLANTÃO",
    sector: "Núcleo SOC Atlântico",
    atmosphere: "Triagem inicial de alertas, correlação de logs e abertura de chamado.",
    estimatedMinutes: 6,
    competencies: ["Triagem de alertas", "Leitura de logs", "Registro de incidentes"],
    tools: ["Terminal SOC", "Painel de alertas", "Registro de evidências"],
    pos: { x: 12, y: 54 },
    leadsTo: ["m1-phishing"],
    discovery:
      "Procedimento de triagem validado: alertas correlacionados a evidências antes de isolar ativos.",
  },
  "m1-phishing": {
    id: "m1-phishing",
    code: "OP-01",
    codename: "PHISHING: SINAL FANTASMA",
    sector: "Comunicações & Identidade",
    atmosphere: "Cabeçalhos de e-mail, SPF/DKIM, domínios imitadores e rastreio de proxy.",
    estimatedMinutes: 10,
    competencies: ["Análise de cabeçalhos", "Engenharia social", "Contenção de credenciais"],
    tools: ["Inspetor de e-mail", "Logs de proxy", "Quarentena & bloqueio DNS", "Terminal SOC"],
    pos: { x: 32, y: 26 },
    leadsTo: ["m2-forca-bruta", "m4-malware"],
    discovery:
      "Domínios recém-registrados (.example) e páginas falsas de login indicam campanha coordenada de coleta de credenciais.",
    carryOverFrom: {
      missionId: "m0-plantao",
      intel:
        "Após o plantão na Universidade Atlântica, o SOC elevou o monitoramento de caixas de entrada financeiras.",
    },
  },
  "m2-forca-bruta": {
    id: "m2-forca-bruta",
    code: "OP-02",
    codename: "FORÇA BRUTA: ACESSO SOB PRESSÃO",
    sector: "Autenticação & Portais",
    atmosphere: "Linha do tempo de logins, distinção entre NAT legítimo e automação externa.",
    estimatedMinutes: 10,
    competencies: ["Correlação de autenticação", "Mitigação de força bruta", "Proteção de contas"],
    tools: [
      "Monitor de autenticação",
      "Firewall de borda",
      "Política de rate limit",
      "Terminal SOC",
    ],
    pos: { x: 52, y: 70 },
    leadsTo: ["m3-ddos"],
    discovery:
      "O bloco 203.0.113.x automatizou tentativas sem pausa humana até comprometer contas sem MFA.",
    carryOverFrom: {
      missionId: "m1-phishing",
      intel:
        "Credenciais vazadas em campanhas de phishing passaram a ser testadas em portais externos sem MFA.",
    },
  },
  "m3-ddos": {
    id: "m3-ddos",
    code: "OP-03",
    codename: "DDoS: SOBRECARGA",
    sector: "Borda & Disponibilidade",
    atmosphere:
      "Telemetria de tráfego por ciclo, latência p95, erros 503 e proteção de rotas críticas.",
    estimatedMinutes: 12,
    competencies: ["Análise de tráfego", "Proteção de disponibilidade", "Filtragem seletiva"],
    tools: ["Telemetria de tráfego", "Filtro CIDR", "Rate limit em rota", "Terminal SOC"],
    pos: { x: 69, y: 28 },
    leadsTo: ["m5-final"],
    discovery:
      "A botnet simulada 192.0.2.0/24 saturou rotas caras sem cookies — padrão reutilizado como cortina de fumaça.",
    carryOverFrom: {
      missionId: "m2-forca-bruta",
      intel:
        "Enquanto equipes reforçavam autenticação, a mesma infraestrutura passou a testar ataques volumétricos.",
    },
  },
  "m4-malware": {
    id: "m4-malware",
    code: "OP-04",
    codename: "MALWARE: RASTRO INVISÍVEL",
    sector: "Forense Digital & Endpoints",
    atmosphere:
      "Cadeia de processos, hashes fictícios, persistência em registro, C2 e movimento lateral.",
    estimatedMinutes: 14,
    competencies: ["Análise forense digital", "Isolamento de host", "Cadeia de custódia"],
    tools: ["Inspetor forense EDR", "Árvore de processos", "Isolamento de rede", "Terminal SOC"],
    pos: { x: 70, y: 74 },
    leadsTo: ["m5-final"],
    discovery:
      "Anexos com extensão dupla instalaram persistência em Run e beacons C2 a cada 60 s com varredura SMB.",
    carryOverFrom: {
      missionId: "m1-phishing",
      intel:
        "A isca de fatura identificada na OP-01 evoluiu para anexos executáveis direcionados à tesouraria.",
    },
  },
  "m5-final": {
    id: "m5-final",
    code: "OP-05",
    codename: "OPERAÇÃO AURORA: MULTIVETOR",
    sector: "Infraestrutura Crítica",
    atmosphere:
      "Incidente coordenado combinando DDoS como distração, phishing VPN, acesso indevido e malware C2.",
    estimatedMinutes: 18,
    competencies: ["Resposta multivetor", "Priorização sob pressão", "Correlação ponta a ponta"],
    tools: [
      "Matriz multivetor",
      "Telemetria DDoS",
      "Logs VPN & Proxy",
      "Contenção EDR",
      "Terminal SOC",
    ],
    pos: { x: 90, y: 48 },
    leadsTo: [],
    discovery:
      "Campanha encerrada: todos os vetores da Operação Aurora foram correlacionados e contidos.",
    carryOverFrom: {
      missionId: "m4-malware",
      intel:
        "Os padrões de botnet (192.0.2.0/24), phishing de fatura e persistência C2 reaparecem juntos na Aurora Energia.",
    },
  },
};

export function getOperationMeta(id: string): OperationMeta {
  return (
    OPERATION_META[id] ?? {
      id,
      code: "OP",
      codename: id.toUpperCase(),
      sector: "SOC",
      atmosphere: "Operação simulada do CyberLab.",
      estimatedMinutes: 10,
      competencies: ["Investigação SOC"],
      tools: ["Terminal SOC"],
      pos: { x: 50, y: 50 },
      leadsTo: [],
      discovery: "",
    }
  );
}

export function developedCompetencies(d: ProgressData): string[] {
  const passed = passedMissions(d);
  const set = new Set<string>();
  for (const id of passed) {
    const meta = OPERATION_META[id];
    if (meta) meta.competencies.forEach((c) => set.add(c));
  }
  return Array.from(set);
}
