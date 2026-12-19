import { notFound } from "next/navigation";
import { findTopic } from "@/content/topics";
import { workbookFor } from "@/content/workbook";
import { hasGames } from "@/games";
import { hasTopic, topicsWithContent } from "@/lessons";

export type TopicNeed = "any" | "workbook" | "games";

/** Reads grade + topic from route params; 404 unless the topic has what the page needs. */
export async function readTeacherTopic(params: Promise<{ grade: string; topic: string }>, need: TopicNeed = "any") {
  const { grade: g, topic: slug } = await params;
  const grade = Number(g);
  const topic = findTopic(grade, slug);
  const ok =
    need === "workbook" ? !!workbookFor(grade, slug) : need === "games" ? hasGames(grade, slug) : hasTopic(grade, slug);
  if (!topic || !ok) notFound();
  return { grade, slug, topic };
}

export function teacherTopicParams(need: TopicNeed = "any") {
  return topicsWithContent()
    .filter(({ grade, slug }) => (need === "workbook" ? !!workbookFor(grade, slug) : need === "games" ? hasGames(grade, slug) : true))
    .map(({ grade, slug }) => ({ grade: String(grade), topic: slug }));
}
