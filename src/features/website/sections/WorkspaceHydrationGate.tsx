"use client";

import { useEffect, type ReactNode } from "react";

export function WorkspaceHydrationGate({ children }: { children: ReactNode }) {
  useEffect(() => {
    const root = document.getElementById("workspaces");
    if (!root) return;

    root.dataset.hydrated = "true";
    root.dispatchEvent(new Event("sece:hydrated"));
  }, []);

  return children;
}
