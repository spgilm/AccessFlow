# AccessFlow Staff Side Guide

## Current Staff Mode workflow

Member independence comes first. Use the member Settings/mode controls to enter Staff Mode where available in the fictional demo. Configure a profile's permitted routes, visual/text preferences, larger text, spacing, touch size, reduced choices, optional spoken steps and play-world visibility. Choose the correct profile and date before documenting. Confirm Awake/Asleep explicitly for bed checks; preserve recorded versus occurrence timestamps, source distinctions and historical review/corrections. Use conditional forms and care-plan revision controls within their existing validation. Review backups before replacing data; cancellation must return focus to the native file input. Reports remain fictional. Do not enter real records or treat member play, self-report, checklist marks or staff-reviewed reports as proof of independent performance. Read [current system](../development/CURRENT_SYSTEM.md).

---


This guide explains how the staff side of AccessFlow is intended to work.

Staff Mode is for setup, schedule preparation, student profile settings, visual supports, documentation, reports, cloud sync, and prototype safety checks.

> **Prototype safety note:** AccessFlow is not HIPAA certified and not FERPA certified. Use fake/demo data only.

## Staff Mode purpose

Staff Mode should help staff answer these questions:

```txt
Who is the student/client?
What should they see?
What choices can they add?
What communication supports do they need?
What happened today?
What patterns are emerging?
Is the prototype being used safely?
```

## Staff tabs

Staff Mode uses these tabs:

```txt
Dashboard | Setup | Students | Choices
Schedule  | Notes | Reports  | Settings
```

Each tab is organized into expandable sections. Open the section you need and leave the others collapsed.

## Dashboard

Use **Dashboard** as the starting point.

Dashboard groups:

### Daily overview

Use this for the current student, current schedule status, support events, sync status, and quick actions.

### Readiness and clutter review

Use this to check whether the prototype is still safe and readable.

This includes:

- Release/readiness review.
- Student interface clutter review.
- Prototype status reminders.

### Feature guide

Use this when you are not sure where a tool lives.

## Setup

Use **Setup** when first preparing AccessFlow for a student/client.

### Guided setup wizard

Use this for the fastest start:

1. Pick or create a student profile.
2. Add schedule choices.
3. Add choices to today’s schedule.
4. Open Student Mode and test.

## Students

Use **Students** to configure the student/client and control what Student Mode looks like.

This is one of the most important staff tabs.

### Profile, presets, and Student Mode layout

Use this first.

This section includes:

- Feature presets.
- Student Mode presets.
- Profile Manager.
- Student independence settings.
- Student display/access settings.
- Play tab helper.

Important controls:

```txt
Student navigation preset
Student can build schedule
Student can reorder schedule
Student can remove activities
Student can add custom activity
Enable Play tab
```

Recommended default:

```txt
Core: Schedule, Add, Talk, Help, Calm, Play
```

Use **Simple** only when the student needs fewer choices.
Use **Full** only when the student can handle more navigation.

### About Me, access needs, and templates

Use this for:

- About Me/self-advocacy profile.
- Alternative access guidance.
- Schedule templates.
- Transition settings.

### Motivation, regulation, and recommendations

Use this for:

- Reinforcement settings.
- Regulation plan.
- Staff recommendations.

### Communication, AAC, self-advocacy, and life skills

Use this for deeper communication settings:

- Visual coverage review.
- Communication supports.
- Self-advocacy supports.
- AAC expansion.
- Community and vocational/life-skills tools.

## Choices

Use **Choices** to create what the student can pick from.

This tab separates schedule choices from communication buttons.

### Student schedule choices

Use this to create approved activities the student can add to their schedule.

Student-facing path:

```txt
Student Mode -> Schedule -> Add to schedule
Student Mode -> Add
```

Staff path:

```txt
Staff Mode -> Choices -> Student schedule choices
```

Recommended setup:

1. Add an activity name.
2. Pick or edit the visual.
3. Add small steps.
4. Add category/timer/staff note if useful.
5. Test from Student Mode.

### Talk board and First / Then

Use this for:

- Talk/choice board buttons.
- First / Then board setup.

Talk buttons are for communication. Schedule choices are for building the schedule.

### Visual library and icons

Use this for:

- Saved visuals.
- Uploaded images.
- Emoji visuals.
- Font Awesome icons.

## Schedule

Use **Schedule** to build or edit the selected student’s current schedule.

### Date, print, and routine shortcuts

Use this to:

- Pick the schedule date.
- Print the visual schedule.
- Apply routine templates.
- Copy schedules to tomorrow or the week.

### Review and add activities

Use this to:

- Review student-created/custom activities.
- Add one-time staff-created activities.

### Edit schedule and steps

Use this to:

- Select activities.
- Reorder activities.
- Delete activities.
- Edit activity labels/visuals.
- Add, edit, delete, or reorder steps.
- Save an activity to the student’s choice bank.

## Notes

Use **Notes** for daily documentation and observations.

### Daily note

Use this to write, copy, and download daily documentation.

### Goals and accessibility review

Use this to:

- Add/update goals.
- Review accessibility supports.

### Session notes, observations, and event log

Use this to:

- Add session notes.
- Add staff observations.
- Review support events from Student Mode.

## Reports

Use **Reports** for summaries and patterns.

### Progress and handoff reports

Use this for:

- Weekly progress.
- Handoff reports.
- Caregiver handoff.
- About Me export.

### Communication and support patterns

Use this for:

- Communication history.
- Activity support patterns.
- Activity readiness review.
- Try-again-later queue.
- Goal support recommendations.

## Settings

Use **Settings** for account, cloud, data, security, exports, and prototype safety.

### Prototype safety and data health

Use this to review:

- Prototype warning.
- Data health.
- Backend architecture notes.
- Normalization/back-end readiness.
- Compliance readiness.

### Account and cloud sync

Use this for:

- Staff email/password sign-in.
- Staff sign-out.
- Cloud snapshot save/load.
- Sync status.

### Security, permissions, and exports

Use this for:

- Staff security/PIN settings.
- Role permissions.
- CSV exports.
- Backup export/import.

### Danger zone

Use this carefully.

Danger-zone actions include:

```txt
Reset demo data
Clear selected profile schedule
```

## How to enable Play

Go to:

```txt
Staff Mode -> Students -> Student display and access settings -> Enable Play tab
```

This applies the Core student layout:

```txt
Schedule | Add | Talk | Help | Calm | Play
```

## How to create choices the student can add

Go to:

```txt
Staff Mode -> Choices -> Student schedule choices
```

Then:

1. Create a schedule choice.
2. Add steps if needed.
3. Open Student Mode.
4. Go to Schedule or Add.
5. Confirm the student can add the choice.

## How to reduce Student Mode clutter

Go to:

```txt
Staff Mode -> Students -> Profile, presets, and Student Mode layout
```

Recommended options:

### Core

```txt
Schedule | Add | Talk | Help | Calm | Play
```

Best default.

### Simple

```txt
Schedule | Help | Calm
```

Best for very low-clutter access.

### Communication

```txt
Talk | Help | Calm | Schedule
```

Best when communication is the main priority.

### Builder

```txt
Schedule | Add | Make | Help
```

Best for student-led planning.

### Full

```txt
Me | Schedule | Add | Make | Talk | Help | Calm | Play
```

Best only for students who can handle all tools.

## Recommended staff workflow

For a typical setup:

1. Open **Staff Mode**.
2. Go to **Students**.
3. Pick the student profile.
4. Choose the **Core** Student Mode preset.
5. Confirm **Student can build schedule** is enabled if appropriate.
6. Go to **Choices**.
7. Create schedule choices.
8. Go to **Schedule**.
9. Build today’s schedule.
10. Open **Student Mode** and test.
11. Return to **Notes** after the session.
12. Use **Reports** to review patterns over time.
13. Use **Settings** for backup/cloud/security.

## Design principle

Staff Mode can contain many tools, but it should not force staff to look at every tool at once.

The v56 staff structure uses expandable groups so each tab has a readable path:

```txt
Open the tab -> open the group -> use the tool -> close what is not needed
```

## Shared student list across staff accounts

AccessFlow treats students as a shared workspace list in the prototype cloud workflow.

Use this workflow:

```txt
1. Staff A signs in.
2. Staff A creates or edits student profiles.
3. Staff A opens Settings → Shared staff workspace.
4. Staff A selects Save shared student list.
5. Staff B signs in on another browser/device/account.
6. Staff B opens Settings → Shared staff workspace.
7. Staff B selects Load shared student list.
8. Staff B can now switch between the same student profiles.
```

Important: this still uses prototype snapshots. It is not approved for real student/client private data.

## v57.1 structured measurements, timers and counters
Open Staff Mode > Notes > Structured measurements, timers and counters. Select the profile first. Choose fluid intake or output, switch US fl oz/mL, enter a quantity or use a quick button. The total covers all recorded entries for that type, not a shift or a clinical target. Start a labeled event timer, navigate away and return to stop it; multiple timers may run independently. Add a labeled counter, use +1 and -1 to record or correct the count. Records are included in profile backups and normalized export. Use fictional data only; timers are not emergency alerts. No cross-device live sync, occurrence audit trail or clinical interpretation.

## Conditional documentation (v57.2)
In Staff Mode > Notes > Conditional documentation forms, select a fictional template. Answer the visible questions. Changing a parent choice clears hidden descendants. Quantity unit changes convert existing values; behavior duration can copy seconds from a stopped profile timer. Submit to save the current template version and applicable answers to the selected profile. Expand recent submissions to review. Form draft inputs are not persisted yet; they reset on profile/template change or unmount. Form quantity values do not automatically add to the separate intake log. No medical guidance or real data.

## v57.3 form designer and draft recovery
In Staff Mode > Notes > Conditional documentation forms, expand Design a custom conditional form. Add root questions, choice answers and follow-ups, configure required fields and quantity dimensions, and publish. Copy built-ins or revise custom templates. Published versions remain available for older drafts. Observation answers persist with the profile across navigation and backups. Reset clears the selected draft; submit clears it and saves a versioned submission. Unpublished designer edits are not yet persisted. Forms are profile-local and fictional only.

## v57.4 residential tracking
Staff Mode > Notes > Structured measurements, timers and counters: select day/shift or all records. Overnight uses the selected start date (11 PM to 7 AM next day); device time zone applies. New entries use current time, not the selected report date. Add named containers and select full, three-quarter, half or quarter volume. Quantity corrections require a reason and retain the original. Counter subtraction requires a reason; history shows timestamped adjustments and any pre-migration count separately. Built-in meal-form fluid answers appear in intake reports once at submission time; do not record the same intake manually. Custom forms are not mapped to the dashboard yet. No real data or clinical alerts.

The report date selector validates calendar dates. Repeated or delayed form submission actions cannot consume a newer saved draft.

## v57.5 residential and member reporting
Staff Mode > Notes > Residential care and member reports: enable self-reporting per fictional profile. Member Mode > About me (where that tab is available) offers optional sleep, food, drink and bowel reports with self/assisted source labels and optional event time. Staff entry includes bed checks and source selection. Staff dashboard groups direct observations, member-reported information and other/unspecified records, filtered by date/shift/category. Reports are visible to staff, not private accounts. Legacy form observations remain unspecified. Existing structured intake totals do not yet include new care-log fluid records. Do not record an event twice. Bed checks are recorded, not scheduled. Fictional data only.

My daily care reports appears above member navigation whenever enabled. Residential dashboard shows separate intake subtotals, including legacy quantities as unspecified source. Older measurement panel remains separate. Avoid recording an event twice; no verified clinical total or automatic reconciliation.

## v57.6 designer drafts
Save designer draft explicitly to restore incomplete template edits after navigation/reload; publish only valid labels and clear the saved draft. Discard saved designer draft clears it without deleting published versions. Unsaved editor changes are not automatically persisted.

## Configurable shifts and fictional bed-check planning
In Residential care and member reports, expand Configure shifts and bed-check plan. Rename three shifts, enter start/end times, optionally select a bed-check shift and interval (0 disables), and save. Both care and measurement reports use the same profile schedule. Overnight reports use shift start date. Slots start at shift start, then elapsed intervals; use Refresh due status and explicitly record a completed check after performing it. The plan is derived, not proof of observation, and is not a safety reminder. Schedule changes can alter historical derived slots; completed records retain scheduled timestamps. Fictional data only.

## v57.7 navigation (supersedes earlier paths)
Select a member from the sidebar. Daily work: Overview, Schedule, Residential care, Daily notes, Forms & tracking, Reports. Manage: Members, Activities & AAC, Guided setup, Settings & data. Support: Help & FAQ. Care contains shift planning and member reports; Forms & tracking contains conditional forms, measurements and timers. Diagnostics now under Settings; feature map in FAQ. See [workflow FAQ](WORKFLOW_FAQ.md).

On narrow screens, use the member selector and Workspace page dropdown rather than the desktop sidebar. The same grouped destinations and selected member are retained.

Member profile and display settings now precede optional interface presets. Nested panels indicate Open or Close according to their own state. Dense editor fields wrap according to available panel width.

## Staff training and knowledge checks
Open Training & assessments from Support. Choose the example or create a fictional module with instructions, optional HTTPS video link, 2–10 questions and pass mark. Answer all questions and submit. Review the score and feedback, retry, and open Assessment history. Use fictional staff aliases only. The separate browser-local training data is not included in member backups; reset it from Demo training data. No attendance, formal certification or verified staff identity.

## Portrait and daily workflow improvements
Portrait screens up to 1200px use the compact page selector, while wide landscape screens retain the sidebar. Overview > Review work shows selected schedule date, documentation date and unfinished forms across dates. A started record is not complete. Residential care opens the entry form by default; choose a category, explicitly choose the actual source and status, and expand optional time/notes only as needed. Member reporting preferences now contains the optional self-report setting. In Settings & data > Default staff landing pages, choose a page for each role preview; applies on next Staff Mode open and does not enforce permissions.

## Staff and training assignments
Daily work > Staff assignments: choose a fictional staff alias, member, responsibility, future start/end and one or up to eight weekly occurrences. Review overlap warnings. Cancel a plan to retain its history; use All planned and cancelled to see it. Overview shows current/upcoming counts for the selected member. These plans do not demonstrate attendance or coverage. In Training & assessments, choose a module version, expand Training assignments, enter an alias and due date. A matching pass after assignment changes status; an earlier or different-version pass does not. Training reset clears assignments as well. Staff plans and training data are browser-local and separate from member backups.

Desktop and portrait layouts use the same workspace data. The member and page selectors remain available in compact layout. All 13 staff pages passed browser overflow checks at phone-sized, portrait monitor and landscape desktop viewports in CI 48105748389. Expanded panel and assistive technology testing remains iterative.

## Daily review and handoff
Overview > Customize quick actions pins up to four tools per fictional role. Reports > Handoff date controls the calendar day summarized; only dated schedules and matching events/check-ins are included. Undated schedules are excluded, not lost. Handoffs distinguish care sources, note state and unfinished response drafts. Residential care > Review possible repeated entries lists similar entries for review without merging or changing totals. Member presets set navigation explicitly; demo profiles are local only.

Training assignments may specify renewal days. Validity is separate from the original pass result and renews from the latest qualifying pass. In Staff assignments, select optional Required training; review missing or expiring pass warnings through the planned shift. No renewal interval means the validity is unspecified. This is fictional knowledge-check evidence, not qualification verification.

## Guided demonstration
On the public demo choose a scenario and Start guided demo. Three fictional profiles and linked examples are prefilled. Reset scenario or Return to sandbox discards guided changes after confirmation; normal browser-local sandbox is separate. Reload exits the session. Training and staffing records remain fictional; no verified qualifications or affiliation.
