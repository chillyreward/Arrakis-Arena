import { notFound } from "next/navigation";
import { ALL_PATHS, getPath } from "@/lib/teach/paths";
import PathView from "@/components/teach/PathView";

export function generateStaticParams() { return ALL_PATHS.map((p) => ({ id: p.id })); }
export function generateMetadata({ params }: { params: { id: string } }) { const p = getPath(params.id); return { title: p ? `${p.name} Path` : "Path" }; }
export default function PathPage({ params }: { params: { id: string } }) {
  const p = getPath(params.id);
  if (!p) notFound();
  return <PathView path={p} />;
}
