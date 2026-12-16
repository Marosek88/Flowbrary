---
name: devlog
description: Work out what was done on the project in a day from GitHub, Jira and Confluence, and write it up as a published daily build-log entry. Use when the user says "devlog", "daily log", "what happened today", "write up today", or at the end of a work day. Also use when the user asks to note something for the log. Optional argument - a date (YYYY-MM-DD) or "yesterday"; defaults to today.
---

# /devlog - turn a day's actions into a daily entry

The log is built from **actions**, not conversations: what changed in GitHub, Jira and Confluence. Those three record
every change with a time, whichever device or app it was made from (Claude app, VS Code, phone), so nothing has to be
captured while working. Do not use `devlog/raw/`: it only covers sessions on one computer.

What the actions cannot show (a decision made by talking, why something was dropped) goes in a note on the day's
Confluence page.

| Source | Where |
|---|---|
| GitHub | `Marosek88/Flowbrary` |
| Jira | project `FLO`, site `sweettownstudios.atlassian.net` (keys before 2026-12-16 were `MSB-<n>`, same numbers) |
| Confluence | space `FLO`. Day pages are children of **Build Log** (page id `5734401`), titled `YYYY-MM-DD` |

## Adding a note during the day

When the user asks to note something for the log, add one line with the time under a **Notes** heading on that day's
Confluence page. Create the page if it does not exist. Read the page first and keep everything already on it. The
request is the approval for that one note.

## Writing up a day

1. Resolve the date: the argument, "yesterday", or today, in the user's local time. Convert to UTC where a source
   needs it.
2. Collect that day's actions. If a source cannot be reached, carry on with the others and say which one is missing.
   Never present a partial list as complete.
   - **GitHub:** run `git fetch origin`, then
     `git log --remotes=origin --no-merges --since="<date> 00:00" --until="<date> 23:59:59" --format="%h %cI %s"`.
     Include branches that are not merged yet. Also list pull requests opened, updated or merged that day
     (`gh pr list --state all --search "updated:>=<date>"`, or the GitHub tools if `gh` is not available), and ADRs
     added or changed in `docs/decisions/`. Mention local commits that are not pushed: other devices cannot see them.
   - **Jira:** search `project = FLO AND updated >= "<date>"`. This also finds issues changed after that day, so check
     when each change was made: the created date, the issue's change history (`listJiraIssueChangelogs`) and its
     comments.
   - **Confluence:** search `space = "FLO" AND lastmodified >= "<date>"`, then read each page's version history
     (`listConfluenceContentVersions`) for the edits made that day and their messages. Read the day page's notes.
   - Leave out the log's own changes (the day page, `devlog/daily/`).
3. Show the user one short list in time order: time, where, what changed, link. Group changes that belong together.
   Ask what to leave out and whether anything is missing. The list is the facts; the user decides what the day was
   about.
4. Write `devlog/daily/<date>.md`. If it already exists, merge into it. Correct anything the actions show is out of
   date, but do not drop anything else. Use exactly this frontmatter (the portfolio's content schema validates it):

   ```markdown
   ---
   date: 2026-01-31
   title: Short headline of the day's main outcome
   summary: One or two sentences a recruiter could read in ten seconds.
   tags: [expo, aws, bedrock]
   jira: [FLO-3, FLO-4]
   commits: [abc1234, def5678]
   ---
   ```

   `hoursActive` (a number) is optional. Set it only if the user gives it: the time between actions is not time worked.

   Body sections, in this order, skipping any that would be empty:
   - **What got built** - outcomes, not activity. Link commits and Jira keys.
   - **Decisions & trade-offs** - what was chosen, what was rejected, why. Link the ADR if one exists.
   - **Problems hit** - bugs, dead ends, surprises, and how each was resolved (or that it is still open).
   - **Working with Claude** - only from the day's notes or what the user says. Do not guess it from the actions.
   - **Next** - the concrete next step.
5. Writing rules:
   - Written for the public portfolio audience (recruiters, engineers). Plain, specific, no hype.
   - Only state what an action, a note or the user supports. If the reason for a change is not recorded, ask or leave
     it out.
   - Never include secrets, tokens, account ids, emails or personal details.
   - No em dashes - use " - ".
6. Show the user the entry and ask whether to also put it on the day's Confluence page, above the notes. Only publish
   after they say yes.
7. Do not commit on your own; tell the user the file is ready to commit.
