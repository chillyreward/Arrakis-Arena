import { notFound } from "next/navigation";
import { ALL_PATHS, getPath } from "@/lib/teach/paths";
import LessonPlayer from "@/components/teach/LessonPlayer";

export function generateStaticParams() { return ALL_PATHS.flatMap((p) => p.lessons.map((l) => ({ id: p.id, lesson: l.id }))); }
export function generateMetadata({ params }: { params: { id: string; lesson: string } }) { const l = getPath(params.id)?.lessons.find((x) => x.id === params.lesson); return { title: l?.title ?? "Lesson" }; }
export default function LessonPage({ params }: { params: { id: string; lesson: string } }) {
  const path = getPath(params.id);
  const i = path?.lessons.findIndex((l) => l.id === params.lesson) ?? -1;
  if (!path || i < 0) notFound();
  return <LessonPlayer path={path} lesson={path.lessons[i]} nextId={path.lessons[i + 1]?.id ?? null} />;
}
