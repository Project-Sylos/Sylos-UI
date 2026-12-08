import { describe, expect, it } from "vitest";
import {
  isLocalFilesystemService,
  isSftpService,
  needsPathCheckOsSubtype,
  providerIdFromService,
  resolvePathCheckTargetFromEndpoints,
} from "./pathCheckTarget";

describe("needsPathCheckOsSubtype", () => {
  it("is true for local and sftp", () => {
    expect(needsPathCheckOsSubtype({ type: "local" })).toBe(true);
    expect(needsPathCheckOsSubtype({ id: "local-1" })).toBe(true);
    expect(needsPathCheckOsSubtype({ type: "sftp" })).toBe(true);
    expect(needsPathCheckOsSubtype({ id: "sftp" })).toBe(true);
  });

  it("is false for cloud providers", () => {
    expect(needsPathCheckOsSubtype({ type: "cloud", id: "dropbox" })).toBe(false);
    expect(isLocalFilesystemService({ type: "sftp" })).toBe(false);
    expect(isSftpService({ type: "local" })).toBe(false);
  });
});

describe("providerIdFromService", () => {
  it("returns sftp from type or id", () => {
    expect(providerIdFromService({ type: "sftp" })).toBe("sftp");
    expect(providerIdFromService({ type: "cloud", id: "sftp-host" })).toBe("sftp");
  });
});

describe("resolvePathCheckTargetFromEndpoints", () => {
  it("returns destination OS when dest has an OS subtype", () => {
    expect(
      resolvePathCheckTargetFromEndpoints({
        sourceProvider: "local",
        destinationProvider: "sftp",
        sourceHasOsSubtype: true,
        destinationHasOsSubtype: true,
        sourceOs: "linux",
        destinationOs: "windows",
      })
    ).toBe("windows");
  });

  it("skips checks when both OS-bearing sides share the same OS", () => {
    expect(
      resolvePathCheckTargetFromEndpoints({
        sourceProvider: "sftp",
        destinationProvider: "sftp",
        sourceHasOsSubtype: true,
        destinationHasOsSubtype: true,
        sourceOs: "linux",
        destinationOs: "linux",
      })
    ).toBe("none");
  });

  it("uses auto for non-OS destinations with differing providers", () => {
    expect(
      resolvePathCheckTargetFromEndpoints({
        sourceProvider: "sftp",
        destinationProvider: "dropbox",
        sourceHasOsSubtype: true,
        destinationHasOsSubtype: false,
        sourceOs: "linux",
        destinationOs: "linux",
      })
    ).toBe("auto");
  });
});
