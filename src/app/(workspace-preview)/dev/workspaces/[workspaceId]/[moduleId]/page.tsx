import { notFound } from "next/navigation";

export default async function WorkspaceModulePage({
  params,
}: {
  params: Promise<{ workspaceId: string; moduleId: string }>;
}) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { workspaceId, moduleId } = await params;
  const { WorkspacePreview } = await import("@/features/workspaces/WorkspacePreview");
  return <WorkspacePreview mode="dashboard" workspaceId={workspaceId} moduleId={moduleId} />;
}
