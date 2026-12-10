import { describe, it, expect } from "vitest";
import {
  SYSTEMS,
  SIGNING_KEY_FINGERPRINT,
  installCommands,
  pluginCommands,
  keyCheckCommand,
  moveCommands,
  MOVE_NOTES,
} from "./linux-repos.ts";

const BASE = "https://packages.owncloud.com/desktop";

describe("installCommands", () => {
  it("writes a deb822 source for the suite, signed by the downloaded key", () => {
    const out = installCommands(BASE, "apt", "6");
    expect(out).toContain(`wget -qO- ${BASE}/owncloud.asc \\\n  | sudo tee /etc/apt/keyrings/owncloud.asc > /dev/null`);
    expect(out).toContain(
      [
        "sudo tee /etc/apt/sources.list.d/owncloud-client.sources > /dev/null <<EOF",
        "Types: deb",
        `URIs: ${BASE}/deb`,
        "Suites: 6",
        "Components: main",
        "Signed-By: /etc/apt/keyrings/owncloud.asc",
        "EOF",
      ].join("\n"),
    );
    expect(out).toContain("sudo apt install owncloud-client");
  });

  it("downloads the suite's .repo file for dnf", () => {
    const out = installCommands(BASE, "dnf", "7");
    expect(out).toContain(`sudo rpm --import ${BASE}/owncloud.asc`);
    expect(out).toContain(
      `sudo curl -fsSLo /etc/yum.repos.d/owncloud-client.repo \\\n  ${BASE}/rpm/7/owncloud-client.repo`,
    );
    expect(out).toContain("sudo dnf install owncloud-client");
  });

  it("adds the suite's .repo file with zypper", () => {
    const out = installCommands(BASE, "zypper", "6");
    expect(out).toContain(`sudo rpm --import ${BASE}/owncloud.asc`);
    expect(out).toContain(`sudo zypper addrepo ${BASE}/rpm/6/owncloud-client.repo`);
    expect(out).toContain("sudo zypper install owncloud-client");
  });

  it("carries no shell prompts or display markers", () => {
    for (const sys of SYSTEMS) {
      for (const line of installCommands(BASE, sys, "7").split("\n")) {
        expect(line).not.toMatch(/^(\$|>) /);
      }
    }
  });
});

describe("pluginCommands", () => {
  it("installs all four file manager plugins with the system's tool", () => {
    for (const sys of SYSTEMS) {
      const out = pluginCommands(sys);
      for (const fm of ["nautilus", "nemo", "caja", "dolphin"]) {
        expect(out).toContain(`sudo ${sys} install owncloud-client-${fm}`);
      }
    }
  });
});

describe("keyCheckCommand", () => {
  it("checks the published key before anything trusts it", () => {
    expect(keyCheckCommand(BASE, "apt")).toBe(`wget -qO- ${BASE}/owncloud.asc | gpg --show-keys`);
    expect(keyCheckCommand(BASE, "dnf")).toBe(`curl -fsSL ${BASE}/owncloud.asc | gpg --show-keys`);
    expect(keyCheckCommand(BASE, "zypper")).toBe(`curl -fsSL ${BASE}/owncloud.asc | gpg --show-keys`);
  });

  it("names the key the repositories are signed with", () => {
    expect(SIGNING_KEY_FINGERPRINT).toBe("F05F 7DD7 953A 07DF 3657 9DAA 498C 45EB E94E 7B37");
  });
});

describe("moveCommands", () => {
  it("removes what the old download.owncloud.com instructions added", () => {
    expect(moveCommands("apt")).toContain("/etc/apt/sources.list.d/owncloud-client.list");
    expect(moveCommands("apt")).toContain("/etc/apt/trusted.gpg.d/owncloud-client.gpg");
    // The old .repo files' section is [owncloud], which zypper takes as the alias.
    expect(moveCommands("zypper")).toBe("sudo zypper removerepo owncloud");
    expect(moveCommands("dnf")).toMatch(/^# /);
  });
});

describe("MOVE_NOTES", () => {
  it("tells dnf users to remove an old repo file under another name", () => {
    expect(MOVE_NOTES.dnf).toContain("/etc/yum.repos.d");
  });
});
