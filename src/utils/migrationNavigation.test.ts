import { describe, expect, it } from "vitest";
import {
  navigationPathForStatus,
  sectionNavigationPath,
} from "./migrationNavigation";
import type { MigrationStatusResponse } from "../types/migrations";

function status(phase: string, id = "mig-1"): MigrationStatusResponse {
  return { id, status: phase } as MigrationStatusResponse;
}

describe("navigationPathForStatus", () => {
  it("opens discovery progress while traversal is running or suspended", () => {
    expect(navigationPathForStatus(status("traversal-suspended"))).toBe(
      "/progress-monitor/mig-1?mode=discovery"
    );
    expect(navigationPathForStatus(status("traversal-in-progress"))).toBe(
      "/progress-monitor/mig-1?mode=discovery"
    );
  });

  it("opens discovery review after traversal completes", () => {
    expect(navigationPathForStatus(status("awaiting-traversal-review"))).toBe(
      "/path-review/mig-1"
    );
  });
});

describe("sectionNavigationPath", () => {
  it("Discover mid-run goes to progress monitor, not discovery review", () => {
    expect(
      sectionNavigationPath(status("traversal-suspended"), "discover")
    ).toBe("/progress-monitor/mig-1?mode=discovery");
    expect(
      sectionNavigationPath(status("traversal-in-progress"), "discover")
    ).toBe("/progress-monitor/mig-1?mode=discovery");
  });

  it("Discover after traversal goes to discovery review", () => {
    expect(
      sectionNavigationPath(status("awaiting-traversal-review"), "discover")
    ).toBe("/path-review/mig-1");
  });

  it("Discover before discovery starts opens migration summary (root setup)", () => {
    expect(sectionNavigationPath(status("roots-set"), "discover")).toBe(
      "/summary"
    );
    expect(sectionNavigationPath(status("filters-set"), "discover")).toBe(
      "/summary"
    );
  });

  it("Copy before copy starts (post-discovery) opens copy plan", () => {
    expect(
      sectionNavigationPath(status("awaiting-traversal-review"), "copy")
    ).toBe("/path-review/mig-1/copy-plan");
  });

  it("Copy mid-run goes to copy progress monitor", () => {
    expect(sectionNavigationPath(status("copy-suspended"), "copy")).toBe(
      "/progress-monitor/mig-1?mode=copy"
    );
    expect(sectionNavigationPath(status("copy-in-progress"), "copy")).toBe(
      "/progress-monitor/mig-1?mode=copy"
    );
  });

  it("Copy after copy finishes opens copy review", () => {
    expect(
      sectionNavigationPath(status("awaiting-copy-review"), "copy")
    ).toBe("/path-review/mig-1");
  });

  it("Copy while discovery is still running does not open copy plan", () => {
    expect(
      sectionNavigationPath(status("traversal-suspended"), "copy")
    ).toBe("/progress-monitor/mig-1?mode=discovery");
  });

  it("Remove mid-run goes to delete progress monitor", () => {
    expect(sectionNavigationPath(status("delete-suspended"), "remove")).toBe(
      "/progress-monitor/mig-1?mode=delete"
    );
  });

  it("Remove after copy review opens source-cleanup plan", () => {
    expect(
      sectionNavigationPath(status("awaiting-copy-review"), "remove")
    ).toBe("/path-review/mig-1/source-cleanup");
  });
});
