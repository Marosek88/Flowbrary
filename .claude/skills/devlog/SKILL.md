---
name: devlog
description: The project's build log in Confluence. Use to summarize earlier days that have a log but no summary ("devlog", "summarize the logs", "summarize every day that wasn't summarized"), to add a note to today's log ("note this for the log"), or to look up how to log a Jira, Confluence or GitHub action.
---

# /devlog - the build log

Every action on the project is logged to Confluence as it happens, from any device. Summaries are written later.

| What | Where |
|---|---|
| Site | `sweettownstudios.atlassian.net`, space `FLO` (space id `5570562`) |
| Parent page | **Build Log**, page id `5734401`. It carries the same rules, for Claude apps without this repo: keep the two in step. |
| Raw log | child page `YYYY-MM-DD`, one footer comment per action |
| Summary | child page `YYYY-MM-DD - summary`. If it is missing, the day has not been summarized. |

Dates and times are always **Europe/Warsaw**. Cloud sessions run on UTC, so use `TZ=Europe/Warsaw date '+%Y-%m-%d %H:%M'`.
`devlog/raw/` is a local record of sessions on one computer and is not part of this log.

## Log an action

Log these right after they succeed, without asking:

- **Jira:** any change to a `FLO` ticket - created, edited, commented on, moved
- **Confluence:** any page created or edited in the space, except Build Log and the pages under it
- **GitHub:** any merge or push to `main`
- **Note:** anything the user asks to note

1. Find today's page: list the children of Build Log (`getConfluenceContentDescendants`, depth 1, limit 250). Do this
   once per conversation, then reuse the page id until the date changes.
2. If there is none, create a page titled with today's date under Build Log, with the body "Raw log for this day. Each
   action is a comment below, oldest first. The rules are on the Build Log page." If that fails because the title
   exists, another device just made it: list the children again.
3. Add a footer comment (`createConfluenceComment`, markdown). Never edit the page body: comments need no reading first
   and devices cannot overwrite each other. Actions finished together can share one comment, one line each, to save
   calls.

   `**20:29 GitHub** - Merged [PR 1](https://github.com/...) into main (FLO-3): what changed, and why if not obvious.`

If logging fails, say so and give the user the line that is missing. Never log secrets or personal details.

## Summarize earlier days

Only when the user asks. The request is the approval for creating the summary pages.

1. List the children of Build Log. The days to do have a `YYYY-MM-DD` page and no `YYYY-MM-DD - summary` page.
   **Skip today, even if asked:** work may still be added to it. Say that it can be summarized from tomorrow.
2. For each day, oldest first, read every comment on its page (`listConfluenceComments`, follow `nextCursor`).
3. Check for actions that were not logged, such as changes made by hand: `git log origin/main --first-parent` for those
   days, one Jira search (`project = FLO AND updated >= "<first day>"`) and one Confluence search
   (`space = "FLO" AND lastmodified >= "<first day>"`). Use any that are clearly from that day, and tell the user which.
4. Create `YYYY-MM-DD - summary` under Build Log. Sections, skipping any that would be empty:
   - **What got built** - outcomes, not a list of actions. Link tickets and pull requests.
   - **Decisions & trade-offs** - what was chosen, what was rejected, why. Link the ADR if one exists.
   - **Problems hit** - and how each was resolved, or that it is still open.
   - **Working with Claude** - only if the log has a note about it.
   - **Next** - the concrete next step.
5. The portfolio site publishes `devlog/daily/*.md`. For each summary page with no daily file, or whose file was written
   before the day was over, write `devlog/daily/YYYY-MM-DD.md` with the same content under this frontmatter (the site's
   schema validates it). This also covers summaries made on the phone.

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

   `hoursActive` (a number) is optional. Set it only if the user gives it.
6. Tell the user which days were summarized, with links, and that the daily files are ready to commit. Do not commit
   them on your own.

Writing rules: for recruiters and engineers, so plain, specific, no hype. Only state what the log supports; if a reason
is missing, leave it out. No secrets, account ids, emails or personal details. No em dashes - use " - ".
