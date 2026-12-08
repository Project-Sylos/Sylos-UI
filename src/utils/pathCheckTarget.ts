/** OS subtypes for destination-name path rules (local FS and SFTP). */
export type LocalOsSubtype = "linux" | "windows" | "macos";

export const LOCAL_OS_SUBTYPE_OPTIONS: { value: LocalOsSubtype; label: string }[] = [
  { value: "linux", label: "Linux" },
  { value: "windows", label: "Windows" },
  { value: "macos", label: "macOS" },
];

function normalizeProviderKey(raw?: string): string {
  return (raw || "").trim().toLowerCase().replace(/[-\s]/g, "_");
}

/** Best-effort provider id from a UI service descriptor. */
export function providerIdFromService(service?: {
  id?: string;
  type?: string;
  displayName?: string;
}): string {
  if (!service) return "";
  const type = normalizeProviderKey(service.type);
  if (type === "local" || type === "spectra" || type === "sftp") return type;
  if (type && type !== "cloud") return type;
  const id = normalizeProviderKey(service.id);
  const name = normalizeProviderKey(service.displayName);
  for (const key of [
    "dropbox",
    "box",
    "onedrive",
    "one_drive",
    "sharepoint",
    "share_point",
    "sharefile",
    "egnyte",
    "google_drive",
    "gdrive",
    "sftp",
  ]) {
    if (id.includes(key) || name.includes(key)) {
      if (key === "one_drive") return "onedrive";
      if (key === "share_point") return "sharepoint";
      if (key === "gdrive") return "google_drive";
      return key;
    }
  }
  return id || type;
}

export function isLocalFilesystemService(service?: {
  type?: string;
  id?: string;
}): boolean {
  const type = normalizeProviderKey(service?.type);
  if (type === "local") return true;
  const id = normalizeProviderKey(service?.id);
  return id === "local" || id.startsWith("local");
}

export function isSftpService(service?: { type?: string; id?: string }): boolean {
  const type = normalizeProviderKey(service?.type);
  if (type === "sftp") return true;
  const id = normalizeProviderKey(service?.id);
  return id === "sftp" || id.startsWith("sftp");
}

/** Local FS and SFTP need an explicit OS for GPL destination-name checks. */
export function needsPathCheckOsSubtype(service?: {
  type?: string;
  id?: string;
}): boolean {
  return isLocalFilesystemService(service) || isSftpService(service);
}

/** Detect the browser/OS host for default local subtype. */
export function detectHostLocalOs(): LocalOsSubtype {
  const platform = (navigator.platform || "").toLowerCase();
  const ua = (navigator.userAgent || "").toLowerCase();
  if (platform.includes("win") || ua.includes("windows")) return "windows";
  if (platform.includes("mac") || ua.includes("mac os") || ua.includes("macintosh")) {
    return "macos";
  }
  return "linux";
}

/**
 * Resolve engine pathCheckTarget from endpoint providers + OS subtypes.
 * Path rules always follow the destination. Same OS on both OS-bearing sides disables checks.
 */
export function resolvePathCheckTargetFromEndpoints(args: {
  sourceProvider: string;
  destinationProvider: string;
  sourceHasOsSubtype: boolean;
  destinationHasOsSubtype: boolean;
  sourceOs: LocalOsSubtype;
  destinationOs: LocalOsSubtype;
}): string {
  const src = normalizeProviderKey(args.sourceProvider);
  const dst = normalizeProviderKey(args.destinationProvider);

  if (args.destinationHasOsSubtype) {
    // Same naming rules (e.g. linux -> linux, including local↔SFTP): skip checks.
    if (args.sourceHasOsSubtype && args.sourceOs === args.destinationOs) {
      return "none";
    }
    return args.destinationOs;
  }

  // Non-OS destination: skip when service types match, otherwise use destination rules.
  if (src && dst && src === dst) return "none";
  return "auto";
}

/** Soft cloud destinations that support opt-in Windows desktop-sync overlays. */
export function supportsWindowsCompatOverlay(providerId: string): boolean {
  const p = normalizeProviderKey(providerId);
  if (!p || p.includes("spectra")) return false;
  if (p.includes("dropbox")) return true;
  if (p.includes("egnyte") || p.includes("sharefile") || p.includes("share_file")) {
    return true;
  }
  // Box but not Dropbox (already handled)
  if (p === "box" || p.endsWith("_box") || p.startsWith("box_")) return true;
  return false;
}
