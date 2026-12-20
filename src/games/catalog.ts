import { topicsWithContent } from "@/lessons";
import { gameName, gamesFor, hasGames, type GameId } from "./index";

/** A game as players see it: "write" is the memory game on topics that practise writing numbers. */
export type GameName = ReturnType<typeof gameName>;

export type CatalogGame = {
  name: GameName;
  id: GameId;
  /** Topic slugs that offer this game, in textbook order. */
  topics: string[];
};

/** Every game, grade by grade, with the topics it can be played on. */
export function gameCatalog() {
  const byGrade = new Map<number, Map<GameName, CatalogGame>>();
  for (const { grade, slug } of topicsWithContent()) {
    if (!hasGames(grade, slug)) continue;
    const games = byGrade.get(grade) ?? new Map<GameName, CatalogGame>();
    byGrade.set(grade, games);
    for (const id of gamesFor(grade, slug)) {
      const name = gameName(grade, slug, id);
      const entry = games.get(name) ?? { name, id, topics: [] };
      entry.topics.push(slug);
      games.set(name, entry);
    }
  }
  return [...byGrade]
    .sort(([a], [b]) => a - b)
    .map(([grade, games]) => ({ grade, games: [...games.values()] }));
}

export const findCatalogGame = (grade: number, name: string) =>
  gameCatalog()
    .find((g) => g.grade === grade)
    ?.games.find((g) => g.name === name);
