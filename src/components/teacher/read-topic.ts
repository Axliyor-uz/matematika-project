import { notFound } from "next/navigation";
import { findTopic } from "@/content/topics";
import { videoFor } from "@/content/videos";
import { workbookFor } from "@/content/workbook";
import { hasGames } from "@/games";
import { hasTopic, topicsWithContent } from "@/lessons";

export type TopicNeed = "any" | "video" | "workbook" | "games";

const has = (need: TopicNeed, grade: number, slug: string) =>
  need === "video"
    ? !!videoFor(grade, slug)
    : need === "workbook"
      ? !!workbookFor(grade, slug)
      : need === "games"
        ? hasGames(grade, slug)
        : hasTopic(grade, slug);

/** Reads grade + topic from route params; 404 unless the topic has what the page needs. */
export async function readTeacherTopic(params: Promise<{ grade: string; topic: string }>, need: TopicNeed = "any") {
  const { grade: g, topic: slug } = await params;
  const grade = Number(g);
  const topic = findTopic(grade, slug);
  const ok = has(need, grade, slug);
  if (!topic || !ok) notFound();
  return { grade, slug, topic };
}

export function teacherTopicParams(need: TopicNeed = "any") {
  return topicsWithContent()
    .filter(({ grade, slug }) => has(need, grade, slug))
    .map(({ grade, slug }) => ({ grade: String(grade), topic: slug }));
}
