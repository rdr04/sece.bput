import { notFound } from "next/navigation";

export default async function WorkspaceSelectorPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  const { WorkspacePreview } = await import("@/features/workspaces/WorkspacePreview");
  return <WorkspacePreview mode="selector" />;
}
