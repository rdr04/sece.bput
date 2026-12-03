"use client";

import { useEffect, useState } from "react";
import type {
  AccountSettingsPreferences,
  DashboardWidgetDefinition,
  UserAppearancePreferences,
  WorkspaceDashboardPreferences,
  WorkspaceId,
} from "./model";
import { appointmentFixtures, identities, workspaces } from "./fixtures.dev";
import { workspacePreferenceService } from "./preferences.dev";
import { workspacePreviewServices } from "./services.dev";
import { WorkspacePersonalize } from "./WorkspacePersonalize";
import { WorkspaceSettings } from "./WorkspaceSettings";
import "./workspace-preview.css";

const legacyUserBySurface = {
  student: "ST2K8M4Q",
  software: "ST9R2L6P",
} as const;

const legacyWidgets: DashboardWidgetDefinition[] = [
  { id: "welcome", label: "Welcome banner", description: "Student workspace introduction.", required: false },
  { id: "metrics", label: "Workspace facts", description: "Your projects, learning and activity summary.", required: false },
  { id: "destinations", label: "Workspace shortcuts", description: "Quick links to student workspace modules.", required: false },
];

export function LegacyWorkspacePreferences({
  surface,
  mode,
}: {
  surface: "student" | "software";
  mode: "settings" | "personalize";
}) {
  if (process.env.NODE_ENV !== "development") {
    return <p role="status">Personal settings are available in the development UI preview only.</p>;
  }
  return <LegacyWorkspacePreferencesDevelopment surface={surface} mode={mode} />;
}

function LegacyWorkspacePreferencesDevelopment({
  surface,
  mode,
}: {
  surface: "student" | "software";
  mode: "settings" | "personalize";
}) {
  const identity = identities[legacyUserBySurface[surface]];
  const workspaceId: WorkspaceId = surface === "student" ? "student" : "software-head";
  const workspace = workspaces[workspaceId];
  const authorizedWorkspaces = workspacePreviewServices.getAuthorizedWorkspaces(identity.userId);
  const appointments = appointmentFixtures.filter((item) => item.userId === identity.userId);
  const appointment = appointments.find((item) => item.workspaceId === workspaceId);
  const [appearance, setAppearance] = useState<UserAppearancePreferences>(() => workspacePreferenceService.getAppearance(identity.userId));
  const [accountSettings, setAccountSettings] = useState<AccountSettingsPreferences>(() => workspacePreferenceService.getAccountSettings(identity.userId));
  const [dashboardPreferences, setDashboardPreferences] = useState<WorkspaceDashboardPreferences>(() =>
    workspacePreferenceService.getWorkspaceDashboard(identity.userId, workspaceId, legacyWidgets),
  );
  const [systemDark, setSystemDark] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const theme = appearance.theme === "system" ? (systemDark ? "dark" : "light") : appearance.theme;
  const motionEnabled = appearance.animationsEnabled && !reducedMotion;
  const contentWidgets = legacyWidgets;

  useEffect(() => {
    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateColorScheme = () => setSystemDark(colorScheme.matches);
    const updateMotionPreference = () => setReducedMotion(motionPreference.matches);
    updateColorScheme();
    updateMotionPreference();
    colorScheme.addEventListener("change", updateColorScheme);
    motionPreference.addEventListener("change", updateMotionPreference);
    return () => {
      colorScheme.removeEventListener("change", updateColorScheme);
      motionPreference.removeEventListener("change", updateMotionPreference);
    };
  }, []);

  useEffect(() => {
    document.body.classList.add("sece-preferences-open");
    document.body.classList.toggle("sece-preferences-dark", theme === "dark");
    document.body.classList.toggle("darkmode", surface === "software" && theme === "dark");
    document.body.dataset.density = dashboardPreferences.density;
    document.body.dataset.motion = motionEnabled ? "full" : "reduced";
    return () => {
      document.body.classList.remove("sece-preferences-open");
    };
  }, [dashboardPreferences.density, motionEnabled, surface, theme]);

  useEffect(() => {
    if (surface !== "student") return;
    const overview = document.getElementById("dash-overview");
    if (!overview) return;
    const elements: Record<string, HTMLElement | null> = {
      welcome: overview.querySelector<HTMLElement>(".dash-hero"),
      metrics: overview.querySelector<HTMLElement>(".dash-metrics"),
      destinations: overview.querySelector<HTMLElement>(".dash-lower"),
    };
    const hidden = new Set(dashboardPreferences.hiddenWidgetIds);
    let cursor: Element | null = overview.querySelector(".dash-intro");
    dashboardPreferences.widgetOrder.forEach((id) => {
      const element = elements[id];
      if (!element) return;
      element.hidden = hidden.has(id);
      if (cursor && cursor.nextElementSibling !== element) cursor.after(element);
      cursor = element;
    });
  }, [dashboardPreferences, surface]);

  const saveAppearance = (changes: Partial<UserAppearancePreferences>) => {
    setAppearance(workspacePreferenceService.updateAppearance(
      identity.userId,
      changes,
      authorizedWorkspaces.map((item) => item.id),
    ));
  };
  const saveDashboard = (changes: Partial<WorkspaceDashboardPreferences>) => {
    setDashboardPreferences(workspacePreferenceService.updateWorkspaceDashboard(
      identity.userId,
      workspaceId,
      changes,
      contentWidgets,
    ));
  };
  const reset = () => {
    workspacePreferenceService.resetPersonalization(identity.userId, workspaceId, contentWidgets);
    setAppearance(workspacePreferenceService.getAppearance(identity.userId));
    setDashboardPreferences(workspacePreferenceService.getWorkspaceDashboard(identity.userId, workspaceId, contentWidgets));
  };

  return (
    <div className="wp-page wp-dashboard wp-legacy-preferences" data-theme={theme} data-density={dashboardPreferences.density} data-motion={motionEnabled ? "full" : "reduced"}>
      <main className="wp-dashboard-main">
        <header className="wp-page-heading">
          <p className="wp-breadcrumb">{workspace.shortName.toUpperCase()} WORKSPACE <span>/</span> PREFERENCES</p>
          <h1>{mode === "settings" ? "Settings" : "Personalize workspace"}</h1>
          <p>{mode === "settings" ? "Account, security, privacy and workspace information." : "Appearance and dashboard behavior for this authorized workspace."}</p>
        </header>
        {mode === "settings" ? (
          <WorkspaceSettings
            identity={identity}
            workspace={workspace}
            authorizedWorkspaces={authorizedWorkspaces}
            appointment={appointment}
            appointments={appointments}
            accountSettings={accountSettings}
            onAccountSettingsChange={(changes) => setAccountSettings(workspacePreferenceService.updateAccountSettings(identity.userId, changes))}
            animationsEnabled={motionEnabled}
          />
        ) : (
          <WorkspacePersonalize
            workspaceId={workspaceId}
            authorizedWorkspaces={authorizedWorkspaces}
            widgets={contentWidgets}
            appearance={appearance}
            dashboardPreferences={dashboardPreferences}
            onAppearanceChange={saveAppearance}
            onDashboardChange={saveDashboard}
            onReset={reset}
          />
        )}
        <p className="wp-preview-note">Development UI preview · No real authentication, session revocation or support service is connected.</p>
      </main>
    </div>
  );
}
