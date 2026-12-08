import {
  getMigrationPhase,
  type MigrationStatusResponse,
} from "../types/migrations";
import type { PathReviewLifecycleStep } from "./pathReviewPhase";

/** Progress-monitor mode query for a lifecycle phase. */
export function progressMonitorModeForPhase(
  phase: string
): "discovery" | "copy" | "delete" {
  if (
    phase === "copy-in-progress" ||
    phase === "copy-suspended" ||
    phase === "copy-finalizing" ||
    phase === "copy-finalize-failed" ||
    phase === "awaiting-copy-review"
  ) {
    return "copy";
  }
  if (
    phase === "delete-in-progress" ||
    phase === "delete-suspended" ||
    phase === "delete-finalizing" ||
    phase === "delete-finalize-failed" ||
    phase === "awaiting-delete-review"
  ) {
    return "delete";
  }
  return "discovery";
}

function progressMonitorPath(
  migrationId: string,
  mode: "discovery" | "copy" | "delete"
): string {
  return `/progress-monitor/${migrationId}?mode=${mode}`;
}

function isDiscoveryRunPhase(phase: string): boolean {
  return (
    phase === "traversal-in-progress" ||
    phase === "traversal-suspended" ||
    phase === "traversal-finalizing" ||
    phase === "traversal-finalize-failed"
  );
}

function isCopyRunPhase(phase: string): boolean {
  return (
    phase === "copy-in-progress" ||
    phase === "copy-suspended" ||
    phase === "copy-finalizing" ||
    phase === "copy-finalize-failed"
  );
}

function isDeleteRunPhase(phase: string): boolean {
  return (
    phase === "delete-in-progress" ||
    phase === "delete-suspended" ||
    phase === "delete-finalizing" ||
    phase === "delete-finalize-failed"
  );
}

/**
 * Last known page for a migration: review / progress / summary for setup.
 * Does not start or resume work; that stays on the destination page.
 */
export function navigationPathForStatus(
  statusData: Pick<MigrationStatusResponse, "id" | "phase" | "status">
): string {
  const phase = getMigrationPhase(statusData);
  const migrationId = statusData.id;

  switch (phase) {
    case "awaiting-traversal-review":
    case "awaiting-copy-review":
      return `/path-review/${migrationId}`;
    case "awaiting-delete-review":
      return `/path-review/${migrationId}/source-cleanup`;
    case "traversal-suspended":
    case "traversal-in-progress":
    case "traversal-finalizing":
    case "traversal-finalize-failed":
    case "copy-suspended":
    case "copy-in-progress":
    case "copy-finalizing":
    case "copy-finalize-failed":
    case "delete-suspended":
    case "delete-in-progress":
    case "delete-finalizing":
    case "delete-finalize-failed":
    case "failed": {
      const mode = progressMonitorModeForPhase(phase);
      return progressMonitorPath(migrationId, mode);
    }
    case "roots-set":
    case "filters-set":
      return `/summary`;
    default:
      break;
  }

  return `/summary`;
}

/**
 * Sidebar Discover / Copy / Remove target for a migration phase.
 * Matches resume open for the active stage: mid-run → progress monitor;
 * review/plan → the matching review page (not a later stage's review).
 */
export function sectionNavigationPath(
  statusData: Pick<MigrationStatusResponse, "id" | "phase" | "status">,
  step: PathReviewLifecycleStep
): string {
  const migrationId = statusData.id;
  const phase = getMigrationPhase(statusData);

  switch (step) {
    case "discover":
      if (isDiscoveryRunPhase(phase) || phase === "failed") {
        return progressMonitorPath(migrationId, "discovery");
      }
      // Roots chosen but discovery not started: same as resume → summary / root setup.
      if (!isPastSetupPhase(statusData)) {
        return navigationPathForStatus(statusData);
      }
      return `/path-review/${migrationId}`;
    case "copy":
      if (phase === "awaiting-traversal-review") {
        return `/path-review/${migrationId}/copy-plan`;
      }
      if (isCopyRunPhase(phase)) {
        return progressMonitorPath(migrationId, "copy");
      }
      if (
        phase === "awaiting-copy-review" ||
        isDeleteRunPhase(phase) ||
        phase === "awaiting-delete-review"
      ) {
        return `/path-review/${migrationId}`;
      }
      // Discovery still running or setup: same as resume (do not open copy-plan early).
      return navigationPathForStatus(statusData);
    case "remove":
      if (isDeleteRunPhase(phase)) {
        return progressMonitorPath(migrationId, "delete");
      }
      if (
        phase === "awaiting-copy-review" ||
        phase === "awaiting-delete-review"
      ) {
        return `/path-review/${migrationId}/source-cleanup`;
      }
      return navigationPathForStatus(statusData);
  }
}

/** True when the migration has progressed past root/filter setup. */
export function isPastSetupPhase(
  response: { phase?: string; status?: string } | null | undefined
): boolean {
  const phase = getMigrationPhase(response);
  if (!phase) return false;
  return (
    phase !== "roots-set" &&
    phase !== "filters-set" &&
    phase !== "roots-partial"
  );
}

/** Navigational CTA: open the last page for this migration (does not start work). */
export function openLastPageLabel(
  response: { phase?: string; status?: string } | null | undefined
): string {
  const phase = getMigrationPhase(response);
  if (phase.startsWith("awaiting-") && phase.endsWith("-review")) {
    return "Open review";
  }
  return "Open progress monitor";
}
