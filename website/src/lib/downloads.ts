import type { Downloads } from "./catalog.ts";
import type { LinuxSystem } from "./linux-repos.ts";

/** The download surfaces, in display order, that key into a Downloads object. */
export type SurfaceKey = Exclude<keyof Downloads, "generatedAt">;

/** One version line of the desktop client's repositories. */
export interface LinuxRepoSuite {
  /** apt suite and rpm folder name, e.g. "7". */
  suite: string;
  /** Heading, e.g. "ownCloud 7 (current)". */
  label: string;
  /** One sentence shown under the commands. */
  note: string;
}

/**
 * apt and rpm repository setup for a self-hosted package surface (the desktop
 * client). The first suite is shown open, the others collapsed.
 */
export interface LinuxRepos {
  /** Repository root without a trailing slash; holds owncloud.asc, deb/ and rpm/. */
  baseUrl: string;
  /** The page that publishes the same instructions next to the repositories. */
  installPage: string;
  suites: readonly LinuxRepoSuite[];
  /** Tested distributions, shown above the commands. */
  supportNote: string;
  /** Per package manager: what the file manager plugins need. */
  pluginNotes: Record<LinuxSystem, string>;
  /** When set, the client page shows a page-level "Beta" banner with this text. */
  beta?: string;
}

/** Display metadata for one download surface (the data itself lives in Downloads). */
export interface SurfaceMeta {
  key: SurfaceKey;
  name: string;
  tagline: string;
  repo: string;
  /** Docker Hub image (namespace/name) when the surface ships an official image. */
  dockerImage?: string;
  /** apt and rpm repository setup, when the surface ships self-hosted Linux repos. */
  linuxRepos?: LinuxRepos;
}

/**
 * apt and rpm repository setup for the desktop client, served from
 * packages.owncloud.com. The client's release pipeline fills the repositories
 * and publishes the same instructions at `installPage`.
 */
export const CLIENT_LINUX_REPOS: LinuxRepos = {
  baseUrl: "https://packages.owncloud.com/desktop",
  installPage: "https://packages.owncloud.com/desktop/index.html",
  suites: [
    { suite: "7", label: "ownCloud 7 (current)", note: "Version 7 is the current one." },
    { suite: "6", label: "ownCloud 6", note: "Version 6 gets fixes only. Pick version 7 unless you need 6." },
  ],
  supportNote:
    "One signed repository serves every distribution. Each release is tested on Debian 12 and 13, Ubuntu 22.04, 24.04 and 26.04, Fedora 44 and 45, openSUSE Leap 16.0 and Rocky Linux 9, on x86_64.",
  pluginNotes: {
    apt: "The Dolphin plugin needs KDE Plasma 6: Debian 13, Ubuntu 26.04 or later.",
    dnf: "On RHEL and Rocky Linux the plugins need the EPEL repository for their Python bindings. The Dolphin plugin needs KDE Plasma 6, which Fedora has and RHEL 9 and Rocky Linux 9 do not.",
    zypper: "The Dolphin plugin needs KDE Plasma 6: openSUSE Leap 16.0 or later.",
  },
  beta:
    "The package repositories open with the next desktop client release. Until then the commands below fail. The Windows, macOS and Linux downloads in the release history are unaffected.",
};

/**
 * Display order and labels for the download surfaces, shared by the downloads
 * landing page and the per-product release-history subpages so the two stay in
 * lockstep. Each `key` maps to a field on the published Downloads object.
 */
export const SURFACES: readonly SurfaceMeta[] = [
  { key: "ocis", name: "ownCloud Infinite Scale", tagline: "oCIS, the next-generation ownCloud", repo: "owncloud/ocis", dockerImage: "owncloud/ocis" },
  { key: "server", name: "ownCloud Classic", tagline: "ownCloud Classic, the PHP server", repo: "owncloud/core", dockerImage: "owncloud/server" },
  {
    key: "client",
    name: "Desktop Client",
    tagline: "Sync files on Windows, macOS and Linux",
    repo: "owncloud/client",
    linuxRepos: CLIENT_LINUX_REPOS,
  },
  { key: "android", name: "Android", tagline: "ownCloud for phones and tablets", repo: "owncloud/android" },
  { key: "ios", name: "iOS", tagline: "ownCloud for iPhone and iPad", repo: "owncloud/ios-app" },
] as const;
