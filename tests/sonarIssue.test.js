import { describe, expect, it } from "vitest";
import { createGitHubIssueFromSonar, mapSeverityToPriority } from "../src/sonarIssue.js";

describe("SonarCloud issue mapping", () => {
  it.each([
    ["BLOCKER", "P1"],
    ["CRITICAL", "P1"],
    ["MAJOR", "P2"],
    ["MINOR", "P3"],
    ["INFO", "P3"],
    ["UNKNOWN", "P3"],
  ])("maps %s severity to %s", (severity, priority) => {
    expect(mapSeverityToPriority(severity)).toBe(priority);
  });

  it("creates a GitHub issue payload for security findings", () => {
    const issue = createGitHubIssueFromSonar({
      message: "Hard-coded credential should be removed.",
      severity: "CRITICAL",
      type: "VULNERABILITY",
      component: "src/auth.js",
      rule: "javascript:S2068",
      assignee: "hque12206-sys",
    });

    expect(issue.title).toBe("Fix CRITICAL SonarCloud issue in src/auth.js");
    expect(issue.labels).toEqual(["code-quality", "p1", "security"]);
    expect(issue.assignee).toBe("hque12206-sys");
    expect(issue.body).toContain("Quality Gate passes");
  });

  it("labels bug findings for triage", () => {
    const issue = createGitHubIssueFromSonar({
      message: "Possible null dereference.",
      severity: "MAJOR",
      type: "BUG",
    });

    expect(issue.labels).toEqual(["code-quality", "p2", "bug"]);
    expect(issue.title).toBe("Fix MAJOR SonarCloud issue in source code");
  });

  it("uses refactor label for code smells", () => {
    const issue = createGitHubIssueFromSonar({
      message: "Function is too complex.",
    });

    expect(issue.labels).toEqual(["code-quality", "p3", "refactor"]);
    expect(issue.assignee).toBeNull();
  });

  it("requires a SonarCloud message", () => {
    expect(() => createGitHubIssueFromSonar({ severity: "MINOR" })).toThrow(
      "SonarCloud issue message is required",
    );
  });
});
