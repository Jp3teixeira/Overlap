import { describe, expect, it } from "vitest";
import { effectiveStatus, splitSessions } from "./split";

const s = (session_date: string, status: "planeado" | "realizado" | "cancelado" = "planeado") => ({
  session_date,
  start_time: null,
  status,
});

describe("effectiveStatus", () => {
  it("um planeado que já passou conta como realizado", () => {
    expect(effectiveStatus(s("2026-12-10"), "2026-12-16")).toBe("realizado");
    expect(effectiveStatus(s("2026-12-16"), "2026-12-16")).toBe("planeado");
    expect(effectiveStatus(s("2026-12-10", "cancelado"), "2026-12-16")).toBe("cancelado");
  });
});

describe("splitSessions", () => {
  it("próximos de hoje em diante; o resto vai para o histórico", () => {
    const { upcoming, history } = splitSessions(
      [s("2026-12-10"), s("2026-12-20"), s("2026-12-16"), s("2026-12-18", "cancelado")],
      "2026-12-16",
    );
    expect(upcoming.map((x) => x.session_date)).toEqual(["2026-12-16", "2026-12-20"]);
    expect(history.map((x) => x.session_date)).toEqual(["2026-12-18", "2026-12-10"]);
  });
});
