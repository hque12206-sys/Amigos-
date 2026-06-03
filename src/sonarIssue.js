const SEVERITY_TO_PRIORITY = Object.freeze({
  BLOCKER: "P1",
  CRITICAL: "P1",
  MAJOR: "P2",
  MINOR: "P3",
  INFO: "P3",
});

function normalizeUpper(value, fallback) {
  return String(value ?? fallback)
    .trim()
    .toUpperCase();
}

export function mapSeverityToPriority(severity = "MINOR") {
  const normalizedSeverity = normalizeUpper(severity, "MINOR");
  return SEVERITY_TO_PRIORITY[normalizedSeverity] ?? "P3";
}

export function createGitHubIssueFromSonar(issue) {
  if (!issue?.message) {
    throw new Error("SonarCloud issue message is required.");
  }

  const severity = normalizeUpper(issue.severity, "MINOR");
  const type = normalizeUpper(issue.type, "CODE_SMELL");
  const priority = mapSeverityToPriority(severity);
  const component = issue.component ?? "source code";
  const labels = ["code-quality", priority.toLowerCase()];

  if (type === "VULNERABILITY") {
    labels.push("security");
  } else if (type === "BUG") {
    labels.push("bug");
  } else {
    labels.push("refactor");
  }

  return {
    title: `Fix ${severity} SonarCloud issue in ${component}`,
    body: [
      "Problem:",
      `- ${issue.message}`,
      "",
      `Rule: ${issue.rule ?? "unknown"}`,
      `Expected: Quality Gate passes after the issue is fixed.`,
      "",
      "Acceptance criteria:",
      "- SonarCloud issue resolved",
      "- Unit tests pass",
      "- Quality Gate passes",
      "",
      "Related PR: fixes #ID",
    ].join("\n"),
    labels,
    assignee: issue.assignee ?? null,
  };
}
