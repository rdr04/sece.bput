import test from "node:test";
import assert from "node:assert/strict";
import { councilDesignations, identities, workspaces } from "../src/features/workspaces/fixtures.dev.ts";
import { createWorkspacePreviewServices } from "../src/features/workspaces/services.dev.ts";
import { createWorkspacePreferenceService } from "../src/features/workspaces/preferences.dev.ts";

function createStorage() {
  const entries = new Map<string, string>();
  return {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => entries.set(key, value),
    removeItem: (key: string) => entries.delete(key),
  };
}

test("development fixtures include all sixteen workspaces and exact eight-character IDs", () => {
  assert.equal(Object.keys(workspaces).length, 16);
  assert.equal(Object.keys(identities).length, 16);
  for (const identity of Object.values(identities)) {
    assert.match(identity.userId, /^[A-Z0-9]{8}$/);
    for (const membership of identity.memberships.filter((item) => item.appointmentUid)) {
      assert.match(membership.appointmentUid!, /^[A-Z0-9]{8}$/);
    }
  }
  assert.equal(identities.ST7K2M9Q.memberships[1].appointmentUid, "GS4P8X2L");
  assert.equal(councilDesignations.length, 12);
});

test("workspace visibility is limited to active memberships and preserves identity while switching", () => {
  const services = createWorkspacePreviewServices(createStorage());
  const gs = services.getAuthorizedWorkspaces("ST7K2M9Q").map((workspace) => workspace.id);
  assert.deepEqual(gs, ["student", "general-secretary"]);
  assert.deepEqual(
    services.getAuthorizedWorkspaces("ST4K7P8M").map((workspace) => workspace.id),
    ["student", "treasurer"],
  );
  assert.equal(services.canAccessWorkspace("ST4K7P8M", "software-head"), false);
  assert.equal(services.canAccessWorkspace("ST8L4K2R", "technical-secretary-software"), false);

  assert.equal(services.startSession("ST7K2M9Q", "general-secretary")?.activeWorkspaceId, "general-secretary");
  assert.equal(services.switchWorkspace("student")?.userId, "ST7K2M9Q");
  assert.equal(services.switchWorkspace("treasurer"), null);
});

test("inactive and expired appointments remove only their council workspace", () => {
  const services = createWorkspacePreviewServices(createStorage());
  services.startSession("ST7K2M9Q", "general-secretary");
  const appointment = services.listAppointments().find((item) => item.workspaceId === "general-secretary")!;
  services.setAppointmentStatus(appointment.id, "suspended", "ADM8K3P6");
  assert.deepEqual(
    services.getAuthorizedWorkspaces("ST7K2M9Q").map((workspace) => workspace.id),
    ["student"],
  );
  assert.equal(services.switchWorkspace("general-secretary"), null);
  services.setAppointmentStatus(appointment.id, "active", "ADM8K3P6");
  assert.equal(services.switchWorkspace("general-secretary")?.activeWorkspaceId, "general-secretary");
});

test("appointment activation updates membership and exposes only the assigned workspace", () => {
  const services = createWorkspacePreviewServices(createStorage());
  const configuration = councilDesignations.find((item) => item.workspaceId === "project-coordinator")!;
  const appointment = {
    id: "test-appointment",
    userId: "ST2K8M4Q",
    registrationNumber: "ECE/2024/018",
    email: "aarav.das@sece.example",
    designation: configuration.designation,
    workspaceId: configuration.workspaceId,
    appointmentUid: configuration.creationUid,
    section: configuration.section,
    startsAt: "2025-09-01",
    endsAt: "2027-06-30",
    status: "pending-approval" as const,
    requiredApproval: "HOD and General Secretary",
  };
  services.createAppointment(appointment, "ST7K2M9Q");
  assert.equal(services.canAccessWorkspace("ST2K8M4Q", "project-coordinator"), false);
  services.setAppointmentStatus(appointment.id, "invitation-issued", "FAC8P2K5");
  services.setAppointmentStatus(appointment.id, "awaiting-activation", "ST7K2M9Q");
  services.setAppointmentStatus(appointment.id, "active", "ST2K8M4Q");
  assert.equal(services.canAccessWorkspace("ST2K8M4Q", "project-coordinator"), true);
  assert.equal(services.getIdentity("ST2K8M4Q")?.memberships.length, 2);
});

test("approval transitions update the shared record and reject unknown IDs", () => {
  const services = createWorkspacePreviewServices(createStorage());
  services.transitionApproval("approval-project-01", "under-review", "ST5M9Q3K", "technical-secretary-software");
  const results = services.transitionApproval("approval-project-01", "approved", "ST7K2M9Q", "general-secretary");
  assert.equal(results.find((item) => item.id === "approval-project-01")?.stage, "approved");
  assert.throws(
    () => services.transitionApproval("missing", "approved", "ST7K2M9Q", "general-secretary"),
    /does not exist/,
  );
});

test("personalization is isolated by user and workspace and rejects unauthorized startup choices", () => {
  const preferences = createWorkspacePreferenceService();
  const widgets = [
    { id: "optional", label: "Optional", description: "Optional widget", required: false },
    { id: "required", label: "Required", description: "Mandatory notice", required: true },
  ];

  preferences.updateAppearance("ST7K2M9Q", { theme: "dark", defaultWorkspaceId: "general-secretary" }, ["student", "general-secretary"]);
  preferences.updateAppearance("ST3P8R2M", { theme: "light" }, ["student", "joint-secretary"]);
  assert.equal(preferences.getAppearance("ST7K2M9Q").theme, "dark");
  assert.equal(preferences.getAppearance("ST3P8R2M").theme, "light");
  preferences.updateAppearance("ST7K2M9Q", { defaultWorkspaceId: "software-head" }, ["student", "general-secretary"]);
  assert.equal(preferences.getAppearance("ST7K2M9Q").defaultWorkspaceId, "general-secretary");

  preferences.updateWorkspaceDashboard("ST7K2M9Q", "student", {
    density: "compact",
    widgetOrder: ["required"],
    hiddenWidgetIds: ["optional", "required", "unknown"],
  }, widgets);
  const studentDashboard = preferences.getWorkspaceDashboard("ST7K2M9Q", "student", widgets);
  assert.deepEqual(studentDashboard.hiddenWidgetIds, ["optional"]);
  assert.deepEqual(studentDashboard.widgetOrder, ["required", "optional"]);
  assert.equal(studentDashboard.density, "compact");
  assert.equal(preferences.getWorkspaceDashboard("ST7K2M9Q", "general-secretary", widgets).density, "comfortable");
});

test("resetting personalization leaves account settings unchanged", () => {
  const preferences = createWorkspacePreferenceService();
  const widgets = [{ id: "required", label: "Required", description: "Mandatory notice", required: true }];
  preferences.updateAccountSettings("ST7K2M9Q", { emailNotifications: false, contactInformationVisible: true });
  preferences.updateAppearance("ST7K2M9Q", { theme: "dark" }, ["student", "general-secretary"]);
  preferences.updateWorkspaceDashboard("ST7K2M9Q", "student", { density: "compact" }, widgets);

  preferences.resetPersonalization("ST7K2M9Q", "student", widgets);

  assert.equal(preferences.getAppearance("ST7K2M9Q").theme, "system");
  assert.equal(preferences.getWorkspaceDashboard("ST7K2M9Q", "student", widgets).density, "comfortable");
  assert.equal(preferences.getAccountSettings("ST7K2M9Q").emailNotifications, false);
  assert.equal(preferences.getAccountSettings("ST7K2M9Q").contactInformationVisible, true);
});
