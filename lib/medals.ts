// Pixel medal sprites (striped ribbon + gold coin with a star), one per rank.
import { fromMap, outline, type Grid } from "@/lib/pixelgrid";

const MEDAL = [
  "KAABBBCCBBBAAK",
  "KAABBBCCBBBAAK",
  "KAABBBCCBBBAAK",
  "KAABBBCCBBBAAK",
  "KAABBBCCBBBAAK",
  "KAABBBCCBBBAAK",
  "KAABBBCCBBBAAK",
  "KAABBBCCBBBAAK",
  "KAABBBCCBBBAAK",
  ".KABBBCCBBBAK.",
  "..KABBCCBBAK..",
  "...KABCCBAK...",
  "....KKCCKK....",
  ".....KKKK.....",
  "...KKYYYYKK...",
  "..KYYWYYYYOK..",
  ".KYWYYYYYYOOK.",
  ".KYYYYSYYYYOK.",
  "KYYYYSSSYYYOOK",
  "KYYSSSSSSSYYOK",
  "KYYYSSSSSYYOOK",
  "KYYYSSYSSYYOOK",
  ".KYYSYYYSYYOK.",
  ".KOYYYYYYYOOK.",
  "..KOOYYYYOOK..",
  "...KKOOOOKK...",
  ".....KKKK.....",
];

export type MedalKind = "participant" | "finalist" | "top10" | "winner";
const RIBBONS: Record<MedalKind, [string, string, string]> = {
  participant: ["#2a5bb3", "#3f86f0", "#cfe3ff"],
  finalist: ["#5b2fc4", "#8b5cf6", "#e3d4ff"],
  top10: ["#16883a", "#2fbf5b", "#d9f7c9"],
  winner: ["#b5200f", "#e5484d", "#ffd21f"],
};

export function medalGrid(kind: MedalKind, locked = false): Grid {
  const [a, b, c] = RIBBONS[kind];
  const gold = locked
    ? { Y: "#8a8f9c", O: "#5d616c", W: "#c8ccd4", S: "#aeb2bc" }
    : { Y: "#ffc61a", O: "#d98a00", W: "#fff8c4", S: "#fff1a1" };
  const pal = locked
    ? { K: "#14141a", A: "#3a3d46", B: "#565a65", C: "#7a7e89", ...gold }
    : { K: "#1a1a22", A: a, B: b, C: c, ...gold };
  return outline(fromMap(MEDAL, pal), "rgba(0,0,0,0)");
}
