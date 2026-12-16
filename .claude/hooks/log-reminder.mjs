#!/usr/bin/env node
// Reminds Claude to log project actions to the Confluence build log (rules: CLAUDE.md, "Log every action").
//
// Wired in .claude/settings.json to two hook events:
//   PostToolUse -> right after a loggable action, tells Claude to log it
//   Stop        -> if the turn has a loggable action with no log entry after it, sends Claude back once to add it
//
// It only reminds: Claude writes the entry, because it knows what changed and why. No dependencies, always exits 0.

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const CHANGES = /^(add|archive|convert|copy|create|delete|edit|link|manage|move|publish|remove|restore|set|transition|update)/i;
const LOG_PAGE_TITLE = /^\d{4}-\d{2}-\d{2}( - summary)?$/;
const LOG_ENTRY = /\d{2}:\d{2}\**\s+\**(Jira|Confluence|GitHub|Note)\b/;
const BUILD_LOG_ID = "5734401";

// Newer Atlassian connectors run most operations through one generic tool, with the real name in the input.
function unwrap(tool, input) {
  const name = tool.split("__").pop();
  return /^execute(Write|Destructive)?$/.test(name) ? [input.name ?? "", input.inputs ?? {}] : [name, input];
}

function onMain() {
  try {
    return execFileSync("git", ["branch", "--show-current"], { encoding: "utf8", timeout: 2000 }).trim() === "main";
  } catch {
    return false;
  }
}

// Drop script bodies (heredocs) and quoted text, which can mention commands without running them.
function withoutText(command) {
  return command
    .replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?\n\s*\2(?=\n|$)/g, "$3")
    .replace(/'[^']*'|"(?:[^"\\]|\\.)*"/g, (quoted) => (/\s/.test(quoted) ? "TEXT" : quoted.slice(1, -1)));
}

/** Returns "log" for a log entry, a short description for an action that must be logged, otherwise null. */
function classify(tool, input) {
  if (tool === "Bash") {
    for (const command of withoutText(String(input.command ?? "")).split(/&&|\|\||[;|\n]/)) {
      const c = command.trim();
      if (/^gh\s+pr\s+merge\b/.test(c)) return "GitHub: merged a pull request";
      if (/^gh\s+api\b.*\/(merge|merges)\b/.test(c)) return "GitHub: merged into main";
      if (/^git\s+(-C\s+\S+\s+)?push\b/.test(c) && !/--dry-run|--delete|\s-d\s/.test(c)) {
        const named = c.replace(/^git\s+(-C\s+\S+\s+)?push\b/, "").split(/\s+/).filter((a) => a && !a.startsWith("-"));
        if (named.slice(1).some((ref) => /(^|:)(refs\/heads\/)?main$/.test(ref))) return "GitHub: pushed to main";
        if (named.length < 2 && onMain()) return "GitHub: pushed to main";
      }
    }
    return null;
  }
  if (!tool.startsWith("mcp__")) return null;

  const [op, args] = unwrap(tool, input);
  if (op === "merge_pull_request") return "GitHub: merged a pull request";
  if (/^(push_files|create_or_update_file|delete_file)$/.test(op)) {
    return !args.branch || args.branch === "main" ? "GitHub: committed to main" : null;
  }
  if (!CHANGES.test(op) || args.dryRun) return null;

  if (/Confluence/.test(op)) {
    if (/Comment/.test(op)) return LOG_ENTRY.test(JSON.stringify(args.body ?? args)) ? "log" : null;
    if (/Reaction|Suggestion/.test(op)) return null;
    const isLog = String(args.contentId ?? args.pageId ?? "") === BUILD_LOG_ID || LOG_PAGE_TITLE.test(args.title ?? "");
    return isLog ? null : `Confluence: ${op}${args.title ? ` "${args.title}"` : ""}`;
  }
  if (/Jira|^createIssueLink$/.test(op)) {
    const key = String(args.issueIdOrKey ?? "").match(/([A-Z][A-Z0-9]+)-\d+/);
    const project = key?.[1] ?? args.projectKey ?? "FLO";
    return project === "FLO" || project === "MSB" ? `Jira: ${op}${key ? ` ${key[0]}` : ""}` : null;
  }
  return null;
}

// Actions since the last real prompt that have no log entry after them.
function unloggedThisTurn(transcriptPath) {
  const lines = readFileSync(transcriptPath, "utf8").trim().split("\n");
  const turn = [];
  const failed = new Set();
  for (let i = lines.length - 1; i >= 0; i--) {
    let entry;
    try {
      entry = JSON.parse(lines[i]);
    } catch {
      continue;
    }
    const content = entry.message?.content;
    if (entry.type === "user" && !entry.isSidechain) {
      const results = Array.isArray(content) ? content.filter((b) => b.type === "tool_result") : [];
      if (!results.length) break;
      for (const r of results) if (r.is_error) failed.add(r.tool_use_id);
    } else if (entry.type === "assistant" && Array.isArray(content)) {
      for (let j = content.length - 1; j >= 0; j--) if (content[j].type === "tool_use") turn.unshift(content[j]);
    }
  }
  let pending = [];
  for (const use of turn) {
    if (failed.has(use.id)) continue;
    const kind = classify(use.name, use.input ?? {});
    if (kind === "log") pending = [];
    else if (kind) pending.push(kind);
  }
  return pending;
}

function howTo() {
  const now = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw", dateStyle: "short", timeStyle: "short" });
  const [date, time] = now.format(new Date()).split(" ");
  return (
    `Add a footer comment to the Confluence page "${date}" under Build Log (page id ${BUILD_LOG_ID}), creating that page ` +
    `if it does not exist. Format: "**${time} Jira|Confluence|GitHub** - what changed, with a link, and why". ` +
    `Steps and tool names: .claude/skills/devlog/SKILL.md. Skip it if the action failed or is not part of this project.`
  );
}

try {
  const input = JSON.parse(readFileSync(0, "utf8"));
  if (input.hook_event_name === "PostToolUse") {
    const action = classify(input.tool_name ?? "", input.tool_input ?? {});
    if (action && action !== "log") {
      const additionalContext = `Build log: this action must be logged (${action}). ${howTo()}`;
      console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext } }));
    }
  } else if (input.hook_event_name === "Stop" && !input.stop_hook_active) {
    const pending = unloggedThisTurn(input.transcript_path);
    if (pending.length) {
      const reason = `Build log: not logged yet this turn: ${pending.join("; ")}. ${howTo()}`;
      console.log(JSON.stringify({ decision: "block", reason }));
    }
  }
} catch {
  // A reminder must never interfere with the session.
}
process.exit(0);
