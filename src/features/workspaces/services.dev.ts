import {
  approvalFixtures,
  appointmentFixtures,
  councilApprovalAuthorities,
  councilDesignations,
  councilPermissionProfiles,
  identities,
  workspaces,
} from "./fixtures.dev.ts";
import type {
  ApprovalRecord,
  ApprovalStage,
  AppointmentStatus,
  CouncilDesignationConfiguration,
  MockAppointment,
  MockIdentity,
  WorkspaceDefinition,
  WorkspaceId,
  WorkspacePreviewServices,
  WorkspacePreviewSession,
} from "./model.ts";

const SESSION_KEY = "sece-workspace-preview-session";
type PreviewStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function isWorkspaceId(value: string): value is WorkspaceId {
  return Object.prototype.hasOwnProperty.call(workspaces, value);
}

function isWithinTenure(startsAt?: string, endsAt?: string) {
  const today = new Date().toISOString().slice(0, 10);
  return (!startsAt || startsAt <= today) && (!endsAt || endsAt >= today);
}

export function createWorkspacePreviewServices(
  storage: PreviewStorage | null = typeof window === "undefined" ? null : window.sessionStorage,
): WorkspacePreviewServices {
  const identityRecords: Record<string, MockIdentity> = structuredClone(identities);
  let appointments = structuredClone(appointmentFixtures);
  let approvals = structuredClone(approvalFixtures);
  let session: WorkspacePreviewSession | null = null;

  const getSession = () => {
    if (!session && storage) {
      const saved = storage.getItem(SESSION_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as WorkspacePreviewSession;
          if (
            typeof parsed.userId === "string" &&
            typeof parsed.activeWorkspaceId === "string" &&
            typeof parsed.activeModuleId === "string"
          ) {
            session = parsed;
          } else {
            storage.removeItem(SESSION_KEY);
          }
        } catch {
          storage.removeItem(SESSION_KEY);
        }
      }
    }
    return session ? { ...session } : null;
  };

  const saveSession = (value: WorkspacePreviewSession | null) => {
    session = value;
    if (storage) {
      if (value) storage.setItem(SESSION_KEY, JSON.stringify(value));
      else storage.removeItem(SESSION_KEY);
    }
    return value ? { ...value } : null;
  };

  const activeAppointment = (userId: string, workspaceId: WorkspaceId) =>
    appointments.find(
      (appointment) =>
        appointment.userId === userId &&
        appointment.workspaceId === workspaceId &&
        appointment.status === "active" &&
        isWithinTenure(appointment.startsAt, appointment.endsAt),
    );

  const canCreateAppointment = (userId: string, workspaceId: WorkspaceId) => {
    const identity = identityRecords[userId];
    return workspaceId === "general-secretary" &&
      Boolean(identity?.permissions.includes("council:appointments:initiate")) &&
      canAccessWorkspace(userId, workspaceId);
  };

  const getAvailableApprovalTransitions = (userId: string, workspaceId: WorkspaceId, recordId: string): ApprovalStage[] => {
    if (!canAccessWorkspace(userId, workspaceId)) return [];
    const record = approvals.find((item) => item.id === recordId);
    if (!record) return [];
    const identity = identityRecords[userId];
    if (!identity) return [];

    if (record.coordinatorWorkspace === workspaceId) {
      return record.stage === "draft" || record.stage === "changes-requested" ? ["submitted"] : [];
    }
    if (workspaceId === "general-secretary") {
      if (record.stage === "under-review") return ["changes-requested", "approved"];
      return [];
    }
    if (
      (workspaceId === "technical-secretary-hardware" || workspaceId === "technical-secretary-software") &&
      record.secretaryWorkspace === workspaceId
    ) {
      if (record.stage === "submitted") return ["under-review", "changes-requested"];
      return [];
    }
    if (workspaceId === "software-head") {
      if (record.stage === "approved") return ["ready-to-publish"];
      if (record.stage === "ready-to-publish") return ["published"];
    }
    return [];
  };

  const canAccessWorkspace = (userId: string, workspaceId: string) => {
    if (!isWorkspaceId(workspaceId)) return false;
    const workspace = workspaces[workspaceId];
    const identity = identityRecords[userId];
    if (!workspace || !identity) return false;
    const membership = identity.memberships.find((item) => item.workspaceId === workspace.id);
    if (!membership || membership.status !== "active" || !isWithinTenure(membership.startsAt, membership.endsAt)) return false;
    return workspace.kind === "permanent" || Boolean(activeAppointment(userId, workspace.id));
  };

  const getAuthorizedWorkspaces = (userId: string) => {
    const identity = identityRecords[userId];
    if (!identity) return [];
    return identity.memberships
      .filter((membership) => canAccessWorkspace(userId, membership.workspaceId))
      .map((membership) => workspaces[membership.workspaceId]);
  };

  return {
    getIdentities: () => Object.values(identityRecords).map((identity) => structuredClone(identity)),
    getIdentity: (userId) => identityRecords[userId] ? structuredClone(identityRecords[userId]) : null,
    getWorkspace: (workspaceId) => isWorkspaceId(workspaceId) ? structuredClone(workspaces[workspaceId]) : null,
    getAuthorizedWorkspaces,
    canAccessWorkspace,
    getSession,
    listCouncilDesignations: (): CouncilDesignationConfiguration[] =>
      councilDesignations.map((item) => ({
        ...item,
        permissions: [...(councilPermissionProfiles[item.workspaceId] ?? [])],
        requiredApproval: councilApprovalAuthorities[item.workspaceId] ?? "General Secretary",
      })),
    startSession: (userId, requestedWorkspaceId) => {
      const authorized = getAuthorizedWorkspaces(userId);
      const selected = authorized.find((workspace) => workspace.id === requestedWorkspaceId) ?? authorized[0];
      if (!selected) return null;
      return saveSession({ userId, activeWorkspaceId: selected.id, activeModuleId: "overview" });
    },
    endSession: () => {
      saveSession(null);
    },
    switchWorkspace: (workspaceId) => {
      const current = getSession();
      if (!current || !canAccessWorkspace(current.userId, workspaceId)) return null;
      const workspace = workspaces[workspaceId];
      const moduleId = workspace.modules.some((item) => item.id === current.activeModuleId)
        ? current.activeModuleId
        : "overview";
      return saveSession({ ...current, activeWorkspaceId: workspaceId, activeModuleId: moduleId });
    },
    setActiveModule: (moduleId) => {
      const current = getSession();
      if (!current || !canAccessWorkspace(current.userId, current.activeWorkspaceId)) return null;
      const workspace = workspaces[current.activeWorkspaceId];
      if (!workspace.modules.some((item) => item.id === moduleId)) return null;
      return saveSession({ ...current, activeModuleId: moduleId });
    },
    listAppointments: () => structuredClone(appointments),
    getVisibleAppointments: (userId, workspaceId) => {
      if (!canAccessWorkspace(userId, workspaceId)) return [];
      if (workspaceId === "hod" || workspaceId === "general-secretary" || workspaceId === "super-admin") {
        return structuredClone(appointments);
      }
      return structuredClone(appointments.filter((appointment) => appointment.userId === userId));
    },
    canCreateAppointment,
    findAppointmentByUid: (appointmentUid) =>
      structuredClone(appointments.find((appointment) => appointment.appointmentUid === appointmentUid) ?? null),
    createAppointment: (appointment, requestedByUserId) => {
      const identity = identityRecords[appointment.userId];
      const workspace = workspaces[appointment.workspaceId];
      const designation = councilDesignations.find((item) => item.workspaceId === appointment.workspaceId);
      if (!canCreateAppointment(requestedByUserId, "general-secretary")) {
        throw new Error("Only an authorized General Secretary preview can create appointments.");
      }
      if (!identity || !workspace || workspace.kind !== "council") {
        throw new Error("Appointment requires an existing identity and a council workspace.");
      }
      if (identity.primaryIdentity !== "student" || appointment.status !== "pending-approval") {
        throw new Error("New council appointments must be pending for an existing student identity.");
      }
      if (
        !designation ||
        appointment.designation !== designation.designation ||
        appointment.section !== designation.section ||
        appointment.appointmentUid !== designation.creationUid ||
        appointment.requiredApproval !== councilApprovalAuthorities[appointment.workspaceId]
      ) {
        throw new Error("Appointment details must match the centralized designation configuration.");
      }
      if (appointments.some((current) => current.appointmentUid === appointment.appointmentUid)) {
        throw new Error("Appointment UID is already assigned.");
      }
      if (!isWithinTenure(appointment.startsAt, appointment.endsAt) || appointment.startsAt > appointment.endsAt) {
        throw new Error("Appointment tenure must include today and have a valid date range.");
      }
      if (identity.memberships.some((membership) => membership.workspaceId === appointment.workspaceId)) {
        throw new Error("This identity already has a membership for the selected workspace.");
      }
      appointments = [...appointments, structuredClone(appointment)];
      identity.memberships = [
        ...identity.memberships,
        {
          workspaceId: appointment.workspaceId,
          status: appointment.status,
          appointmentUid: appointment.appointmentUid,
          startsAt: appointment.startsAt,
          endsAt: appointment.endsAt,
          section: appointment.section,
        },
      ];
      return structuredClone(appointments);
    },
    setAppointmentStatus: (id, status: AppointmentStatus, changedByUserId: string) => {
      const appointment = appointments.find((item) => item.id === id);
      if (!appointment) throw new Error(`Appointment "${id}" does not exist.`);
      const actor = identityRecords[changedByUserId];
      if (!actor) throw new Error("An existing preview identity is required to update an appointment.");
      const isAdmin = actor.primaryIdentity === "administrator" &&
        canAccessWorkspace(changedByUserId, "super-admin");
      const isHodApproval = actor.primaryIdentity === "hod" &&
        canAccessWorkspace(changedByUserId, "hod") &&
        appointment.status === "pending-approval" &&
        (status === "invitation-issued" || status === "revoked");
      const isSecretaryInvite = actor.permissions.includes("council:appointments:initiate") &&
        canAccessWorkspace(changedByUserId, "general-secretary") &&
        appointment.status === "invitation-issued" &&
        status === "awaiting-activation";
      const isOwnActivation = appointment.userId === changedByUserId &&
        appointment.status === "awaiting-activation" &&
        status === "active";
      if (!isAdmin && !isHodApproval && !isSecretaryInvite && !isOwnActivation) {
        throw new Error("This preview identity cannot make that appointment status change.");
      }
      appointments = appointments.map((item) => item.id === id ? { ...item, status } : item);
      const identity = identityRecords[appointment.userId];
      identity.memberships = identity.memberships.map((membership) =>
        membership.workspaceId === appointment.workspaceId ? { ...membership, status } : membership,
      );
      return structuredClone(appointments);
    },
    listApprovalRecords: () => structuredClone(approvals),
    getVisibleApprovalRecords: (userId, workspaceId) => {
      if (!canAccessWorkspace(userId, workspaceId)) return [];
      if (workspaceId === "hod" || workspaceId === "general-secretary" || workspaceId === "super-admin") {
        return structuredClone(approvals);
      }
      if (workspaceId === "software-head") {
        return structuredClone(approvals.filter((item) =>
          ["approved", "ready-to-publish", "published"].includes(item.stage),
        ));
      }
      if (workspaceId === "technical-secretary-hardware" || workspaceId === "technical-secretary-software") {
        return structuredClone(approvals.filter((item) => item.secretaryWorkspace === workspaceId));
      }
      return structuredClone(approvals.filter((item) => item.coordinatorWorkspace === workspaceId));
    },
    getAvailableApprovalTransitions,
    transitionApproval: (id, stage: ApprovalStage, changedByUserId: string, workspaceId: WorkspaceId) => {
      if (!approvals.some((approval) => approval.id === id)) {
        throw new Error(`Approval record "${id}" does not exist.`);
      }
      const allowed = getAvailableApprovalTransitions(changedByUserId, workspaceId, id);
      if (!allowed.includes(stage)) throw new Error("This preview identity cannot make that approval transition.");
      approvals = approvals.map((approval: ApprovalRecord) =>
        approval.id === id ? { ...approval, stage, updatedAt: new Date().toISOString().slice(0, 10) } : approval,
      );
      return structuredClone(approvals);
    },
  };
}

export const workspacePreviewServices = createWorkspacePreviewServices();

export type { WorkspaceDefinition, WorkspaceId };
