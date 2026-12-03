"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Bell,
  Building2,
  CalendarDays,
  CircleHelp,
  ExternalLink,
  Eye,
  LockKeyhole,
  MonitorSmartphone,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import type {
  AccountSettingsPreferences,
  MockAppointment,
  MockIdentity,
  WorkspaceDefinition,
} from "./model";
import { StatusBadge } from "./WorkspacePreviewPrimitives";

const categories = [
  { id: "account", label: "Account information", group: "ACCOUNT", icon: UserRound },
  { id: "security", label: "Password & security", group: "ACCOUNT", icon: LockKeyhole },
  { id: "devices", label: "Devices & sessions", group: "ACCOUNT", icon: MonitorSmartphone },
  { id: "notifications", label: "Notifications", group: "PREFERENCES", icon: Bell },
  { id: "privacy", label: "Privacy", group: "PREFERENCES", icon: Eye },
  { id: "workspace", label: "Workspace information", group: "WORKSPACE", icon: Building2 },
  { id: "support", label: "Help & support", group: "SUPPORT", icon: CircleHelp },
] as const;

type SettingsCategory = typeof categories[number]["id"];

function isSettingsCategory(value: string | null): value is SettingsCategory {
  return categories.some((category) => category.id === value);
}

export function WorkspaceSettings({
  identity,
  workspace,
  authorizedWorkspaces,
  appointment,
  appointments,
  accountSettings,
  onAccountSettingsChange,
  animationsEnabled,
  supportHref,
}: {
  identity: MockIdentity;
  workspace: WorkspaceDefinition;
  authorizedWorkspaces: WorkspaceDefinition[];
  appointment?: MockAppointment;
  appointments: MockAppointment[];
  accountSettings: AccountSettingsPreferences;
  onAccountSettingsChange: (changes: Partial<AccountSettingsPreferences>) => void;
  animationsEnabled: boolean;
  supportHref?: string;
}) {
  const [activeCategory, setActiveCategory] = useState<SettingsCategory>("account");
  const [mobileCategory, setMobileCategory] = useState<SettingsCategory | null>(null);
  const [feedback, setFeedback] = useState("");
  const [feedbackError, setFeedbackError] = useState(false);
  const [deviceName, setDeviceName] = useState("This browser");
  const detailRef = useRef<HTMLDivElement>(null);
  const previousScrollY = useRef(0);
  const active = categories.find((category) => category.id === (mobileCategory ?? activeCategory)) ?? categories[0];
  const currentAppointments = appointments.filter((item) =>
    item.userId === identity.userId && authorizedWorkspaces.some((member) => member.id === item.workspaceId),
  );
  const shouldShowProjectUpdates = workspace.modules.some((item) => /project|research/i.test(`${item.id} ${item.label}`));
  const shouldShowCommunityUpdates = workspace.modules.some((item) => /communit|member/i.test(`${item.id} ${item.label}`));

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const category = new URLSearchParams(window.location.search).get("category");
      if (isSettingsCategory(category)) setMobileCategory(category);
      const agent = navigator.userAgent;
      setDeviceName(/Windows/i.test(agent) ? "Windows browser" : /Macintosh|Mac OS/i.test(agent) ? "Mac browser" : /Android/i.test(agent) ? "Android browser" : /iPhone|iPad/i.test(agent) ? "Apple mobile browser" : "This browser");
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const node = detailRef.current;
    if (!node || !animationsEnabled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(node, { x: 8, autoAlpha: 0.8 }, { x: 0, autoAlpha: 1, duration: 0.2, ease: "power2.out", overwrite: true });
    return () => { gsap.killTweensOf(node); };
  }, [active.id, animationsEnabled]);

  useEffect(() => {
    const onPopState = () => {
      const category = new URLSearchParams(window.location.search).get("category");
      setMobileCategory(isSettingsCategory(category) ? category : null);
      if (!isSettingsCategory(category)) window.scrollTo({ top: previousScrollY.current, behavior: "auto" });
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const setCategory = (categoryId: SettingsCategory) => {
    setActiveCategory(categoryId);
    if (window.matchMedia("(max-width: 760px)").matches) {
      previousScrollY.current = window.scrollY;
      setMobileCategory(categoryId);
      const url = new URL(window.location.href);
      url.searchParams.set("category", categoryId);
      window.history.pushState({ settingsCategory: categoryId }, "", url);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };
  const returnToCategories = () => {
    setMobileCategory(null);
    const url = new URL(window.location.href);
    url.searchParams.delete("category");
    window.history.replaceState(null, "", url);
    window.scrollTo({ top: previousScrollY.current, behavior: "smooth" });
  };
  const save = (changes: Partial<AccountSettingsPreferences>) => {
    try {
      onAccountSettingsChange(changes);
      setFeedback("Saved in this development preview.");
      setFeedbackError(false);
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "The setting could not be saved.");
      setFeedbackError(true);
    }
  };

  return (
    <div className={`wp-settings-layout${mobileCategory ? " has-mobile-category" : ""}`}>
      <aside className="wp-settings-sidebar" aria-label="Settings categories">
        <div className="wp-settings-account">
          <span className="wp-avatar" style={{ backgroundColor: identity.avatar.color }}>{identity.avatar.initials}</span>
          <span><strong>{identity.name}</strong><small>{identity.email}</small></span>
        </div>
        {["ACCOUNT", "PREFERENCES", "WORKSPACE", "SUPPORT"].map((group) => (
          <nav className="wp-settings-nav-group" aria-label={`${group.toLowerCase()} settings`} key={group}>
            <p>{group}</p>
            {categories.filter((category) => category.group === group).map(({ id, label, icon: Icon }) => (
              <button
                type="button"
                key={id}
                className={`wp-settings-nav-item${activeCategory === id ? " is-active" : ""}`}
                aria-current={activeCategory === id ? "page" : undefined}
                onClick={() => setCategory(id)}
              >
                <Icon aria-hidden="true" /><span>{label}</span>
              </button>
            ))}
          </nav>
        ))}
      </aside>

      <div className="wp-settings-mobile-list">
        <div className="wp-settings-account">
          <span className="wp-avatar" style={{ backgroundColor: identity.avatar.color }}>{identity.avatar.initials}</span>
          <span><strong>{identity.name}</strong><small>{identity.email}</small></span>
        </div>
        {categories.map(({ id, label, group, icon: Icon }) => (
          <button type="button" className="wp-settings-mobile-item" key={id} onClick={() => setCategory(id)}>
            <span className="wp-settings-mobile-icon"><Icon aria-hidden="true" /></span>
            <span><small>{group}</small><strong>{label}</strong></span>
            <span aria-hidden="true">›</span>
          </button>
        ))}
      </div>

      <section className="wp-settings-detail" ref={detailRef} aria-labelledby="wp-settings-title">
        {mobileCategory && (
          <button className="wp-settings-back" type="button" onClick={returnToCategories}><ArrowLeft aria-hidden="true" /> Settings</button>
        )}
        <header className="wp-settings-detail-header">
          <p className="wp-eyebrow">{active.group}</p>
          <h2 id="wp-settings-title">{active.label}</h2>
        </header>
        {active.id === "account" && <AccountSection identity={identity} workspace={workspace} appointment={appointment} />}
        {active.id === "security" && <SecuritySection identity={identity} />}
        {active.id === "devices" && <DevicesSection deviceName={deviceName} />}
        {active.id === "notifications" && (
          <NotificationsSection
            settings={accountSettings}
            onChange={save}
            showProjectUpdates={shouldShowProjectUpdates}
            showCommunityUpdates={shouldShowCommunityUpdates}
          />
        )}
        {active.id === "privacy" && <PrivacySection settings={accountSettings} onChange={save} />}
        {active.id === "workspace" && (
          <WorkspaceInformationSection
            identity={identity}
            workspace={workspace}
            authorizedWorkspaces={authorizedWorkspaces}
            currentAppointment={appointment}
            appointments={currentAppointments}
          />
        )}
        {active.id === "support" && <SupportSection workspace={workspace} helpHref={supportHref} />}
        {feedback && <p className={`wp-settings-feedback${feedbackError ? " is-error" : ""}`} role={feedbackError ? "alert" : "status"}>{feedback}</p>}
      </section>
    </div>
  );
}

function SettingGroup({ title, children }: { title: string; children: ReactNode }) {
  return <section className="wp-settings-group"><h3>{title}</h3><div>{children}</div></section>;
}

function ReadonlyRow({ label, value }: { label: string; value: ReactNode }) {
  return <div className="wp-settings-row"><span>{label}</span><strong>{value || "—"}</strong></div>;
}

function ToggleRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="wp-settings-toggle-row">
      <span><strong>{title}</strong><small>{description}</small></span>
      <span className="wp-switch-control">
        <input type="checkbox" role="switch" checked={checked} onChange={(event) => onChange(event.target.checked)} />
        <span className="wp-switch-track" aria-hidden="true"><span /></span>
      </span>
    </label>
  );
}

function AccountSection({
  identity,
  workspace,
  appointment,
}: {
  identity: MockIdentity;
  workspace: WorkspaceDefinition;
  appointment?: MockAppointment;
}) {
  return (
    <>
      <SettingGroup title="Account information">
        <ReadonlyRow label="Full name" value={identity.name} />
        <ReadonlyRow label="Registered email" value={identity.email} />
        <ReadonlyRow label="Permanent User ID" value={identity.userId} />
        <ReadonlyRow label="Account type" value={identity.primaryIdentity} />
        <ReadonlyRow label="Designation" value={appointment?.designation ?? workspace.designation} />
      </SettingGroup>
      <p className="wp-settings-note"><BadgeCheck aria-hidden="true" /> Permanent User ID and designation are read-only. Public biography, portfolio and achievements belong on Profile.</p>
    </>
  );
}

function SecuritySection({ identity }: { identity: MockIdentity }) {
  return (
    <>
      <SettingGroup title="Password & security">
        <ReadonlyRow label="Password" value="Managed by identity provider" />
        <ReadonlyRow label="Two-factor authentication" value="Not connected in this preview" />
        <ReadonlyRow label="Email verification" value="Not connected in this preview" />
      </SettingGroup>
      <p className="wp-settings-note"><LockKeyhole aria-hidden="true" /> Password changes and two-factor authentication require the configured authentication provider. No credentials or OTPs are collected here.</p>
      <SettingGroup title="Recent security activity">
        <p className="wp-settings-empty">No security activity is available for this development identity.</p>
        <small className="wp-settings-caption">Security history is not connected to a real authentication provider.</small>
      </SettingGroup>
      <span className="wp-sr-only">Security settings for {identity.name}</span>
    </>
  );
}

function DevicesSection({ deviceName }: { deviceName: string }) {
  return (
    <>
      <SettingGroup title="Current device">
        <ReadonlyRow label={deviceName} value="Current preview session" />
        <ReadonlyRow label="Session management" value="Not connected to an authentication provider" />
      </SettingGroup>
      <SettingGroup title="Other active sessions">
        <p className="wp-settings-empty">No other sessions are available in this preview.</p>
        <ReadonlyRow label="Session revocation" value="Not connected to an authentication provider" />
      </SettingGroup>
    </>
  );
}

function NotificationsSection({
  settings,
  onChange,
  showProjectUpdates,
  showCommunityUpdates,
}: {
  settings: AccountSettingsPreferences;
  onChange: (changes: Partial<AccountSettingsPreferences>) => void;
  showProjectUpdates: boolean;
  showCommunityUpdates: boolean;
}) {
  return (
    <>
      <SettingGroup title="Delivery">
        <ToggleRow title="Email notifications" description="Optional updates delivered to your registered email." checked={settings.emailNotifications} onChange={(checked) => onChange({ emailNotifications: checked })} />
        <ToggleRow title="In-app notifications" description="Optional updates shown inside your workspace." checked={settings.inAppNotifications} onChange={(checked) => onChange({ inAppNotifications: checked })} />
      </SettingGroup>
      <SettingGroup title="Updates">
        <ToggleRow title="Event reminders" description="Reminders for relevant upcoming events." checked={settings.eventReminders} onChange={(checked) => onChange({ eventReminders: checked })} />
        {showProjectUpdates && <ToggleRow title="Project updates" description="Changes to projects and assigned work." checked={settings.projectUpdates} onChange={(checked) => onChange({ projectUpdates: checked })} />}
        {showCommunityUpdates && <ToggleRow title="Community updates" description="Relevant community and membership activity." checked={settings.communityUpdates} onChange={(checked) => onChange({ communityUpdates: checked })} />}
      </SettingGroup>
      <p className="wp-settings-note"><ShieldCheck aria-hidden="true" /> Security, appointment and required administrative alerts are mandatory and cannot be disabled.</p>
    </>
  );
}

function PrivacySection({
  settings,
  onChange,
}: {
  settings: AccountSettingsPreferences;
  onChange: (changes: Partial<AccountSettingsPreferences>) => void;
}) {
  return (
    <>
      <SettingGroup title="Profile visibility">
        <label className="wp-settings-select-row">
          <span><strong>Who can see your profile?</strong><small>Controls your public-facing profile visibility.</small></span>
          <select value={settings.profileVisibility} onChange={(event) => onChange({ profileVisibility: event.target.value as AccountSettingsPreferences["profileVisibility"] })}>
            <option value="members">Workspace members</option>
            <option value="public">Public</option>
            <option value="private">Private</option>
          </select>
        </label>
        <ToggleRow title="Show optional contact information" description="Keep private unless you choose to share it." checked={settings.contactInformationVisible} onChange={(checked) => onChange({ contactInformationVisible: checked })} />
      </SettingGroup>
      <SettingGroup title="Data & privacy">
        <p className="wp-settings-empty">Data export and deletion options will be available when privacy services are connected.</p>
        <ReadonlyRow label="Privacy policy" value="Not configured in this preview" />
      </SettingGroup>
    </>
  );
}

function WorkspaceInformationSection({
  identity,
  workspace,
  authorizedWorkspaces,
  currentAppointment,
  appointments,
}: {
  identity: MockIdentity;
  workspace: WorkspaceDefinition;
  authorizedWorkspaces: WorkspaceDefinition[];
  currentAppointment?: MockAppointment;
  appointments: MockAppointment[];
}) {
  return (
    <>
      <SettingGroup title="Current workspace">
        <ReadonlyRow label="Workspace" value={workspace.name} />
        <ReadonlyRow label="Permanent User ID" value={identity.userId} />
        <ReadonlyRow label="Current designation" value={currentAppointment?.designation ?? workspace.designation} />
      </SettingGroup>
      <SettingGroup title="Authorized workspace memberships">
        {authorizedWorkspaces.map((item) => {
          const membership = identity.memberships.find((record) => record.workspaceId === item.id);
          const membershipAppointment = appointments.find((record) => record.workspaceId === item.id);
          return <ReadonlyRow key={item.id} label={item.name} value={<>{item.designation ?? membershipAppointment?.designation ?? item.department} · {membership?.status ?? "active"}</>} />;
        })}
        {!authorizedWorkspaces.length && <p className="wp-settings-empty">No authorized workspaces are available in this preview.</p>}
      </SettingGroup>
      {appointments.length > 0 && (
        <SettingGroup title="Official appointments">
          {appointments.map((item) => (
            <div className="wp-settings-appointment" key={item.id}>
              <ReadonlyRow label={item.designation} value={<StatusBadge status={item.status} />} />
              <ReadonlyRow label="Appointment UID" value={item.appointmentUid} />
              <ReadonlyRow label="Tenure" value={`${item.startsAt} – ${item.endsAt}`} />
            </div>
          ))}
        </SettingGroup>
      )}
      {appointments.length > 0 && <p className="wp-settings-note"><CalendarDays aria-hidden="true" /> Official appointment details are read-only. Role, appointment and permission management remain in their administration modules.</p>}
    </>
  );
}

function SupportSection({ workspace, helpHref }: { workspace: WorkspaceDefinition; helpHref?: string }) {
  return (
    <>
      <SettingGroup title="Help & support">
        {helpHref ? (
          <>
            <SupportLink href={helpHref} icon={<CircleHelp aria-hidden="true" />} title="Help & support" detail="Open the available workspace help module." />
            <ReadonlyRow label="Report a problem" value="No reporting route is configured in this preview" />
            <ReadonlyRow label="Contact support" value="No contact route is configured in this preview" />
          </>
        ) : (
          <>
            <ReadonlyRow label="Help & support" value="Not connected in this preview" />
            <ReadonlyRow label="Report a problem" value="Not connected in this preview" />
            <ReadonlyRow label="Contact support" value="Not connected in this preview" />
          </>
        )}
      </SettingGroup>
      <SettingGroup title="About SECE">
        <ReadonlyRow label="Platform version" value="1.0.0 · UI preview" />
        <ReadonlyRow label="Terms of use" value="No existing policy route is configured." />
        <ReadonlyRow label="Privacy policy" value="No existing policy route is configured." />
        <SupportLink href="/" icon={<ExternalLink aria-hidden="true" />} title="About SECE" detail={`Return to the SECE main page from ${workspace.shortName}.`} />
      </SettingGroup>
      <p className="wp-settings-note"><ShieldCheck aria-hidden="true" /> This development interface uses fictional identity and workspace fixtures.</p>
    </>
  );
}

function SupportLink({ href, icon, title, detail }: { href: string; icon: ReactNode; title: string; detail: string }) {
  return <Link className="wp-settings-link-row" href={href}><span className="wp-settings-link-icon">{icon}</span><span><strong>{title}</strong><small>{detail}</small></span><ExternalLink aria-hidden="true" className="wp-settings-link-external" /></Link>;
}
