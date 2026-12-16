#!/usr/bin/env node
// Raw build-log recorder for Flowbrary.
//
// Wired in .claude/settings.json to two hook events:
//   UserPromptSubmit -> records the prompt
//   Stop             -> records Claude's final reply for the turn, plus tools used, files changed and commits made
//
// Output: devlog/raw/YYYY-MM-DD.jsonl (one JSON object per line, local date).
// A local record of sessions on this computer only. The build log does not use it: that lives in Confluence, where every
// device can add to it (see .claude/skills/devlog/SKILL.md).
//
// Rules: no dependencies, never blocks Claude (always exits 0), redacts obvious secrets before writing.

import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Found from this file's own location, so it stays right if the project folder is renamed.
const projectDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const rawDir = join(projectDir, "devlog", "raw");

const MAX_TEXT = 20_000; // keep a single runaway reply from bloating the log

function readStdin() {
  try {
    return JSON.parse(readFileSync(0, "utf8") || "{}");
  } catch {
    return {};
  }
}

function localDate(d = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const SECRET_PATTERNS = [
  /AKIA[0-9A-Z]{16}/g, // AWS access key id
  /sk-[A-Za-z0-9_-]{20,}/g, // OpenAI/Anthropic style keys
  /gh[pousr]_[A-Za-z0-9]{30,}/g, // GitHub tokens
  /xox[abprs]-[A-Za-z0-9-]{10,}/g, // Slack tokens
  /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g,
  /((?:password|passwd|secret|api[_-]?key|token)\s*[:=]\s*)["']?[^\s"']{6,}/gi,
];

function redact(text) {
  if (typeof text !== "string") return text;
  let out = text;
  for (const re of SECRET_PATTERNS) {
    out = out.replace(re, (m, prefix) => (typeof prefix === "string" ? `${prefix}[REDACTED]` : "[REDACTED]"));
  }
  return out.length > MAX_TEXT ? out.slice(0, MAX_TEXT) + "\n...[truncated]" : out;
}

// Voice messages arrive with app-written notes in front of the words. Keep only the words.
function cleanPrompt(prompt) {
  const text = String(prompt ?? "");
  const body = text.replace(/^(?:\s*<system-reminder>[\s\S]*?<\/system-reminder>)+\s*/, "");
  const notes = text.slice(0, text.length - body.length);
  const words = body.replace(/^Spoken on a voice call, by a caller who may not know of the latest messages above: /, "");
  const voice = notes.includes("came from a voice call") || words !== body;
  return { text: words.trim(), ...(voice && { via: "voice" }) };
}

function git(...args) {
  try {
    return execFileSync("git", ["-C", projectDir, ...args], {
      encoding: "utf8",
      timeout: 3000,
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch {
    return "";
  }
}

// What changed in the repo since the turn started, however it was changed (edit tools, shell commands, scripts).
// An uncommitted deletion is only seen once it is committed.
function gitChangesSince(startedAt) {
  const files = new Set();
  const commits = [];
  const start = Date.parse(startedAt);
  if (Number.isNaN(start)) return { files, commits };

  const status = git("status", "--porcelain", "-z", "--untracked-files=all").split("\0");
  for (let i = 0; i < status.length; i++) {
    if (!status[i]) continue;
    const path = status[i].slice(3);
    if (/[RC]/.test(status[i].slice(0, 2))) i++; // a rename is followed by the old path
    try {
      if (statSync(join(projectDir, path)).mtimeMs >= start) files.add(path);
    } catch {
      // deleted
    }
  }

  // git dates have whole seconds, so round the start down
  const since = new Date(Math.floor(start / 1000) * 1000).toISOString();
  const log = git("-c", "core.quotePath=false", "log", "--no-merges", `--since=${since}`, "--name-only", "--format=%x00%h %s");
  for (const commit of log.split("\0").filter(Boolean)) {
    const [subject, ...paths] = commit.split("\n").filter(Boolean);
    commits.unshift(subject);
    for (const path of paths) files.add(path);
  }
  return { files, commits };
}

// Walk the transcript backwards to the last real user prompt and collect what happened since.
function summarizeTurn(transcriptPath) {
  const result = { text: "", tools: [], files: [], startedAt: null };
  if (!transcriptPath) return result;
  let lines;
  try {
    lines = readFileSync(transcriptPath, "utf8").trim().split("\n");
  } catch {
    return result;
  }
  const texts = [];
  const tools = new Set();
  const files = new Set();
  for (let i = lines.length - 1; i >= 0; i--) {
    let entry;
    try {
      entry = JSON.parse(lines[i]);
    } catch {
      continue;
    }
    const content = entry?.message?.content;
    if (entry.type === "user") {
      const isToolResult = Array.isArray(content) && content.every((c) => c.type === "tool_result");
      if (isToolResult) continue;
      result.startedAt = entry.timestamp ?? null;
      break; // reached the prompt that started this turn
    }
    if (entry.type !== "assistant" || !Array.isArray(content)) continue;
    for (let j = content.length - 1; j >= 0; j--) {
      const block = content[j];
      if (block.type === "text" && block.text?.trim()) texts.unshift(block.text.trim());
      if (block.type === "tool_use") {
        tools.add(block.name);
        const f = block.input?.file_path || block.input?.notebook_path;
        if (f) files.add(f);
      }
    }
  }
  result.text = texts.join("\n\n");
  result.tools = [...tools];
  result.files = [...files];
  return result;
}

try {
  mkdirSync(rawDir, { recursive: true });

  const input = readStdin();
  const base = { ts: new Date().toISOString(), session: input.session_id ?? null };
  let record = null;

  if (input.hook_event_name === "UserPromptSubmit") {
    const { text, via } = cleanPrompt(input.prompt);
    record = { ...base, kind: "prompt", text: redact(text), ...(via && { via }) };
  } else if (input.hook_event_name === "Stop") {
    const turn = summarizeTurn(input.transcript_path);
    const text = input.last_assistant_message || turn.text;
    const changes = gitChangesSince(turn.startedAt);
    const rel = (f) => (f.startsWith(projectDir + "/") ? f.slice(projectDir.length + 1) : f);
    const files = [...new Set([...turn.files.map(rel), ...changes.files])];
    record = { ...base, kind: "response", text: redact(text), tools: turn.tools, files, commits: changes.commits };
  }

  if (record) appendFileSync(join(rawDir, `${localDate()}.jsonl`), JSON.stringify(record) + "\n");
} catch {
  // Logging must never interfere with the session.
}
process.exit(0);
