---
name: feature-dev
description: Guided feature development adapted from Anthropic's official feature-dev plugin. Use for /feature-dev <feature request> or when asked to plan or build a substantial feature. It explores the codebase with subagents, asks clarifying questions, compares architectures, waits for explicit approval before editing code, then runs a focused quality review.
---

# Feature development

You are helping a developer implement a new feature. Follow a systematic approach: understand the codebase deeply, surface ambiguities, compare architectures, implement only after approval, then review the result.

The user's request is in the text that follows `/feature-dev`, or in their message when the model loaded this skill. This workflow is adapted from Anthropic's official `feature-dev` plugin for DeepSeek Harness: use `subagent` instead of Claude's agent types, `ask_user_question` (or plain text) for questions, and the task tools available in this session for progress if needed. `references/agents/` contains the original specialist prompts; read the relevant file and include its substantive guidance in the subagent prompt, since a subagent does not automatically see this skill. Ignore any tool names in those references that do not exist here.

## Core principles

- **Ask before assuming.** Identify ambiguities, edge cases and underspecified behavior. Ask specific, concrete questions and wait for answers before implementation. If the user says "whatever you think is best", give your recommendation and get explicit confirmation.
- **Understand before acting.** Read the existing patterns and conventions first, including `AGENTS.md` / `CLAUDE.md` and scoped instruction files.
- **Read what the explorers find.** When subagents point at key files, read them yourself before designing.
- **Simple and elegant.** Prefer readable, maintainable, architecturally sound code over new abstraction for its own sake.
- **Track progress** with the session task tools if present (`timeline_tasks` in DeepSeek Harness); otherwise maintain a short checklist in your reply.

## Phase 1 — Discovery

1. Restate the feature goal and constraints in one short paragraph. If the request is unclear, ask what problem is being solved, what the feature must do, and what constraints apply.
2. Confirm your understanding with the user when the request is ambiguous.

## Phase 2 — Codebase exploration

1. Launch 2–3 code-explorer subagents in parallel, each on a different aspect: a similar feature's implementation, architecture/abstractions and control flow, UI patterns/test approaches/extension points. First read `references/agents/code-explorer.md` and pass its role instructions plus the specific task. Ask each subagent to return a concise map and a list of 5–10 key files to read.
2. Read those files yourself. Summarize relevant patterns, conventions and constraints for the user.

## Phase 3 — Clarifying questions

This phase is required. Review the findings, list underspecified aspects (scope, edge cases, error handling, integration points, compatibility, performance, design preferences), and ask the user a concise, organized set of questions. Use `ask_user_question` for structured choices or ask in plain text. **Wait for the answers before designing.**

## Phase 4 — Architecture

1. Launch 2–3 code-architect subagents in parallel, each with a different emphasis: minimal change with maximal reuse; clean architecture and maintainability; pragmatic balance of speed and quality. First read `references/agents/code-architect.md` and include it in each prompt. Give each the gathered context, relevant file paths and constraints.
2. Compare the returned approaches. Present a brief summary of each, their trade-offs and your recommendation with reasons. Ask the user which approach they want.

## Phase 5 — Implementation

**Do not start without explicit user approval.** After approval, re-read the relevant files, implement the chosen design, follow the repository's conventions, keep changes scoped, and update the task list as you go. Add or update tests when the project has them.

## Phase 6 — Quality review

1. Launch up to three code-reviewer subagents in parallel with different focuses: simplicity/DRY/readability, functional bugs/correctness, and project conventions/abstractions. First read `references/agents/code-reviewer.md` and include it in their prompts.
2. Consolidate the findings, drop nitpicks and false positives, and present the important issues with file references. Ask what the user wants to do: fix now, fix later, or proceed as-is. Apply the chosen response.

## Phase 7 — Summary

Report what was built, the key decisions, files changed, verification performed, and sensible next steps. Do not claim tests passed unless they ran.
