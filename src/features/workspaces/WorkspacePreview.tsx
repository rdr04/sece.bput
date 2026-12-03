"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BadgeCheck, CircleHelp, Code2, ShieldCheck } from "lucide-react";
import type { MockAppointment, WorkspaceId, WorkspacePreferenceService, WorkspacePreviewServices, WorkspacePreviewSession } from "./model";
import { StatusBadge } from "./WorkspacePreviewPrimitives";
import { WorkspaceDashboard } from "./WorkspaceDashboard";
import "./workspace-preview.css";

type PreviewMode = "selector" | "dashboard" | "activation";

export function WorkspacePreview({
  mode,
  workspaceId,
  moduleId,
}: {
  mode: PreviewMode;
  workspaceId?: string;
  moduleId?: string;
}) {
  const router = useRouter();
  const [services, setServices] = useState<WorkspacePreviewServices | null>(null);
  const [preferenceService, setPreferenceService] = useState<WorkspacePreferenceService | null>(null);
  const [session, setSession] = useState<WorkspacePreviewSession | null>(null);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (process.env.NODE_ENV !== "development") {
      router.replace("/");
      return;
    }

    let active = true;
    Promise.all([import("./services.dev"), import("./preferences.dev")])
      .then(([{ workspacePreviewServices }, { workspacePreferenceService: loadedPreferences }]) => {
        if (!active) return;
        setServices(workspacePreviewServices);
        setPreferenceService(loadedPreferences);
        setSession(workspacePreviewServices.getSession());
        setReady(true);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setLoadError(error instanceof Error ? error.message : "The workspace preview could not be loaded.");
        setReady(true);
      });

    return () => {
      active = false;
    };
  }, [router]);

  if (!ready) {
    return <main className="wp-loading" aria-live="polite">Loading development workspace preview…</main>;
  }
  if (loadError) {
    return <main className="wp-loading" role="alert">Workspace preview failed: {loadError}</main>;
  }
  if (!services || !preferenceService) {
    return <main className="wp-loading" role="alert">Workspace preview services are unavailable.</main>;
  }
  if (mode === "selector") {
    return <WorkspaceSelector services={services} preferenceService={preferenceService} onStart={(nextSession) => {
      setSession(nextSession);
      router.push(workspacePath(nextSession.activeWorkspaceId));
    }} />;
  }
  if (mode === "activation") {
    return <ActivationWorkflow services={services} onActivated={(nextSession) => {
      setSession(nextSession);
      router.push(workspacePath(nextSession.activeWorkspaceId));
    }} />;
  }
  if (!session) {
    router.replace("/dev/workspaces");
    return <main className="wp-loading" aria-live="polite">Choose a development identity to continue…</main>;
  }

  return (
    <WorkspaceDashboard
      key={`${session.userId}:${workspaceId}`}
      services={services}
      preferenceService={preferenceService}
      session={session}
      workspaceId={workspaceId ?? ""}
      moduleId={moduleId ?? "overview"}
      onSessionChange={setSession}
    />
  );
}

function workspacePath(workspaceId: WorkspaceId, moduleId = "overview") {
  return `/dev/workspaces/${workspaceId}/${moduleId}`;
}

function WorkspaceSelector({
  services,
  preferenceService,
  onStart,
}: {
  services: WorkspacePreviewServices;
  preferenceService: WorkspacePreferenceService;
  onStart: (session: WorkspacePreviewSession) => void;
}) {
  const identities = services.getIdentities();

  return (
    <main className="wp-page wp-selector">
      <header className="wp-preview-header">
        <Link className="wp-brand" href="/" aria-label="SECE main page">
          <img src="/images/a4c6cb95f2a6f5cb6817.webp" alt="" />
          <span>SECE.</span>
        </Link>
        <span className="wp-dev-badge"><Code2 aria-hidden="true" /> Development preview only</span>
      </header>
      <section className="wp-selector-intro">
        <p className="wp-eyebrow">MULTI-WORKSPACE UI PREVIEW</p>
        <h1>Choose a development identity</h1>
        <p>These fictional accounts exercise workspace membership and interface flows. This is not a sign-in or authorization system.</p>
        <Link className="wp-inline-link" href="/dev/workspaces/activation">
          Open council appointment activation <ArrowRight aria-hidden="true" />
        </Link>
      </section>
      <section className="wp-identity-grid" aria-label="Development identities">
        {identities.map((identity) => {
          const memberships = services.getAuthorizedWorkspaces(identity.userId);
          const preferredId = preferenceService.getAppearance(identity.userId).defaultWorkspaceId;
          const preferredWorkspace = memberships.find((workspace) => workspace.id === preferredId) ?? memberships[0];
          return (
            <article className="wp-identity-card" key={identity.userId}>
              <div className="wp-identity-heading">
                <span className="wp-avatar" style={{ backgroundColor: identity.avatar.color }}>{identity.avatar.initials}</span>
                <span>
                  <strong>{identity.name}</strong>
                  <small>{identity.primaryIdentity === "administrator" ? "System administrator" : identity.primaryIdentity}</small>
                </span>
              </div>
              <dl className="wp-identity-details">
                <div><dt>Permanent User ID</dt><dd>{identity.userId}</dd></div>
                <div><dt>Registration</dt><dd>{identity.registrationNumber}</dd></div>
              </dl>
              <div className="wp-identity-workspaces">
                <span>AUTHORIZED PREVIEW WORKSPACES</span>
                {memberships.length > 1 && preferredWorkspace && (
                  <button
                    className="wp-identity-default-open"
                    type="button"
                    onClick={() => {
                      const next = services.startSession(identity.userId, preferredWorkspace.id);
                      if (next) onStart(next);
                    }}
                  >
                    <span><strong>{preferredId ? "Open default workspace" : "Open first authorized workspace"}</strong><small>{preferredWorkspace.name}</small></span>
                    <ArrowRight aria-hidden="true" />
                  </button>
                )}
                {memberships.map((workspace) => (
                  <button
                    className="wp-identity-open"
                    key={workspace.id}
                    type="button"
                    onClick={() => {
                      const next = services.startSession(identity.userId, workspace.id);
                      if (next) onStart(next);
                    }}
                  >
                    <span><strong>{workspace.name}</strong><small>{workspace.designation ?? workspace.department}</small></span>
                    <ArrowRight aria-hidden="true" />
                  </button>
                ))}
                {memberships.length === 0 && <small className="wp-empty-note">No active preview memberships are available.</small>}
              </div>
            </article>
          );
        })}
      </section>
      <p className="wp-disclaimer"><ShieldCheck aria-hidden="true" /> All identities and approval flows are local development fixtures. No credentials, OTPs, or real records are used.</p>
    </main>
  );
}

function maskEmail(email: string) {
  const [name, domain] = email.split("@");
  return `${name.slice(0, 1)}${"*".repeat(Math.max(name.length - 1, 3))}@${domain}`;
}

function ActivationWorkflow({
  services,
  onActivated,
}: {
  services: WorkspacePreviewServices;
  onActivated: (session: WorkspacePreviewSession) => void;
}) {
  const router = useRouter();
  const [uid, setUid] = useState("");
  const [appointment, setAppointment] = useState<MockAppointment | null>(null);
  const [step, setStep] = useState(0);
  const [profileReady, setProfileReady] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const queryUid = new URLSearchParams(window.location.search).get("uid");
    if (!queryUid) return;
    const timer = window.setTimeout(() => setUid(queryUid), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const identity = appointment ? services.getIdentity(appointment.userId) : null;
  const findAppointment = () => {
    const found = services.findAppointmentByUid(uid.trim().toUpperCase());
    setAppointment(found);
    setStep(found ? 1 : 0);
    setMessage(found ? "" : "No appointment matches that temporary UID in this preview.");
  };
  const simulateApprovals = () => {
    if (!appointment) return;
    try {
      let updated = appointment;
      if (updated.status === "pending-approval") {
        services.setAppointmentStatus(updated.id, "invitation-issued", "FAC8P2K5");
        updated = { ...updated, status: "invitation-issued" };
      }
      if (updated.status === "invitation-issued") {
        services.setAppointmentStatus(updated.id, "awaiting-activation", "ST7K2M9Q");
        updated = { ...updated, status: "awaiting-activation" };
      }
      setAppointment(updated);
      setMessage("Simulated HOD and General Secretary approvals are complete.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The simulated approvals could not be completed.");
    }
  };
  const activate = () => {
    if (!appointment || !identity || !profileReady) return;
    try {
      services.setAppointmentStatus(appointment.id, "active", identity.userId);
      const next = services.startSession(identity.userId, appointment.workspaceId);
      if (!next) {
        setMessage("The appointment is active, but this identity cannot open that workspace.");
        return;
      }
      onActivated(next);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The simulated activation could not be completed.");
    }
  };

  return (
    <main className="wp-page wp-activation">
      <header className="wp-preview-header">
        <Link className="wp-brand" href="/dev/workspaces"><img src="/images/a4c6cb95f2a6f5cb6817.webp" alt="" /><span>SECE.</span></Link>
        <span className="wp-dev-badge"><Code2 aria-hidden="true" /> Simulated activation</span>
      </header>
      <section className="wp-activation-card">
        <p className="wp-eyebrow">COUNCIL WORKSPACE</p>
        <h1>Activate an appointment</h1>
        <p className="wp-description">This development flow simulates the steps that will later be connected to verified identity and email services.</p>
        <ol className="wp-step-list" aria-label="Activation steps">
          {["Appointment UID", "Student identity", "Email verification", "Review & activate"].map((label, index) => (
            <li className={index <= step ? "is-current" : ""} key={label}><span>{index + 1}</span>{label}</li>
          ))}
        </ol>
        {step === 0 && (
          <div className="wp-form">
            <label htmlFor="appointment-uid">Council Appointment UID</label>
            <div className="wp-input-row">
              <input id="appointment-uid" autoComplete="off" maxLength={8} value={uid} onChange={(event) => setUid(event.target.value.toUpperCase())} placeholder="Enter the 8-character UID" />
              <button className="wp-button wp-button-primary" type="button" onClick={findAppointment} disabled={uid.trim().length !== 8}>Find appointment</button>
            </div>
          </div>
        )}
        {step === 1 && appointment && identity && (
          <div className="wp-activation-step">
            <h2>Appointment found</h2>
            <dl className="wp-review-list">
              <div><dt>Registered email</dt><dd>{maskEmail(appointment.email)}</dd></div>
              <div><dt>Designation</dt><dd>{appointment.designation}</dd></div>
              <div><dt>Appointment status</dt><dd><StatusBadge status={appointment.status} /></dd></div>
            </dl>
            {appointment.status === "active" ? (
              <button className="wp-button wp-button-primary" type="button" onClick={() => {
                const next = services.startSession(identity.userId, appointment.workspaceId);
                if (next) onActivated(next);
              }}>Open authorized workspace</button>
            ) : (
              <button className="wp-button wp-button-primary" type="button" onClick={() => setStep(2)}>Continue as existing student <ArrowRight aria-hidden="true" /></button>
            )}
          </div>
        )}
        {step === 2 && appointment && identity && (
          <div className="wp-activation-step">
            <h2>Confirm the permanent identity</h2>
            <div className="wp-preview-person">
              <span className="wp-avatar" style={{ backgroundColor: identity.avatar.color }}>{identity.avatar.initials}</span>
              <span><strong>{identity.name}</strong><small>{identity.userId} · {identity.registrationNumber}</small></span>
            </div>
            <p>This step uses the existing student account. No separate council account is created.</p>
            <button className="wp-button wp-button-primary" type="button" onClick={() => setStep(3)}>Continue to simulated email check</button>
          </div>
        )}
        {step === 3 && (
          <div className="wp-activation-step">
            <h2>Email verification</h2>
            <div className="wp-simulation-notice"><BadgeCheck aria-hidden="true" /><span><strong>Simulation only</strong><small>No OTP is sent, entered, or stored in this preview.</small></span></div>
            <button className="wp-button wp-button-primary" type="button" onClick={() => {
              if (appointment?.status === "pending-approval" || appointment?.status === "invitation-issued") {
                simulateApprovals();
              }
              setStep(4);
            }}>Simulate verification and review appointment</button>
          </div>
        )}
        {step === 4 && appointment && identity && (
          <div className="wp-activation-step">
            <h2>Review appointment</h2>
            <dl className="wp-review-list">
              <div><dt>Student</dt><dd>{identity.name}</dd></div>
              <div><dt>Permanent User ID</dt><dd>{identity.userId}</dd></div>
              <div><dt>Designation</dt><dd>{appointment.designation}</dd></div>
              <div><dt>Appointment UID</dt><dd>{appointment.appointmentUid}</dd></div>
              <div><dt>Tenure</dt><dd>{appointment.startsAt} — {appointment.endsAt}</dd></div>
              <div><dt>Required approval</dt><dd>{appointment.requiredApproval}</dd></div>
              <div><dt>Activation status</dt><dd><StatusBadge status={appointment.status} /></dd></div>
            </dl>
            <label className="wp-check-row">
              <input type="checkbox" checked={profileReady} onChange={(event) => setProfileReady(event.target.checked)} />
              <span>I have reviewed the simulated appointment and profile requirements.</span>
            </label>
            <button className="wp-button wp-button-primary" type="button" disabled={!profileReady || appointment.status !== "awaiting-activation"} onClick={activate}>Activate this workspace</button>
            {appointment.status !== "awaiting-activation" && appointment.status !== "active" && (
              <button className="wp-button" type="button" onClick={simulateApprovals}>Run simulated approvals</button>
            )}
          </div>
        )}
        {message && <p className="wp-feedback" role="status">{message}</p>}
        <footer className="wp-activation-footer">
          <button className="wp-text-button" type="button" onClick={() => { setStep(0); setAppointment(null); setMessage(""); }}>Start over</button>
          <Link className="wp-text-button" href="/dev/workspaces">Back to identity selector</Link>
        </footer>
        <p className="wp-disclaimer"><CircleHelp aria-hidden="true" /> This preview is not real authentication, email verification, or workspace authorization.</p>
      </section>
      <button className="wp-back-main" type="button" onClick={() => router.push("/")}>View main page ↗</button>
    </main>
  );
}

export { workspacePath };
