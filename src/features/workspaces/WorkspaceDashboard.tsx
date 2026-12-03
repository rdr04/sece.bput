"use client";

import { createElement, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  Code2,
  ExternalLink,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LockKeyhole,
  Newspaper,
  Plus,
  Search,
  Settings,
  Shield,
  UserRound,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { WorkspaceNavigation, type WorkspaceNavigationItem, type WorkspacePanel, type WorkspaceSearchResult } from "@/features/experience/WorkspaceNavigation";
import type {
  ApprovalRecord,
  ApprovalStage,
  AppointmentStatus,
  AccountSettingsPreferences,
  DashboardWidgetDefinition,
  MockAppointment,
  UserAppearancePreferences,
  WorkspaceDashboardPreferences,
  WorkspaceDefinition,
  WorkspaceId,
  WorkspacePreferenceService,
  WorkspacePreviewServices,
  WorkspacePreviewSession,
} from "./model";
import { WorkspacePersonalize } from "./WorkspacePersonalize";
import { WorkspaceSettings } from "./WorkspaceSettings";
import { StatusBadge } from "./WorkspacePreviewPrimitives";

const iconMap: Record<string, LucideIcon> = {
  overview: LayoutDashboard,
  projects: FolderKanban,
  people: Users,
  events: CalendarDays,
  research: BookOpen,
  learning: GraduationCap,
  achievement: BadgeCheck,
  opportunity: ArrowRight,
  messages: Bell,
  activity: Activity,
  profile: UserRound,
  settings: Settings,
  support: CircleHelp,
  appointment: ClipboardCheck,
  approval: Check,
  reports: FileText,
  publication: Newspaper,
  code: Code2,
  deploy: ExternalLink,
  audit: Shield,
  permissions: LockKeyhole,
  roles: Users,
  status: Activity,
  tasks: ClipboardCheck,
  finance: FileText,
  robotics: Wrench,
  electronics: Wrench,
  equipment: Wrench,
  transactions: FileText,
  edit: FileText,
  documents: FileText,
  media: Newspaper,
  design: Wrench,
  website: ExternalLink,
  workspaces: LayoutDashboard,
  students: GraduationCap,
  faculty: GraduationCap,
  review: Check,
  calendar: CalendarDays,
  analytics: Activity,
  id: Shield,
};

const approvalStages: ApprovalStage[] = [
  "draft",
  "submitted",
  "under-review",
  "changes-requested",
  "approved",
  "ready-to-publish",
  "published",
];

function routeFor(workspaceId: WorkspaceId, moduleId: string) {
  return `/dev/workspaces/${workspaceId}/${moduleId}`;
}

function getIcon(icon: string): LucideIcon {
  return iconMap[icon] ?? LayoutDashboard;
}

function canSeeAppointments(moduleId: string, workspaceId: WorkspaceId) {
  return moduleId.includes("appointment") ||
    moduleId.includes("tenure") ||
    moduleId === "member-management" ||
    (workspaceId === "super-admin" && moduleId === "account-status");
}

function canSeeApprovals(moduleId: string) {
  return moduleId.includes("approval") ||
    moduleId.includes("review") ||
    moduleId.includes("submission") ||
    moduleId === "publication-queue";
}

function getDashboardWidgets(hasApprovals: boolean): DashboardWidgetDefinition[] {
  return [
    { id: "welcome", label: "Welcome", description: "Workspace introduction and context.", required: false },
    { id: "metrics", label: "Workspace facts", description: "Role and membership summary.", required: false },
    { id: "destinations", label: "Role destinations", description: "Shortcuts to configured workspace modules.", required: false },
    ...(hasApprovals ? [{ id: "approvals", label: "Approval requirements", description: "Required review work for this workspace.", required: true }] : []),
  ];
}

const preferenceModules: Record<string, WorkspaceDefinition["modules"][number]> = {
  settings: {
    id: "settings",
    label: "Settings",
    category: "PREFERENCES",
    summary: "Manage account, security, privacy and workspace information.",
    icon: "settings",
    kind: "settings",
  },
  personalize: {
    id: "personalize",
    label: "Personalize workspace",
    category: "PREFERENCES",
    summary: "Choose your appearance, display density, motion and dashboard layout.",
    icon: "settings",
    kind: "settings",
  },
};

export function WorkspaceDashboard({
  services,
  preferenceService,
  session,
  workspaceId,
  moduleId,
  onSessionChange,
}: {
  services: WorkspacePreviewServices;
  preferenceService: WorkspacePreferenceService;
  session: WorkspacePreviewSession;
  workspaceId: string;
  moduleId: string;
  onSessionChange: (session: WorkspacePreviewSession | null) => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const workspace = services.getWorkspace(workspaceId as WorkspaceId);
  const identity = services.getIdentity(session.userId);
  const authorized = Boolean(workspace && identity && services.canAccessWorkspace(session.userId, workspace.id));
  const initialAppointments = authorized && workspace && identity
    ? services.getVisibleAppointments(identity.userId, workspace.id)
    : [];
  const initialApprovals = authorized && workspace && identity
    ? services.getVisibleApprovalRecords(identity.userId, workspace.id)
    : [];
  const initialDashboardWidgets = getDashboardWidgets(initialApprovals.length > 0);
  const [panel, setPanel] = useState<WorkspacePanel>(null);
  const [query, setQuery] = useState("");
  const [selectedResult, setSelectedResult] = useState(0);
  const [appearance, setAppearance] = useState<UserAppearancePreferences>(() => preferenceService.getAppearance(session.userId));
  const [accountSettings, setAccountSettings] = useState<AccountSettingsPreferences>(() => preferenceService.getAccountSettings(session.userId));
  const [dashboardPreferences, setDashboardPreferences] = useState<WorkspaceDashboardPreferences>(() =>
    workspace && identity
      ? preferenceService.getWorkspaceDashboard(identity.userId, workspace.id, initialDashboardWidgets)
      : { density: "comfortable", widgetOrder: [], hiddenWidgetIds: [] },
  );
  const [systemDark, setSystemDark] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [notice, setNotice] = useState("");
  const [appointments, setAppointments] = useState<MockAppointment[]>(initialAppointments);
  const [approvals, setApprovals] = useState<ApprovalRecord[]>(initialApprovals);
  const activeModule = workspace?.modules.find((item) => item.id === moduleId) ?? preferenceModules[moduleId] ?? null;
  const dashboardWidgets = useMemo(() => getDashboardWidgets(approvals.length > 0), [approvals.length]);
  const theme = appearance.theme === "system" ? (systemDark ? "dark" : "light") : appearance.theme;
  const motionEnabled = appearance.animationsEnabled && !prefersReducedMotion;

  useEffect(() => {
    const currentWorkspace = services.getWorkspace(workspaceId as WorkspaceId);
    const currentIdentity = services.getIdentity(session.userId);
    const currentModule = currentWorkspace?.modules.find((item) => item.id === moduleId);
    if (!currentWorkspace || !currentIdentity || !currentModule || !services.canAccessWorkspace(session.userId, currentWorkspace.id)) return;
    const activeSession = session.activeWorkspaceId === currentWorkspace.id
      ? session
      : services.switchWorkspace(currentWorkspace.id);
    if (!activeSession) return;
    const updated = services.setActiveModule(currentModule.id);
    if (updated && (updated.activeWorkspaceId !== session.activeWorkspaceId || updated.activeModuleId !== session.activeModuleId)) {
      onSessionChange(updated);
    }
  }, [moduleId, onSessionChange, services, session, workspaceId]);

  useEffect(() => {
    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateColorScheme = () => setSystemDark(colorScheme.matches);
    const updateReducedMotion = () => setPrefersReducedMotion(reducedMotion.matches);
    updateColorScheme();
    updateReducedMotion();
    colorScheme.addEventListener("change", updateColorScheme);
    reducedMotion.addEventListener("change", updateReducedMotion);
    return () => {
      colorScheme.removeEventListener("change", updateColorScheme);
      reducedMotion.removeEventListener("change", updateReducedMotion);
    };
  }, []);

  const navigationItems: WorkspaceNavigationItem[] = useMemo(
    () => workspace?.modules.map((item) => ({
      label: item.label,
      path: routeFor(workspace.id, item.id),
      icon: getIcon(item.icon),
      category: item.category,
    })) ?? [],
    [workspace],
  );
  const searchResults: WorkspaceSearchResult[] = useMemo(() => {
    const modules = navigationItems.map((item) => ({ path: item.path, label: item.label, kind: "Workspace module" }));
    const records = approvals.map((record) => ({ path: pathname, label: record.title, kind: `${record.kind} approval` }));
    return [...modules, ...records].filter((item) => `${item.label} ${item.kind}`.toLowerCase().includes(query.toLowerCase()));
  }, [approvals, navigationItems, pathname, query]);
  const authorizedWorkspaces = identity ? services.getAuthorizedWorkspaces(identity.userId) : [];
  const identityAppointments = identity
    ? services.listAppointments().filter((item) =>
      item.userId === identity.userId && authorizedWorkspaces.some((authorizedWorkspace) => authorizedWorkspace.id === item.workspaceId),
    )
    : [];
  const workspaceOptions = authorizedWorkspaces.map((item) => ({
    id: item.id,
    label: item.name,
    detail: item.designation ?? item.department,
  }));
  const appointment = appointments.find((item) => item.userId === identity?.userId && item.workspaceId === workspace?.id);
  const activityModule = workspace?.modules.find((item) => ["activity", "messages", "pending-work"].includes(item.id));
  const mobileDockItems = workspace
    ? workspace.modules
      .filter((item) => item.id === "overview" || item.category === "WORKSPACE" || item.id === "profile")
      .slice(0, 5)
      .map((item) => ({ label: item.label, path: routeFor(workspace.id, item.id), icon: getIcon(item.icon) }))
    : [];
  const desktopDockItems = workspace
    ? workspace.modules.slice(0, 7).map((item) => ({
      label: item.label,
      path: routeFor(workspace.id, item.id),
      icon: getIcon(item.icon),
    }))
    : [];

  if (!workspace || !identity || !authorized || !activeModule) {
    const available = identity ? services.getAuthorizedWorkspaces(identity.userId) : [];
    return (
      <main className="wp-page wp-restricted">
        <section className="wp-restricted-card">
          <span className="wp-restricted-icon"><LockKeyhole aria-hidden="true" /></span>
          <p className="wp-eyebrow">WORKSPACE ACCESS</p>
          <h1>Access Restricted</h1>
          <p>You do not have permission to access this workspace.</p>
          <div className="wp-current-workspace"><strong>Requested workspace</strong><span>{(workspace?.name ?? workspaceId) || "Unknown workspace"}</span></div>
          <div className="wp-restricted-actions">
            {available[0] && <Link className="wp-button wp-button-primary" href={routeFor(available[0].id, "overview")}>Return to my workspace</Link>}
            <Link className="wp-button" href="/dev/workspaces">Switch identity</Link>
          </div>
        </section>
      </main>
    );
  }

  const signOut = () => {
    services.endSession();
    onSessionChange(null);
    router.push("/dev/workspaces");
  };
  const switchWorkspace = (nextWorkspaceId: string) => {
    const next = services.switchWorkspace(nextWorkspaceId as WorkspaceId);
    if (!next) {
      setNotice("That workspace is not available to this preview identity.");
      return;
    }
    setNotice("");
    onSessionChange(next);
    router.push(routeFor(next.activeWorkspaceId, "overview"));
  };
  const selectSearchResult = (result: WorkspaceSearchResult) => router.push(result.path);
  const updateAppointments = (next: MockAppointment[]) => setAppointments(next.filter((item) =>
    services.getVisibleAppointments(identity.userId, workspace.id).some((visible) => visible.id === item.id),
  ));
  const updateApprovals = (next: ApprovalRecord[]) => setApprovals(next.filter((item) =>
    services.getVisibleApprovalRecords(identity.userId, workspace.id).some((visible) => visible.id === item.id),
  ));

  return (
    <div className="wp-page wp-dashboard" data-theme={theme} data-density={dashboardPreferences.density} data-motion={motionEnabled ? "full" : "reduced"}>
      <WorkspaceNavigation
        council
        pathname={pathname}
        items={navigationItems}
        panel={panel}
        onPanelChange={setPanel}
        searchQuery={query}
        onSearchQueryChange={(value) => { setQuery(value); setSelectedResult(0); }}
        searchResults={searchResults}
        onSelectSearchResult={selectSearchResult}
        selectedResult={selectedResult}
        onSelectedResultChange={setSelectedResult}
        notifications={[]}
        accountName={identity.name}
        accountInitial={identity.avatar.initials}
        onPersonalize={() => router.push(routeFor(workspace.id, "personalize"))}
        onViewMainPage={() => router.push("/")}
        onSignOut={signOut}
        workspaceLabel={workspace.name}
        workspaceSubtitle={workspace.department}
        accountIdentifier={identity.userId}
        accountDesignation={appointment?.designation ?? workspace.designation}
        appointmentUid={appointment?.appointmentUid}
        workspaceOptions={workspaceOptions}
        onWorkspaceSelect={switchWorkspace}
        activityPath={routeFor(workspace.id, activityModule?.id ?? "overview")}
        mobileDockItems={mobileDockItems}
        desktopDockItems={desktopDockItems}
      />
      <main className="wp-dashboard-main">
        <header className="wp-page-heading">
          <p className="wp-breadcrumb">{workspace.shortName.toUpperCase()} WORKSPACE <span>/</span> {activeModule.category}</p>
          <h1>{activeModule.label}</h1>
          <p>{activeModule.summary}</p>
        </header>
        {notice && <p className="wp-inline-notice" role="status">{notice}</p>}
        {moduleId === "overview" ? (
          <WorkspaceOverview
            workspace={workspace}
            identity={identity}
            authorizedCount={authorizedWorkspaces.length}
            appointment={appointment}
            modulePath={(id) => routeFor(workspace.id, id)}
            approvals={approvals}
            dashboardPreferences={dashboardPreferences}
          />
        ) : moduleId === "appointments" && workspace.id === "general-secretary" ? (
          <AppointmentCreator
            services={services}
            identityId={identity.userId}
            onCreated={(next) => {
              updateAppointments(next);
              setNotice("Appointment submitted to the simulated approval workflow.");
            }}
          />
        ) : moduleId === "settings" ? (
          <WorkspaceSettings
            identity={identity}
            workspace={workspace}
            authorizedWorkspaces={authorizedWorkspaces}
            appointment={appointment}
            appointments={identityAppointments}
            accountSettings={accountSettings}
            onAccountSettingsChange={(changes) => setAccountSettings(preferenceService.updateAccountSettings(identity.userId, changes))}
            animationsEnabled={motionEnabled}
            supportHref={workspace.modules.some((item) => item.id === "help-support") ? routeFor(workspace.id, "help-support") : undefined}
          />
        ) : moduleId === "personalize" ? (
          <WorkspacePersonalize
            workspaceId={workspace.id}
            authorizedWorkspaces={authorizedWorkspaces}
            widgets={dashboardWidgets}
            appearance={appearance}
            dashboardPreferences={dashboardPreferences}
            onAppearanceChange={(changes) => setAppearance(preferenceService.updateAppearance(
              identity.userId,
              changes,
              authorizedWorkspaces.map((item) => item.id),
            ))}
            onDashboardChange={(changes) => setDashboardPreferences(preferenceService.updateWorkspaceDashboard(
              identity.userId,
              workspace.id,
              changes,
              dashboardWidgets,
            ))}
            onReset={() => {
              preferenceService.resetPersonalization(identity.userId, workspace.id, dashboardWidgets);
              setAppearance(preferenceService.getAppearance(identity.userId));
              setDashboardPreferences(preferenceService.getWorkspaceDashboard(identity.userId, workspace.id, dashboardWidgets));
            }}
          />
        ) : moduleId === "profile" ? (
          <ProfileModule identity={identity} appointment={appointment} workspace={workspace} />
        ) : moduleId === "help-support" ? (
          <HelpModule workspace={workspace} />
        ) : canSeeAppointments(moduleId, workspace.id) ? (
          <AppointmentModule
            appointments={appointments}
            services={services}
            userId={identity.userId}
            workspaceId={workspace.id}
            onChange={updateAppointments}
          />
        ) : canSeeApprovals(moduleId) ? (
          <ApprovalModule
            records={approvals}
            services={services}
            userId={identity.userId}
            workspaceId={workspace.id}
            onChange={updateApprovals}
          />
        ) : (
          <ModuleOverview workspace={workspace} module={activeModule} identityName={identity.name} />
        )}
      </main>
    </div>
  );
}

function WorkspaceOverview({
  workspace,
  identity,
  authorizedCount,
  appointment,
  modulePath,
  approvals,
  dashboardPreferences,
}: {
  workspace: WorkspaceDefinition;
  identity: NonNullable<ReturnType<WorkspacePreviewServices["getIdentity"]>>;
  authorizedCount: number;
  appointment?: MockAppointment;
  modulePath: (moduleId: string) => string;
  approvals: ApprovalRecord[];
  dashboardPreferences: WorkspaceDashboardPreferences;
}) {
  const featured = workspace.modules.filter((item) => item.id !== "overview").slice(0, 6);
  const sections: Record<string, ReactNode> = {
    welcome: (
      <section className="wp-welcome-card" key="welcome">
        <div>
          <p className="wp-eyebrow">{workspace.department}</p>
          <h2>{workspace.welcome}</h2>
          <p>{workspace.description}</p>
        </div>
        <span className="wp-welcome-mark"><LayoutDashboard aria-hidden="true" /></span>
      </section>
    ),
    metrics: (
      <section className="wp-metric-grid" aria-label="Workspace facts" key="metrics">
        <MetricCard label="Workspace modules" value={String(workspace.modules.length)} detail="Configured for this role" icon={FolderKanban} />
        <MetricCard label="Authorized workspaces" value={String(authorizedCount)} detail="Available to this identity" icon={Users} />
        <MetricCard label={appointment ? "Appointment status" : "Permanent identity"} value={appointment ? "Active" : identity.primaryIdentity} detail={appointment?.appointmentUid ?? identity.userId} icon={BadgeCheck} />
      </section>
    ),
    destinations: (
      <section className="wp-content-section" key="destinations">
        <SectionHeading eyebrow="YOUR WORKSPACE" title="Role-specific destinations" description="Every module below is configured for this workspace." />
        <div className="wp-module-grid">
          {featured.map((item) => {
            const Icon = getIcon(item.icon);
            return (
              <Link className="wp-module-card" href={modulePath(item.id)} key={item.id}>
                <span className="wp-module-icon"><Icon aria-hidden="true" /></span>
                <span className="wp-module-copy"><strong>{item.label}</strong><small>{item.summary}</small></span>
                <ChevronRight aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </section>
    ),
  };
  if (approvals.length > 0) {
    sections.approvals = (
      <section className="wp-content-section" key="approvals">
        <SectionHeading eyebrow="REQUIRED REVIEW" title="Recent approval records" description="Required review work remains visible in your dashboard." />
        <ApprovalCards records={approvals.slice(0, 3)} />
      </section>
    );
  }
  const hidden = new Set(dashboardPreferences.hiddenWidgetIds);
  const widgetOrder = dashboardPreferences.widgetOrder.length
    ? dashboardPreferences.widgetOrder
    : ["welcome", "metrics", "destinations", ...(approvals.length ? ["approvals"] : [])];
  return (
    <div className="wp-dashboard-content">
      {widgetOrder.map((id) => !hidden.has(id) ? sections[id] ?? null : null)}
      <p className="wp-preview-note">Development UI preview · Identity and workspace access are simulated locally.</p>
    </div>
  );
}

function MetricCard({ label, value, detail, icon: Icon }: { label: string; value: string; detail: string; icon: LucideIcon }) {
  return (
    <article className="wp-metric-card">
      <span className="wp-metric-icon"><Icon aria-hidden="true" /></span>
      <span className="wp-metric-label">{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="wp-section-heading"><p className="wp-eyebrow">{eyebrow}</p><h2>{title}</h2><p>{description}</p></div>;
}

function ModuleOverview({
  workspace,
  module,
  identityName,
}: {
  workspace: WorkspaceDefinition;
  module: WorkspaceDefinition["modules"][number];
  identityName: string;
}) {
  const Icon = getIcon(module.icon);
  const siblingModules = workspace.modules.filter((item) => item.category === module.category && item.id !== module.id).slice(0, 4);
  return (
    <div className="wp-dashboard-content">
      <section className="wp-module-hero">
        <span className="wp-module-icon large">{createElement(Icon, { "aria-hidden": true })}</span>
        <div><p className="wp-eyebrow">{module.category}</p><h2>{module.label}</h2><p>{module.summary}</p></div>
      </section>
      <section className="wp-empty-card">
        <span><Search aria-hidden="true" /></span>
        <h2>No records in this preview yet</h2>
        <p>This {workspace.shortName} module is ready for its future service integration. No example records have been added.</p>
        <small>Signed in as {identityName} · Development preview only</small>
      </section>
      {siblingModules.length > 0 && (
        <section className="wp-content-section">
          <SectionHeading eyebrow={module.category} title="Related modules" description="Other configured destinations in this workspace." />
          <div className="wp-related-list">{siblingModules.map((item) => <span key={item.id}>{item.label}</span>)}</div>
        </section>
      )}
    </div>
  );
}

function ProfileModule({
  identity,
  appointment,
  workspace,
}: {
  identity: NonNullable<ReturnType<WorkspacePreviewServices["getIdentity"]>>;
  appointment?: MockAppointment;
  workspace: WorkspaceDefinition;
}) {
  return (
    <div className="wp-dashboard-content">
      <section className="wp-profile-card">
        <span className="wp-avatar large" style={{ backgroundColor: identity.avatar.color }}>{identity.avatar.initials}</span>
        <div><h2>{identity.name}</h2><p>{identity.primaryIdentity} · {identity.department}</p></div>
        <BadgeCheck aria-label="Development identity" />
      </section>
      <section className="wp-panel-card">
        <SectionHeading eyebrow="PERMANENT ACCOUNT" title="Identity details" description="This identity is shared across its authorized workspaces." />
        <dl className="wp-review-list">
          <div><dt>Permanent User ID</dt><dd>{identity.userId}</dd></div>
          <div><dt>Registration number</dt><dd>{identity.registrationNumber}</dd></div>
          <div><dt>Registered email</dt><dd>{identity.email}</dd></div>
          <div><dt>Primary identity</dt><dd>{identity.primaryIdentity}</dd></div>
          <div><dt>Current workspace</dt><dd>{workspace.name}</dd></div>
          {appointment && <div><dt>Council Appointment UID</dt><dd>{appointment.appointmentUid}</dd></div>}
        </dl>
      </section>
    </div>
  );
}

function HelpModule({ workspace }: { workspace: WorkspaceDefinition }) {
  return (
    <div className="wp-dashboard-content">
      <section className="wp-panel-card">
        <SectionHeading eyebrow="HELP & SUPPORT" title={`${workspace.shortName} guidance`} description={workspace.description} />
        <div className="wp-simulation-notice"><CircleHelp aria-hidden="true" /><span><strong>Preview guidance</strong><small>Role access, records, approvals and appointments are simulated in this development-only interface. Real authentication and server authorization are not part of this phase.</small></span></div>
      </section>
    </div>
  );
}

function AppointmentModule({
  appointments,
  services,
  userId,
  workspaceId,
  onChange,
}: {
  appointments: MockAppointment[];
  services: WorkspacePreviewServices;
  userId: string;
  workspaceId: WorkspaceId;
  onChange: (appointments: MockAppointment[]) => void;
}) {
  const [message, setMessage] = useState("");
  const changeStatus = (appointment: MockAppointment, status: AppointmentStatus) => {
    try {
      onChange(services.setAppointmentStatus(appointment.id, status, userId));
      setMessage("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The appointment status could not be updated.");
    }
  };
  return (
    <div className="wp-dashboard-content">
      <section className="wp-panel-card">
        <SectionHeading eyebrow="APPOINTMENT STATUS" title="Council appointment records" description="Only records visible to this workspace identity are shown." />
        <div className="wp-appointment-list">
          {appointments.map((appointment) => {
            const canApprove = workspaceId === "hod" && appointment.status === "pending-approval";
            const canInvite = workspaceId === "general-secretary" && appointment.status === "invitation-issued";
            const canManage = workspaceId === "super-admin";
            return (
              <article className="wp-appointment-row" key={appointment.id}>
                <span className="wp-record-icon"><ClipboardCheck aria-hidden="true" /></span>
                <span className="wp-record-copy"><strong>{appointment.designation}</strong><small>{appointment.registrationNumber} · {appointment.appointmentUid}</small><small>{appointment.startsAt} — {appointment.endsAt}</small></span>
                <StatusBadge status={appointment.status} />
                {canApprove && <button className="wp-mini-button" type="button" onClick={() => changeStatus(appointment, "invitation-issued")}>Approve</button>}
                {canInvite && <button className="wp-mini-button" type="button" onClick={() => changeStatus(appointment, "awaiting-activation")}>Issue invitation</button>}
                {canManage && (
                  <select aria-label={`Set status for ${appointment.designation}`} value={appointment.status} onChange={(event) => changeStatus(appointment, event.target.value as AppointmentStatus)}>
                    {["pending-approval", "invitation-issued", "awaiting-activation", "active", "suspended", "expired", "revoked"].map((status) => <option key={status} value={status}>{status.replaceAll("-", " ")}</option>)}
                  </select>
                )}
              </article>
            );
          })}
          {appointments.length === 0 && <p className="wp-empty-note">No appointment records are visible to this workspace.</p>}
        </div>
        {message && <p className="wp-feedback" role="status">{message}</p>}
        {workspaceId === "general-secretary" && <Link className="wp-button wp-button-primary" href={routeFor(workspaceId, "appointments")}><Plus aria-hidden="true" /> Initiate member appointment</Link>}
      </section>
    </div>
  );
}

function AppointmentCreator({
  services,
  identityId,
  onCreated,
}: {
  services: WorkspacePreviewServices;
  identityId: string;
  onCreated: (appointments: MockAppointment[]) => void;
}) {
  const students = services.getIdentities().filter((item) => item.primaryIdentity === "student");
  const designations = services.listCouncilDesignations();
  const [studentId, setStudentId] = useState(students[0]?.userId ?? "");
  const [workspaceId, setWorkspaceId] = useState<WorkspaceId>(designations[0]?.workspaceId ?? "general-secretary");
  const [startsAt, setStartsAt] = useState(() => new Date().toISOString().slice(0, 10));
  const [endsAt, setEndsAt] = useState(() => {
    const end = new Date();
    end.setFullYear(end.getFullYear() + 1);
    return end.toISOString().slice(0, 10);
  });
  const [message, setMessage] = useState("");
  const student = services.getIdentity(studentId);
  const designation = designations.find((item) => item.workspaceId === workspaceId);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!student || !designation) return;
    const appointment: MockAppointment = {
      id: `appointment-preview-${designation.creationUid}`,
      userId: student.userId,
      registrationNumber: student.registrationNumber,
      email: student.email,
      designation: designation.designation,
      workspaceId: designation.workspaceId,
      appointmentUid: designation.creationUid,
      section: designation.section,
      startsAt,
      endsAt,
      status: "pending-approval",
      requiredApproval: designation.requiredApproval,
    };
    try {
      onCreated(services.createAppointment(appointment, identityId));
      setMessage(`Appointment submitted with temporary UID ${designation.creationUid}. It is not selectable until approved and activated.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The appointment could not be submitted.");
    }
  };

  return (
    <div className="wp-dashboard-content">
      <section className="wp-panel-card">
        <SectionHeading eyebrow="GENERAL SECRETARY" title="Initiate a member appointment" description="Create a simulated appointment for an existing student account. Permissions are determined by the selected designation." />
        <form className="wp-appointment-form" onSubmit={submit}>
          <div className="wp-form-grid">
            <label>Student registration number
              <select value={studentId} onChange={(event) => setStudentId(event.target.value)}>
                {students.map((item) => <option value={item.userId} key={item.userId}>{item.registrationNumber} · {item.name}</option>)}
              </select>
            </label>
            <label>Registered email address<input value={student?.email ?? ""} readOnly /></label>
            <label>Council designation
              <select value={workspaceId} onChange={(event) => setWorkspaceId(event.target.value as WorkspaceId)}>
                {designations.map((item) => <option key={item.workspaceId} value={item.workspaceId}>{item.designation}</option>)}
              </select>
            </label>
            <label>Operational section<input value={designation?.section ?? ""} readOnly /></label>
            <label>Appointment start date<input type="date" value={startsAt} onChange={(event) => setStartsAt(event.target.value)} required /></label>
            <label>Appointment end date<input type="date" value={endsAt} onChange={(event) => setEndsAt(event.target.value)} required /></label>
          </div>
          {student && <div className="wp-student-preview"><span className="wp-avatar" style={{ backgroundColor: student.avatar.color }}>{student.avatar.initials}</span><span><strong>{student.name}</strong><small>{student.userId} · {student.department}</small></span></div>}
          {designation && (
            <div className="wp-permission-preview">
              <h3>Permission preview</h3>
              <p>{designation.designation} Workspace · {designation.section}</p>
              <ul>{designation.permissions.map((permission) => <li key={permission}>{permission}</li>)}</ul>
              <div><span>Temporary Appointment UID</span><strong>{designation.creationUid}</strong></div>
              <small>Required approval: {designation.requiredApproval}</small>
            </div>
          )}
          <div className="wp-submit-summary">
            <span>Activation status</span><StatusBadge status="pending-approval" />
          </div>
          <button className="wp-button wp-button-primary" type="submit" disabled={!services.canCreateAppointment(identityId, "general-secretary")}><Plus aria-hidden="true" /> Review and submit appointment</button>
          <Link className="wp-button" href="/dev/workspaces/activation">Open activation preview</Link>
          {message && <p className="wp-feedback" role="status">{message}</p>}
        </form>
      </section>
    </div>
  );
}

function ApprovalModule({
  records,
  services,
  userId,
  workspaceId,
  onChange,
}: {
  records: ApprovalRecord[];
  services: WorkspacePreviewServices;
  userId: string;
  workspaceId: WorkspaceId;
  onChange: (records: ApprovalRecord[]) => void;
}) {
  const [message, setMessage] = useState("");
  const transition = (record: ApprovalRecord, stage: ApprovalStage) => {
    try {
      onChange(services.transitionApproval(record.id, stage, userId, workspaceId));
      setMessage("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The approval status could not be updated.");
    }
  };
  return (
    <div className="wp-dashboard-content">
      <section className="wp-panel-card">
        <SectionHeading eyebrow="SHARED APPROVAL WORKFLOW" title="Review submissions" description="A single local record moves through coordinator, secretary, General Secretary and Software Head review." />
        {records.length ? <ApprovalCards records={records} onTransition={transition} services={services} userId={userId} workspaceId={workspaceId} /> : (
          <div className="wp-empty-card compact"><span><ClipboardCheck aria-hidden="true" /></span><h2>No review records available</h2><p>When a relevant submission enters this preview workspace, it will appear here.</p></div>
        )}
        {message && <p className="wp-feedback" role="status">{message}</p>}
      </section>
    </div>
  );
}

function ApprovalCards({
  records,
  onTransition,
  services,
  userId,
  workspaceId,
}: {
  records: ApprovalRecord[];
  onTransition?: (record: ApprovalRecord, stage: ApprovalStage) => void;
  services?: WorkspacePreviewServices;
  userId?: string;
  workspaceId?: WorkspaceId;
}) {
  return (
    <div className="wp-approval-list">
      {records.map((record) => {
        const available = services && userId && workspaceId
          ? services.getAvailableApprovalTransitions(userId, workspaceId, record.id)
          : [];
        return (
          <article className="wp-approval-card" key={record.id}>
            <div className="wp-approval-heading"><span className="wp-record-icon"><ClipboardCheck aria-hidden="true" /></span><span><strong>{record.title}</strong><small>{record.kind} · Updated {record.updatedAt}</small></span><span className={`wp-status wp-stage-${record.stage}`}>{record.stage.replaceAll("-", " ")}</span></div>
            <p>{record.description}</p>
            <ol className="wp-timeline" aria-label={`${record.title} approval progress`}>
              {approvalStages.map((stage) => <li className={approvalStages.indexOf(stage) <= approvalStages.indexOf(record.stage) ? "is-complete" : ""} key={stage}><span>{stage.replaceAll("-", " ")}</span></li>)}
            </ol>
            {available.length > 0 && (
              <div className="wp-approval-actions">
                {available.map((stage) => <button className="wp-mini-button" type="button" key={stage} onClick={() => onTransition?.(record, stage)}>{stage === "ready-to-publish" ? "Ready to publish" : stage.replaceAll("-", " ")}</button>)}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

export { approvalStages };
