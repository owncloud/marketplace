import { describe, it, expect } from "vitest";
import { SURFACES, CLIENT_LINUX_REPOS } from "./downloads.ts";

describe("client Linux repo metadata", () => {
  it("points at the repositories on packages.owncloud.com", () => {
    expect(CLIENT_LINUX_REPOS.baseUrl).toBe("https://packages.owncloud.com/desktop");
    expect(CLIENT_LINUX_REPOS.installPage).toBe("https://packages.owncloud.com/desktop/index.html");
  });

  it("offers version 7 first, then version 6", () => {
    expect(CLIENT_LINUX_REPOS.suites.map((s) => s.suite)).toEqual(["7", "6"]);
  });

  it("names no URL of the old marketplace package plan", () => {
    expect(JSON.stringify(CLIENT_LINUX_REPOS)).not.toContain("marketplace.owncloud.com/packages");
  });
});

describe("Linux repo panel", () => {
  it("shows the repositories on the client surface", () => {
    const client = SURFACES.find((s) => s.key === "client");
    expect(client?.linuxRepos).toBe(CLIENT_LINUX_REPOS);
  });

  it("shows them on no other surface", () => {
    expect(SURFACES.filter((s) => s.linuxRepos).map((s) => s.key)).toEqual(["client"]);
  });
});
