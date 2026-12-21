/**
 * Copy-paste shell commands for the ownCloud desktop client's apt and rpm
 * repositories on packages.owncloud.com. They follow the install page the
 * client's release pipeline publishes at packages.owncloud.com/desktop/index.html;
 * change both together. Pure string builders, so they can be unit-tested.
 */

/** The package managers the instructions cover, in display order. */
export const SYSTEMS = ["apt", "dnf", "zypper"] as const;
export type LinuxSystem = (typeof SYSTEMS)[number];

/** Distributions each package manager stands for, as shown above its commands. */
export const SYSTEM_LABELS: Record<LinuxSystem, string> = {
  apt: "Debian, Ubuntu (apt)",
  dnf: "Fedora, RHEL, Rocky Linux (dnf)",
  zypper: "openSUSE (zypper)",
};

/** Fingerprint of the key that signs the repositories and packages. */
export const SIGNING_KEY_FINGERPRINT = "F05F 7DD7 953A 07DF 3657 9DAA 498C 45EB E94E 7B37";

const APT_KEY = "/etc/apt/keyrings/owncloud.asc";

/** Add the repository for one version line (`suite`, e.g. "7") and install the client. */
export function installCommands(baseUrl: string, system: LinuxSystem, suite: string): string {
  if (system === "apt") {
    return [
      "# Trust the signing key",
      "sudo install -d -m 0755 /etc/apt/keyrings",
      `wget -qO- ${baseUrl}/owncloud.asc \\`,
      `  | sudo tee ${APT_KEY} > /dev/null`,
      "",
      "# Add the repository",
      "sudo tee /etc/apt/sources.list.d/owncloud-client.sources > /dev/null <<EOF",
      "Types: deb",
      `URIs: ${baseUrl}/deb`,
      `Suites: ${suite}`,
      "Components: main",
      `Signed-By: ${APT_KEY}`,
      "EOF",
      "",
      "# Install",
      "sudo apt update",
      "sudo apt install owncloud-client",
    ].join("\n");
  }
  const repoFile = `${baseUrl}/rpm/${suite}/owncloud-client.repo`;
  const add =
    system === "dnf"
      ? ["sudo curl -fsSLo /etc/yum.repos.d/owncloud-client.repo \\", `  ${repoFile}`]
      : [`sudo zypper addrepo ${repoFile}`];
  return [
    "# Trust the signing key",
    `sudo rpm --import ${baseUrl}/owncloud.asc`,
    "",
    "# Add the repository",
    ...add,
    "",
    "# Install",
    `sudo ${system} install owncloud-client`,
  ].join("\n");
}

/** Install the file manager plugins that show the sync status. */
export function pluginCommands(system: LinuxSystem): string {
  const tool = `sudo ${system} install`;
  return [
    "# GNOME Files (Nautilus)",
    `${tool} owncloud-client-nautilus`,
    "# Cinnamon (Nemo)",
    `${tool} owncloud-client-nemo`,
    "# MATE (Caja)",
    `${tool} owncloud-client-caja`,
    "# KDE Plasma 6 (Dolphin)",
    `${tool} owncloud-client-dolphin`,
  ].join("\n");
}

/**
 * Download the signing key and print its fingerprint without trusting it, to
 * compare with SIGNING_KEY_FINGERPRINT before running installCommands. apt
 * uses wget like installCommands: Debian and Ubuntu desktops ship it, not curl.
 */
export function keyCheckCommand(baseUrl: string, system: LinuxSystem): string {
  const fetch = system === "apt" ? "wget -qO-" : "curl -fsSL";
  return `${fetch} ${baseUrl}/owncloud.asc | gpg --show-keys`;
}

/** Per package manager: what moveCommands does not cover. */
export const MOVE_NOTES: Record<LinuxSystem, string> = {
  apt: "This removes the old source list and the key file the old instructions installed.",
  dnf: "If you added the old repository under another file name, remove that file from /etc/yum.repos.d.",
  zypper: "This removes the repository the old instructions added. zypper named it owncloud, after the section in the old .repo file.",
};

/** Remove what the instructions for the old download.owncloud.com repositories added. */
export function moveCommands(system: LinuxSystem): string {
  if (system === "apt") {
    return [
      "sudo rm -f /etc/apt/sources.list.d/owncloud-client.list \\",
      "  /etc/apt/trusted.gpg.d/owncloud-client.gpg",
    ].join("\n");
  }
  if (system === "dnf") {
    return [
      "# Nothing to remove: the install commands replace",
      "# /etc/yum.repos.d/owncloud-client.repo",
    ].join("\n");
  }
  return "sudo zypper removerepo owncloud";
}
