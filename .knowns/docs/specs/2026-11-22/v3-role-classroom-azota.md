---
id: doc-f701fabcce0643e695a6878a4dd2a32e
title: v3-role-classroom-azota
description: Draft SDD specification for the Qizzone V3 M3–M5 admin, teacher classroom/AZOTA, and student assignment/exam workflows.
createdAt: '2026-11-22T08:03:00.479Z'
updatedAt: '2026-11-22T08:03:00.479Z'
tags:
  - spec
  - draft
  - v3
  - classroom
  - azota
---

## Overview

This specification records the user-visible behavior for the Qizzone V3 M3–M5 role, classroom, AZOTA, assignment, and exam workflows. It covers administrator triage and account management, teacher classroom and quiz assignment management, and student joining, assignment entry, exam access, and results. Delivery pipeline work such as build, commit, and push is outside this feature scope.

## Locked Decisions

These decisions capture the implemented behavior described by `docs/tasks/AGENT_TASK.md` and the M3–M5 Playwright contracts. Review them before approving the spec.

- D1: Administration actions for accounts and bug reports require the administrator role. Teacher and student pages expose only the relevant role workflows, with server-side authorization and RLS remaining authoritative.
- D2: Classroom join codes and links work only while the classroom is active and invites are enabled. Rotating a code invalidates the old code; students do not see peer email addresses.
- D3: Assignment availability and submission rules are governed by `availableFrom`, `dueAt`, `latePolicy`, and `hardCloseAt`, together with quiz `opensAt` and `closesAt`. Assignment context is preserved from the lobby into the exam attempt and result. `allow_late` permits late submission until the hard close; `block_after_due` rejects entry after the due time.
- D4: Quiz visibility and result disclosure follow `publishScope`, `maxAttempts`, `scoreVisibility`, and `answerVisibility`. Cross-role requests cannot bypass these rules.

## System Decision Impact

- Impact: none — this spec documents existing product behavior using the current role model, Supabase RPC/Edge contracts, classroom and assignment schema, and RLS policies. It introduces no new cross-project architecture decision.

## Requirements

### Functional Requirements

- FR-1: Administrators can search and filter teacher/student accounts, open account details, review teacher requests, lock or unlock accounts, and change roles. Role changes remain visible after reload.
- FR-2: Administrators can search and filter bug reports by status, reporter role, and severity; open a report from a deep link; change its status; and save a response of up to 5,000 characters.
- FR-3: Teachers can create, edit, archive, and restore classrooms. Classroom names must contain 1–120 characters. Teachers can rotate invite codes and enable or disable new joins.
- FR-4: Teachers can add registered students and pending invite emails, import valid XLSX/CSV rosters with preview, reject invalid files, and remove members.
- FR-5: Teachers can assign quizzes to selected classrooms with a due time, late policy, and optional hard close. Invalid time windows and assignments without a classroom are rejected.
- FR-6: Teachers can set quiz publish scope, open/close times, maximum attempts, shuffle behavior, score visibility, and answer visibility.
- FR-7: Teachers can see classroom submission progress and earned per-question points, including submitted-on-time, late, in-progress, and not-submitted states.
- FR-8: Students can join classrooms by code or link, join a public quiz by room code, and see classroom assignments with their current status and the appropriate exam or result action.
- FR-9: Students entering an assigned exam retain the assignment context. The app blocks attempts before availability, after a hard close, after a blocked due time, or outside the quiz open window; permitted late attempts are identified in the lobby, exam, and result.
- FR-10: Students see scores and answer details only when allowed by the quiz visibility settings. Attempt limits and class-only publication are enforced across UI, APIs, and RLS.

### Non-Functional Requirements

- NFR-1: Account, classroom, assignment, exam, and result data must remain isolated by role and ownership. Student views must not expose peer email addresses.
- NFR-2: Forms and actions use accessible labels and roles, responsive layouts, and touch targets suitable for classroom use.

## Acceptance Criteria

- [ ] AC-1: The admin account list supports teacher/student tabs and search; role changes persist after reload, and lock/unlock and teacher review actions update the visible state.
- [ ] AC-2: Bug report status and response changes persist after reload and are visible to the reporter; responses longer than 5,000 characters are capped at 5,000.
- [ ] AC-3: Classroom creation rejects blank and over-120-character names; valid create/edit/archive/restore operations persist.
- [ ] AC-4: Rotating a classroom invite invalidates the old code. Disabled or archived invitations reject new joins, and re-enabled active invitations allow joins.
- [ ] AC-5: Roster management accepts valid email, XLSX, and CSV input with preview; invalid inputs are rejected; removing a member revokes classroom-detail access.
- [ ] AC-6: Quiz assignment requires at least one classroom and rejects an inverted due/hard-close window; valid due dates and late policies appear on student assignments.
- [ ] AC-7: Quiz publish settings persist and the results page reports tracking states and the points actually earned for each question.
- [ ] AC-8: A student can join a classroom by link or code and a public quiz by room code; student assignment views do not reveal peer email addresses.
- [ ] AC-9: Assignment ID survives lobby-to-exam navigation; late-enabled submissions show the late state, while blocked due times, hard closes, and invalid quiz windows prevent entry/submission.
- [ ] AC-10: Maximum attempts, score/answer visibility, class-only publication, and cross-role result isolation are enforced.

## Scenarios

### Scenario 1: Admin changes an account role

**Given** an administrator is viewing a student account  
**When** the administrator changes the role to teacher and confirms  
**Then** the account appears under teachers after reload and the change is recorded by the server.

### Scenario 2: Admin responds to a bug report

**Given** a student has submitted a bug report  
**When** an administrator resolves it with a response  
**Then** the report shows the resolved status and response to both administrator and reporter, with the stored response limited to 5,000 characters.

### Scenario 3: Teacher rotates and disables a classroom invite

**Given** a teacher owns an active classroom  
**When** the teacher rotates its invite code and disables invites  
**Then** the old code and the disabled new code reject student joins; re-enabling invites allows a student to join with the new code.

### Scenario 4: Teacher imports a roster

**Given** a teacher is viewing the classroom roster  
**When** the teacher previews and confirms a valid XLSX or CSV file  
**Then** valid registered students and pending invite emails are added; malformed and unsupported files are rejected.

### Scenario 5: Student submits an allow-late assignment

**Given** an assignment is past due with `allow_late` and remains before its hard close  
**When** the student starts and submits the assigned exam  
**Then** the assignment ID is retained and the lobby, exam, and result identify the attempt as late.

### Scenario 6: Student is blocked by an assignment or quiz window

**Given** an assignment or quiz is not yet available, is past a blocking due time, or has reached its hard close  
**When** the student opens the lobby or attempts to submit  
**Then** the app prevents the disallowed action and shows the relevant state.

### Scenario 7: Result disclosure follows quiz settings

**Given** a quiz uses `never` or `after_close` score/answer visibility  
**When** a student views the result before the disclosure condition is met  
**Then** hidden scores and answers are not exposed through the UI or cross-role API access.

## Technical Notes

- Source requirements: `docs/tasks/AGENT_TASK.md`.
- E2E contracts: `tests/e2e/m3-admin-workflows.spec.ts`, `tests/e2e/m4-teacher-classroom-azota.spec.ts`, and `tests/e2e/m5-student-classroom-exam.spec.ts`.
- Existing implementation verification at draft time: root typecheck passed; the M3–M5 Playwright suite passed 13/13.

## Task Links

Pending review and approval. After approval, link the completed M3, M4, and M5 Known tasks to this spec. The M6–M7 delivery task is outside this spec's product scope.

## Open Questions

- None identified from the task requirements and current E2E contracts. Please request edits if the as-built behavior should differ from the intended product contract.
