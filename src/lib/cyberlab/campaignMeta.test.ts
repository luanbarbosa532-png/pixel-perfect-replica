import { describe, expect, it } from "vitest";
import { createInitialState, execute, score } from "./engine";
import { MISSIONS } from "./missions";
import { developedCompetencies, getOperationMeta } from "./campaignMeta";
import type { ProgressData } from "./progress";

describe("campaign progression presentation", () => {
  it("only confirms competencies from passed attempts, not selection or an incomplete result", () => {
    const def = MISSIONS[0];
    if (!def) throw new Error("Intro mission missing");
    const initial = createInitialState(def, 0);
    const data: ProgressData = {
      version: 1,
      demo: null,
      lessonsDone: [],
      exercises: {},
      active: { [def.id]: initial },
      attempts: [],
    };
    expect(developedCompetencies(data)).toEqual([]);
    data.attempts.push({
      id: "failed",
      missionId: def.id,
      startedAt: 0,
      endedAt: 1,
      outcome: "concluida",
      score: score(def, initial),
      actions: 0,
      wrongActions: 0,
      critical: null,
    });
    expect(developedCompetencies(data)).toEqual([]);
    let completed = initial;
    for (const cmd of [
      "investigate ALR-001",
      "investigate EVD-001",
      "investigate SRV-PORTAL",
      "report ALR-001",
      "close",
    ])
      completed = execute(def, completed, cmd);
    data.attempts.push({
      id: "passed",
      missionId: def.id,
      startedAt: 0,
      endedAt: 2,
      outcome: "concluida",
      score: score(def, completed),
      actions: 5,
      wrongActions: 0,
      critical: null,
    });
    expect(developedCompetencies(data)).toEqual(getOperationMeta(def.id).competencies);
    expect(developedCompetencies(data)).not.toContain("Análise de cabeçalhos");
  });
});
