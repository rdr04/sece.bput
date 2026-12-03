export type WorkspaceId =
  | "student"
  | "faculty"
  | "hod"
  | "super-admin"
  | "general-secretary"
  | "joint-secretary"
  | "technical-secretary-hardware"
  | "technical-secretary-software"
  | "software-head"
  | "treasurer"
  | "event-coordinator"
  | "project-coordinator"
  | "research-coordinator"
  | "media-coordinator"
  | "design-coordinator"
  | "documentation-coordinator";

export type PrimaryIdentityType = "student" | "faculty" | "hod" | "administrator";
export type AppointmentStatus =
  | "pending-approval"
  | "invitation-issued"
  | "awaiting-activation"
  | "active"
  | "suspended"
  | "expired"
  | "revoked";
export type ApprovalStage =
  | "draft"
  | "submitted"
  | "under-review"
  | "changes-requested"
  | "approved"
  | "ready-to-publish"
  | "published";
export type ModuleCategory = "WORKSPACE" | "ACTIVITY & GROWTH" | "PREFERENCES" | "OPERATIONS" | "REPORTS" | "ADMINISTRATION";

export interface WorkspaceModule {
  id: string;
  label: string;
  category: ModuleCategory;
  summary: string;
  icon: string;
  kind: "overview" | "collection" | "workflow" | "report" | "settings";
}

export interface WorkspaceDefinition {
  id: WorkspaceId;
  name: string;
  shortName: string;
  kind: "permanent" | "council";
  designation?: string;
  department: string;
  description: string;
  welcome: string;
  modules: WorkspaceModule[];
}

export interface WorkspaceMembership {
  workspaceId: WorkspaceId;
  status: AppointmentStatus;
  appointmentUid?: string;
  startsAt?: string;
  endsAt?: string;
  section?: string;
}

export interface MockIdentity {
  userId: string;
  registrationNumber: string;
  name: string;
  email: string;
  avatar: {
    initials: string;
    color: string;
  };
  primaryIdentity: PrimaryIdentityType;
  memberships: WorkspaceMembership[];
  permissions: string[];
  department: string;
}

export interface MockAppointment {
  id: string;
  userId: string;
  registrationNumber: string;
  email: string;
  designation: string;
  workspaceId: WorkspaceId;
  appointmentUid: string;
  section: string;
  startsAt: string;
  endsAt: string;
  status: AppointmentStatus;
  requiredApproval: string;
}

export interface CouncilDesignationConfiguration {
  workspaceId: WorkspaceId;
  designation: string;
  section: string;
  appointmentUid: string;
  creationUid: string;
  requiredApproval: string;
  permissions: string[];
}

export interface ApprovalRecord {
  id: string;
  title: string;
  kind: "event" | "project" | "publication";
  ownerUserId: string;
  coordinatorWorkspace: WorkspaceId;
  secretaryWorkspace?: WorkspaceId;
  stage: ApprovalStage;
  updatedAt: string;
  description: string;
}

export interface WorkspacePreviewSession {
  userId: string;
  activeWorkspaceId: WorkspaceId;
  activeModuleId: string;
}

export interface WorkspacePreviewServices {
  getIdentities(): MockIdentity[];
  getIdentity(userId: string): MockIdentity | null;
  getWorkspace(workspaceId: string): WorkspaceDefinition | null;
  getAuthorizedWorkspaces(userId: string): WorkspaceDefinition[];
  canAccessWorkspace(userId: string, workspaceId: string): boolean;
  getSession(): WorkspacePreviewSession | null;
  listCouncilDesignations(): CouncilDesignationConfiguration[];
  startSession(userId: string, workspaceId?: WorkspaceId): WorkspacePreviewSession | null;
  endSession(): void;
  switchWorkspace(workspaceId: WorkspaceId): WorkspacePreviewSession | null;
  setActiveModule(moduleId: string): WorkspacePreviewSession | null;
  listAppointments(): MockAppointment[];
  getVisibleAppointments(userId: string, workspaceId: WorkspaceId): MockAppointment[];
  canCreateAppointment(userId: string, workspaceId: WorkspaceId): boolean;
  findAppointmentByUid(appointmentUid: string): MockAppointment | null;
  createAppointment(appointment: MockAppointment, requestedByUserId: string): MockAppointment[];
  setAppointmentStatus(id: string, status: AppointmentStatus, changedByUserId: string): MockAppointment[];
  listApprovalRecords(): ApprovalRecord[];
  getVisibleApprovalRecords(userId: string, workspaceId: WorkspaceId): ApprovalRecord[];
  getAvailableApprovalTransitions(userId: string, workspaceId: WorkspaceId, recordId: string): ApprovalStage[];
  transitionApproval(id: string, stage: ApprovalStage, changedByUserId: string, workspaceId: WorkspaceId): ApprovalRecord[];
}

export type ThemePreference = "light" | "dark" | "system";
export type DisplayDensity = "compact" | "comfortable";
export type ProfileVisibility = "members" | "public" | "private";

export interface AccountSettingsPreferences {
  emailNotifications: boolean;
  inAppNotifications: boolean;
  eventReminders: boolean;
  projectUpdates: boolean;
  communityUpdates: boolean;
  profileVisibility: ProfileVisibility;
  contactInformationVisible: boolean;
}

export interface UserAppearancePreferences {
  theme: ThemePreference;
  animationsEnabled: boolean;
  defaultWorkspaceId?: WorkspaceId;
}

export interface DashboardWidgetDefinition {
  id: string;
  label: string;
  description: string;
  required: boolean;
}

export interface WorkspaceDashboardPreferences {
  density: DisplayDensity;
  widgetOrder: string[];
  hiddenWidgetIds: string[];
}

export interface WorkspacePreferenceService {
  getAccountSettings(userId: string): AccountSettingsPreferences;
  updateAccountSettings(userId: string, changes: Partial<AccountSettingsPreferences>): AccountSettingsPreferences;
  getAppearance(userId: string): UserAppearancePreferences;
  updateAppearance(userId: string, changes: Partial<UserAppearancePreferences>, authorizedWorkspaceIds: WorkspaceId[]): UserAppearancePreferences;
  getWorkspaceDashboard(userId: string, workspaceId: WorkspaceId, widgets: DashboardWidgetDefinition[]): WorkspaceDashboardPreferences;
  updateWorkspaceDashboard(userId: string, workspaceId: WorkspaceId, changes: Partial<WorkspaceDashboardPreferences>, widgets: DashboardWidgetDefinition[]): WorkspaceDashboardPreferences;
  resetPersonalization(userId: string, workspaceId: WorkspaceId, widgets: DashboardWidgetDefinition[]): void;
}
