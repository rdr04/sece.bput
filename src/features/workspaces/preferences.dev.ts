import type {
  AccountSettingsPreferences,
  DashboardWidgetDefinition,
  DisplayDensity,
  ProfileVisibility,
  ThemePreference,
  UserAppearancePreferences,
  WorkspaceDashboardPreferences,
  WorkspaceId,
  WorkspacePreferenceService,
} from "./model";

const defaultAccountSettings: AccountSettingsPreferences = {
  emailNotifications: true,
  inAppNotifications: true,
  eventReminders: true,
  projectUpdates: true,
  communityUpdates: true,
  profileVisibility: "members",
  contactInformationVisible: false,
};

const defaultAppearance: UserAppearancePreferences = {
  theme: "system",
  animationsEnabled: true,
};

const accountSettings = new Map<string, AccountSettingsPreferences>();
const appearanceSettings = new Map<string, UserAppearancePreferences>();
const dashboardSettings = new Map<string, WorkspaceDashboardPreferences>();
const dashboardKey = (userId: string, workspaceId: WorkspaceId) => JSON.stringify([userId, workspaceId]);

function defaultDashboard(widgets: DashboardWidgetDefinition[]): WorkspaceDashboardPreferences {
  return {
    density: "comfortable",
    widgetOrder: widgets.map((widget) => widget.id),
    hiddenWidgetIds: [],
  };
}

function normalizeDashboard(
  value: WorkspaceDashboardPreferences,
  widgets: DashboardWidgetDefinition[],
): WorkspaceDashboardPreferences {
  const knownIds = new Set(widgets.map((widget) => widget.id));
  const ordered = value.widgetOrder.filter((id, index, list) => knownIds.has(id) && list.indexOf(id) === index);
  widgets.forEach((widget) => {
    if (!ordered.includes(widget.id)) ordered.push(widget.id);
  });
  const hidden = new Set(value.hiddenWidgetIds.filter((id) =>
    widgets.some((widget) => widget.id === id && !widget.required),
  ));
  return {
    density: value.density === "compact" ? "compact" : "comfortable",
    widgetOrder: ordered,
    hiddenWidgetIds: [...hidden],
  };
}

export function createWorkspacePreferenceService(): WorkspacePreferenceService {
  return {
    getAccountSettings: (userId) => ({ ...(accountSettings.get(userId) ?? defaultAccountSettings) }),
    updateAccountSettings: (userId, changes) => {
      const current = accountSettings.get(userId) ?? defaultAccountSettings;
      const next = {
        ...current,
        ...changes,
      };
      next.profileVisibility = (["members", "public", "private"] as ProfileVisibility[]).includes(next.profileVisibility)
        ? next.profileVisibility
        : current.profileVisibility;
      accountSettings.set(userId, next);
      return { ...next };
    },
    getAppearance: (userId) => ({ ...(appearanceSettings.get(userId) ?? defaultAppearance) }),
    updateAppearance: (userId, changes, authorizedWorkspaceIds) => {
      const current = appearanceSettings.get(userId) ?? defaultAppearance;
      const next = { ...current, ...changes };
      next.theme = (["light", "dark", "system"] as ThemePreference[]).includes(next.theme)
        ? next.theme
        : current.theme;
      if (next.defaultWorkspaceId && !authorizedWorkspaceIds.includes(next.defaultWorkspaceId)) {
        next.defaultWorkspaceId = current.defaultWorkspaceId;
      }
      if (!next.animationsEnabled) next.animationsEnabled = false;
      appearanceSettings.set(userId, next);
      return { ...next };
    },
    getWorkspaceDashboard: (userId, workspaceId, widgets) => {
      const key = dashboardKey(userId, workspaceId);
      const current = dashboardSettings.get(key) ?? defaultDashboard(widgets);
      return structuredClone(normalizeDashboard(current, widgets));
    },
    updateWorkspaceDashboard: (userId, workspaceId, changes, widgets) => {
      const key = dashboardKey(userId, workspaceId);
      const current = dashboardSettings.get(key) ?? defaultDashboard(widgets);
      const next = normalizeDashboard({ ...current, ...changes }, widgets);
      dashboardSettings.set(key, structuredClone(next));
      return structuredClone(next);
    },
    resetPersonalization: (userId, workspaceId, widgets) => {
      appearanceSettings.set(userId, { ...defaultAppearance, defaultWorkspaceId: undefined });
      dashboardSettings.set(dashboardKey(userId, workspaceId), defaultDashboard(widgets));
    },
  };
}

export const workspacePreferenceService = createWorkspacePreferenceService();

export type { DisplayDensity };
