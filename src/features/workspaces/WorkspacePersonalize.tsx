"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ArrowDown, ArrowUp, Check, Eye, EyeOff, GripVertical, Monitor, Moon, RotateCcw, Sun } from "lucide-react";
import type {
  DashboardWidgetDefinition,
  DisplayDensity,
  UserAppearancePreferences,
  WorkspaceDashboardPreferences,
  WorkspaceDefinition,
  WorkspaceId,
} from "./model";

const themeChoices = [
  { id: "light", label: "Light", icon: Sun, description: "Bright surfaces and dark text." },
  { id: "dark", label: "Dark", icon: Moon, description: "Dark surfaces and softer contrast." },
  { id: "system", label: "System", icon: Monitor, description: "Follow your device appearance." },
] as const;

export function WorkspacePersonalize({
  workspaceId,
  authorizedWorkspaces,
  widgets,
  appearance,
  dashboardPreferences,
  onAppearanceChange,
  onDashboardChange,
  onReset,
}: {
  workspaceId: WorkspaceId;
  authorizedWorkspaces: WorkspaceDefinition[];
  widgets: DashboardWidgetDefinition[];
  appearance: UserAppearancePreferences;
  dashboardPreferences: WorkspaceDashboardPreferences;
  onAppearanceChange: (changes: Partial<UserAppearancePreferences>) => void;
  onDashboardChange: (changes: Partial<WorkspaceDashboardPreferences>) => void;
  onReset: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [resetPending, setResetPending] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [feedbackError, setFeedbackError] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const widgetById = new Map(widgets.map((widget) => [widget.id, widget]));
  const orderedWidgets = dashboardPreferences.widgetOrder
    .map((id) => widgetById.get(id))
    .filter((widget): widget is DashboardWidgetDefinition => Boolean(widget));
  const optionalIds = orderedWidgets.filter((widget) => !widget.required).map((widget) => widget.id);

  useEffect(() => {
    const node = contentRef.current;
    if (!node || !appearance.animationsEnabled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(node, { y: 8, autoAlpha: 0.8 }, { y: 0, autoAlpha: 1, duration: 0.22, ease: "power2.out", overwrite: true });
    return () => { gsap.killTweensOf(node); };
  }, [appearance.animationsEnabled, workspaceId]);

  const save = (action: () => void) => {
    try {
      action();
      setFeedback("Saved in this development preview.");
      setFeedbackError(false);
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "The preference could not be saved.");
      setFeedbackError(true);
    }
  };
  const moveOptional = (widgetId: string, direction: -1 | 1) => {
    const index = optionalIds.indexOf(widgetId);
    const nextIndex = index + direction;
    if (index < 0 || nextIndex < 0 || nextIndex >= optionalIds.length) return;
    const nextOptionalIds = [...optionalIds];
    [nextOptionalIds[index], nextOptionalIds[nextIndex]] = [nextOptionalIds[nextIndex], nextOptionalIds[index]];
    let optionalIndex = 0;
    const nextOrder = dashboardPreferences.widgetOrder.map((id) =>
      widgetById.get(id)?.required ? id : nextOptionalIds[optionalIndex++],
    );
    save(() => onDashboardChange({ widgetOrder: nextOrder }));
  };
  const swapOptional = (sourceId: string, targetId: string) => {
    const sourceIndex = optionalIds.indexOf(sourceId);
    const targetIndex = optionalIds.indexOf(targetId);
    if (sourceIndex < 0 || targetIndex < 0 || sourceIndex === targetIndex) return;
    const nextOptionalIds = [...optionalIds];
    [nextOptionalIds[sourceIndex], nextOptionalIds[targetIndex]] = [nextOptionalIds[targetIndex], nextOptionalIds[sourceIndex]];
    let optionalIndex = 0;
    const nextOrder = dashboardPreferences.widgetOrder.map((id) =>
      widgetById.get(id)?.required ? id : nextOptionalIds[optionalIndex++],
    );
    save(() => onDashboardChange({ widgetOrder: nextOrder }));
  };
  const toggleWidget = (widget: DashboardWidgetDefinition, visible: boolean) => {
    if (widget.required) return;
    const hiddenWidgetIds = visible
      ? dashboardPreferences.hiddenWidgetIds.filter((id) => id !== widget.id)
      : [...new Set([...dashboardPreferences.hiddenWidgetIds, widget.id])];
    save(() => onDashboardChange({ hiddenWidgetIds }));
  };
  return (
    <div className="wp-dashboard-content wp-preferences-content" ref={contentRef}>
      <section className="wp-preference-group">
        <div className="wp-preference-group-heading">
          <div><p className="wp-eyebrow">APPEARANCE</p><h2>Choose your theme</h2><p>Changes apply immediately across your workspaces.</p></div>
        </div>
        <div className="wp-theme-cards" role="group" aria-label="Theme">
          {themeChoices.map(({ id, label, icon: Icon, description }) => (
            <button
              className={`wp-theme-card${appearance.theme === id ? " is-selected" : ""}`}
              type="button"
              key={id}
              aria-pressed={appearance.theme === id}
              onClick={() => save(() => onAppearanceChange({ theme: id }))}
            >
              <span className="wp-theme-preview" data-preview-theme={id}>
                <span className="wp-theme-preview-sidebar" />
                <span className="wp-theme-preview-content">
                  <span className="wp-theme-preview-heading" />
                  <span className="wp-theme-preview-grid"><i /><i /><i /></span>
                  <span className="wp-theme-preview-list"><i /><i /></span>
                </span>
              </span>
              <span className="wp-theme-card-footer"><Icon aria-hidden="true" /><strong>{label}</strong>{appearance.theme === id && <Check aria-label="Selected" />}</span>
              <small>{description}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="wp-preference-group">
        <div className="wp-preference-group-heading">
          <div><p className="wp-eyebrow">DISPLAY</p><h2>Content density</h2><p>Adjust dashboard and list spacing without reducing control sizes.</p></div>
        </div>
        <div className="wp-density-options" role="group" aria-label="Display density">
          {(["compact", "comfortable"] as DisplayDensity[]).map((density) => (
            <button
              className={`wp-density-option${dashboardPreferences.density === density ? " is-selected" : ""}`}
              key={density}
              type="button"
              aria-pressed={dashboardPreferences.density === density}
              onClick={() => save(() => onDashboardChange({ density }))}
            >
              <span className={`wp-density-preview is-${density}`}><i /><i /><i /></span>
              <span><strong>{density === "compact" ? "Compact" : "Comfortable"}</strong><small>{density === "compact" ? "Less space between content." : "More breathing room around content."}</small></span>
              {dashboardPreferences.density === density && <Check aria-hidden="true" />}
            </button>
          ))}
        </div>
      </section>

      <section className="wp-preference-group">
        <div className="wp-preference-group-heading">
          <div><p className="wp-eyebrow">MOTION</p><h2>Interface animations</h2><p>Essential feedback remains available when decorative motion is off.</p></div>
          <label className="wp-switch-control">
            <input
              type="checkbox"
              role="switch"
              checked={appearance.animationsEnabled}
              onChange={(event) => save(() => onAppearanceChange({ animationsEnabled: event.target.checked }))}
            />
            <span className="wp-switch-track" aria-hidden="true"><span /></span>
            <span className="wp-sr-only">Enable interface animations</span>
          </label>
        </div>
        <p className="wp-preference-note">Your device’s reduced-motion preference is always respected.</p>
      </section>

      <section className="wp-preference-group">
        <div className="wp-preference-group-heading">
          <div><p className="wp-eyebrow">DASHBOARD LAYOUT</p><h2>Arrange your workspace</h2><p>Show, hide and reorder optional dashboard widgets. Required notices stay visible.</p></div>
          <button className="wp-quiet-button" type="button" aria-pressed={editing} onClick={() => setEditing((value) => !value)}>
            {editing ? "Done" : "Edit layout"}
          </button>
        </div>
        {editing ? (
          <ol className="wp-widget-editor" aria-label="Dashboard widgets. Drag or use the arrow controls to reorder optional widgets.">
            {orderedWidgets.map((widget, index) => {
              const isVisible = !dashboardPreferences.hiddenWidgetIds.includes(widget.id);
              const optionalIndex = optionalIds.indexOf(widget.id);
              return (
                <li
                  className={`wp-widget-editor-row${widget.required ? " is-required" : ""}`}
                  key={widget.id}
                  draggable={!widget.required}
                  onDragStart={(event) => {
                    if (!widget.required) event.dataTransfer.setData("text/plain", widget.id);
                  }}
                  onDragOver={(event) => { if (!widget.required) event.preventDefault(); }}
                  onDrop={(event) => {
                    event.preventDefault();
                    swapOptional(event.dataTransfer.getData("text/plain"), widget.id);
                  }}
                >
                  <GripVertical aria-hidden="true" className="wp-widget-grip" />
                  <span className="wp-widget-editor-copy"><strong>{widget.label}</strong><small>{widget.description}{widget.required ? " · Always shown" : ""}</small></span>
                  {!widget.required && (
                    <>
                      <div className="wp-widget-order-controls">
                        <button className="wp-icon-button" type="button" aria-label={`Move ${widget.label} up`} disabled={optionalIndex <= 0} onClick={() => moveOptional(widget.id, -1)}><ArrowUp aria-hidden="true" /></button>
                        <button className="wp-icon-button" type="button" aria-label={`Move ${widget.label} down`} disabled={optionalIndex === optionalIds.length - 1} onClick={() => moveOptional(widget.id, 1)}><ArrowDown aria-hidden="true" /></button>
                      </div>
                      <button className="wp-icon-button" type="button" aria-label={`${isVisible ? "Hide" : "Show"} ${widget.label}`} aria-pressed={isVisible} onClick={() => toggleWidget(widget, !isVisible)}>
                        {isVisible ? <Eye aria-hidden="true" /> : <EyeOff aria-hidden="true" />}
                      </button>
                    </>
                  )}
                  {widget.required && <span className="wp-required-label">Required</span>}
                  {!widget.required && <span className="wp-sr-only">Position {index + 1}</span>}
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="wp-preference-note">Optional widgets are arranged for {authorizedWorkspaces.find((item) => item.id === workspaceId)?.name ?? "this workspace"}.</p>
        )}
      </section>

      {authorizedWorkspaces.length > 1 && (
        <section className="wp-preference-group">
          <div className="wp-preference-group-heading">
            <div><p className="wp-eyebrow">STARTUP PREFERENCE</p><h2>Default workspace</h2><p>Choose an authorized workspace to open first.</p></div>
          </div>
          <label className="wp-preference-select-label" htmlFor="wp-default-workspace">Open this workspace by default</label>
          <select
            id="wp-default-workspace"
            className="wp-preference-select"
            value={appearance.defaultWorkspaceId ?? ""}
            onChange={(event) => save(() => onAppearanceChange({
              defaultWorkspaceId: event.target.value ? event.target.value as WorkspaceId : undefined,
            }))}
          >
            <option value="">No default selected</option>
            {authorizedWorkspaces.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}
          </select>
        </section>
      )}

      <footer className="wp-preferences-reset">
        <div><strong>Reset preferences</strong><small>Restore the appearance and this workspace’s dashboard layout. Account settings are not changed.</small></div>
        {resetPending ? (
          <span className="wp-reset-confirm">
            <button className="wp-quiet-button" type="button" onClick={() => setResetPending(false)}>Cancel</button>
            <button className="wp-quiet-button is-danger" type="button" onClick={() => {
              save(onReset);
              setResetPending(false);
            }}>Confirm reset</button>
          </span>
        ) : (
          <button className="wp-quiet-button" type="button" onClick={() => setResetPending(true)}><RotateCcw aria-hidden="true" /> Reset to default</button>
        )}
      </footer>
      {feedback && <p className={`wp-preference-feedback${feedbackError ? " is-error" : ""}`} role={feedbackError ? "alert" : "status"}>{feedback}</p>}
    </div>
  );
}
