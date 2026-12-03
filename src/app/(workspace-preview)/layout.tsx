import type { ReactNode } from "react";

export const metadata = {
  title: "Workspace Preview · SECE",
  robots: { index: false, follow: false },
};

export default function WorkspacePreviewLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head><meta name="color-scheme" content="light dark" /></head>
      <body className="workspace-preview-body" data-surface="workspace-preview">{children}</body>
    </html>
  );
}
