import { describe, expect, it } from "vitest";
import { isOwnMediaPath, newMediaPath } from "./media-path";

const TEAM = "11111111-1111-4111-8111-111111111111";
const OTHER_TEAM = "22222222-2222-4222-8222-222222222222";
const EXERCISE = "33333333-3333-4333-8333-333333333333";
const OTHER_EXERCISE = "44444444-4444-4444-8444-444444444444";

describe("media-path", () => {
  it("um caminho novo passa na própria validação", () => {
    expect(
      isOwnMediaPath(
        newMediaPath(TEAM, "exercises", EXERCISE, "webp"),
        TEAM,
        "exercises",
        EXERCISE,
      ),
    ).toBe(true);
    expect(
      isOwnMediaPath(newMediaPath(TEAM, "exercises", EXERCISE, "jpg"), TEAM, "exercises", EXERCISE),
    ).toBe(true);
  });

  it("rejeita outra equipa, outro dono ou outro tipo", () => {
    const path = newMediaPath(TEAM, "exercises", EXERCISE, "webp");
    expect(isOwnMediaPath(path, OTHER_TEAM, "exercises", EXERCISE)).toBe(false);
    expect(isOwnMediaPath(path, TEAM, "exercises", OTHER_EXERCISE)).toBe(false);
    const otherKind = `${TEAM}/players/${EXERCISE}/${crypto.randomUUID()}.webp`;
    expect(isOwnMediaPath(otherKind, TEAM, "exercises", EXERCISE)).toBe(false);
  });

  it("rejeita caminhos malformados ou com travessia", () => {
    const ok = newMediaPath(TEAM, "exercises", EXERCISE, "webp");
    expect(isOwnMediaPath(`${ok}/extra`, TEAM, "exercises", EXERCISE)).toBe(false);
    expect(
      isOwnMediaPath(`${TEAM}/exercises/${EXERCISE}/../x.webp`, TEAM, "exercises", EXERCISE),
    ).toBe(false);
    expect(
      isOwnMediaPath(`${TEAM}/exercises/${EXERCISE}/foto.webp`, TEAM, "exercises", EXERCISE),
    ).toBe(false);
    expect(
      isOwnMediaPath(
        `${TEAM}/exercises/${EXERCISE}/${crypto.randomUUID()}.png`,
        TEAM,
        "exercises",
        EXERCISE,
      ),
    ).toBe(false);
    expect(isOwnMediaPath("", TEAM, "exercises", EXERCISE)).toBe(false);
  });
});
