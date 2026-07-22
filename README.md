# PathSentinel

A plain-English guide to what this platform does, how to use it, and how to read the numbers it shows you.

---

## 1. What is PathSentinel?

PathSentinel is a tool that watches a data-centre construction project for anything that could delay it — a late equipment delivery, a short-staffed crew, bad weather, or a failed piece of equipment testing — and tells you, in advance, exactly how many days that problem will add to the finish date and what you can do about it. It also guides the on-site testing process (called "commissioning") and automatically turns any failed test into a schedule warning, so a testing problem shows up on the same risk list as everything else, instead of sitting in a separate report that nobody reads until it's too late.

In short: it's one connected early-warning system for a data-centre build, instead of two disconnected tools — one for scheduling and one for testing.

---

## 2. The two modules

### Module A — Predictive Schedule Risk Engine
This is the scheduling brain. It watches three things that commonly cause delays on these projects: equipment deliveries, crew staffing, and weather. Whenever one of those looks like it's going to slip, the system checks whether that slip actually matters — meaning, is it on the sequence of tasks that controls the finish date (the "critical path"), or is it on a side branch that has slack and won't move the date at all. If it matters, the system doesn't just raise an alarm — it gives 2 to 3 realistic ways to fix it, each with an estimate of how many extra days or extra dollars that fix would cost. This is used by the **Project Scheduler / Project Manager**, who needs to walk into a status meeting already knowing what's at risk and what their options are, instead of finding out from a vendor call three weeks from now.

### Module B — Commissioning QA Copilot
This is the testing brain. Before a data centre goes live, dozens of systems have to be individually tested and proven to work — generators, backup power, cooling, fire suppression, cabling, and more. This module walks a **Commissioning Engineer** through that testing, one test at a time, showing them exactly what "pass" looks like before they even run the test. As soon as a result is logged, it automatically writes up the official test record (no more filling out paperwork by hand after the fact) and flags anything that doesn't meet the required standard. This matters because commissioning failures are one of the two biggest causes of project delays in this industry, and normally they're only discovered and dealt with well after the fact.

---

## 3. The integration loop (the core idea)

This is the part that makes PathSentinel different from a normal scheduling tool or a normal testing checklist.

Here's what happens, step by step, when a commissioning test fails:

1. The engineer logs a test result in Module B (for example, a generator that was supposed to run for 4 hours under full load but shut down early).
2. Module B recognizes this as a **non-conformance** — it didn't meet the required standard — and estimates how many days it will take to fix the problem and retest it.
3. That estimate is automatically sent over to Module A as a brand-new risk, exactly like a late delivery or a weather delay would be.
4. Module A instantly recalculates the project schedule with this new risk included, and shows you, on the same dashboard, exactly how many days that one failed test just added to the finish date.

So a test failure stops being a piece of paper in a binder — it becomes a live number on the project's finish date, the moment it happens. That's the whole point of the platform: procurement risk, staffing risk, weather risk, and testing risk all live in one place, ranked together, instead of three or four separate spreadsheets and reports.

---

## 4. How to use the Risk Dashboard

This is the main screen, meant to be checked like a morning briefing.

- **At the top**, you'll see the project's current expected finish date, and whether it moved since the last time you checked.
- **The timeline** shows every task in the project in order. Tasks on the critical path (the ones that actually control the finish date) are shown more boldly; tasks with slack are shown more faintly. If you tap or click a task, you can see what it depends on and whether it has any risk attached to it.
- **The risk list** below that is the heart of the dashboard. Every risk is shown as a card with:
  - Where it came from (a supplier delivery, a staffing gap, weather, or a failed commissioning test).
  - A short plain-language description of the problem.
  - A **severity label** (Critical, High, Medium, or Low) — this tells you how urgent it is.
  - A **lead time figure**, like "flagged 18 days before the delivery was due to slip." This is the headline number of the whole platform — it's proof that the system caught the problem in advance, not after the fact.
  - **Mitigation options** — 2 or 3 realistic ways to respond, each showing roughly how many extra days or extra dollars that option would cost. You pick the one that makes sense and mark it acknowledged.
- **The metrics panel** (see section 7 below) sits alongside this, showing the overall proof numbers for the whole system.

A simple way to think about it: if a card is on the list, it's real and it matters. If something doesn't show up here, the system has already checked it and decided it won't move your finish date.

---

## 5. How to use the Commissioning Console

This is the screen an engineer uses on-site, one test at a time.

1. **Start a test.** The screen shows you which test you're on (for example, "test 9 of 22") and which industry standard it's based on.
2. **Read the acceptance criteria first.** Before you're asked to enter anything, the screen tells you exactly what counts as a pass — for example, "must sustain full rated load for 4 continuous hours with no faults." You always know the target before you run the test.
3. **Log the result.** If the result is a number or a clear yes/no (like a temperature reading or a pass/fail switch), you enter it directly and the system checks it instantly. If the result is something you have to describe in your own words (like an unusual alarm or behavior), you write a short description and the system reads it to judge whether it meets the criteria.
4. **See the outcome immediately.** The system marks the test Pass, Fail, or Non-Conformance right there on the screen — no waiting for someone to review it later.
5. **If it's a non-conformance,** the screen tells you plainly: this didn't meet the standard, here's the estimated time to fix and retest, and this has already been sent to the scheduling system as a new risk. You don't have to do anything else to make that connection happen — it's automatic.

The whole point of this screen is that the engineer never has to stop testing to fill out paperwork, and never has to separately tell the scheduling team that something failed — both of those happen for them.

---

## 6. How to use the Report tab

This is the "as-commissioned documentation package" — the official proof, at the end of the project, that everything was tested and either passed or was fixed and retested. A **QA/QC Manager** would use this to:

- Confirm every required test was actually performed (nothing was skipped).
- See a clean, complete table of every test, what standard it was measured against, what the result was, and when it happened.
- See a pulled-out summary of anything that failed, what was done to fix it, and how that failure affected the schedule.
- Export the whole thing as a clean report to hand to the building's owner as proof the facility meets the required reliability tier (this is the formal sign-off document these projects require).

---

## 7. The demo metrics — what each number means

These numbers exist so you don't have to take the pitch on faith — they're calculated against known, hidden test data (explained in section 8).

- **Prediction lead time** — how many days before a problem would have actually surfaced (like a late delivery arriving) that the system had already flagged it. A bigger number means more warning time to react.
- **Test automation coverage** — how many of the tests that were actually run had their official record generated automatically, versus needing to be typed up by hand. This shows how much manual paperwork the system removes.
- **Non-conformance detection accuracy** — out of the tests that were secretly set up to fail, how many the system correctly caught. This is reported honestly, including if one was missed, because a perfect score would look staged rather than real.
- **Manual coordination effort saved** — an honest estimate, in hours, of how long it normally takes a person to manually cross-reference deliveries, staffing, and weather against a schedule by hand, compared to this being done for them instantly.

These are the numbers a judge or client should look at to answer: "does this actually work, or is it just a nice-looking dashboard?"

---

## 8. The seeded ground truth

Because there's no public real-world dataset for this exact problem, a realistic sample project was built by hand, and a few pieces of it were secretly set up to go wrong — with the true outcome recorded separately and hidden from the live system. This is what lets the metrics in section 7 be real measurements instead of just claims.

Specifically:
- **A handful of equipment orders** (out of the four major equipment types — generators, backup power units, switchgear, and cooling towers) were given a real promised delivery date *and* a separate, hidden "actual" delivery date that's later than promised. The system only ever sees the promised date; the hidden date is used afterward to check how many days in advance the system's warning would have beaten the real-world delay.
- **A handful of commissioning tests** (out of the full test plan) were given a scripted result that fails the acceptance criteria, on purpose — for example, a generator test that trips early due to a fuel filter issue. This lets us check whether the system correctly catches these known failures, and be honest if it misses one.
- **A couple of weeks in the crew staffing calendar** were deliberately set up short-staffed, to prove the staffing risk agent notices real gaps rather than just always saying everything is fine.

None of this hidden information is shown to the live system while it's making its predictions — it's only used afterward, by the people running the demo, to score how accurate and how early the system's warnings were.

---

## 9. Tech stack in plain English

- **What runs behind the scenes (backend):** A Python-based web service that does all the real calculation — figuring out the critical path, comparing dates, running the risk logic. This is the part making sure the "critical path" math is exact and reliable, not just an AI's best guess.
- **What you see and click on (frontend):** A web-based dashboard built with modern web technology (React), designed to look and feel like a clean, professional business tool rather than a flashy consumer app.
- **The AI reasoning:** Where actual judgment is needed — writing up mitigation options, or interpreting a free-text test observation — the system calls out to a large language model (similar technology to ChatGPT/Claude) through a standard connection that isn't locked to one specific AI company, so the provider behind it can be swapped without changing how the system works.
- **Weather data:** Real, live weather forecasts are pulled from a free public weather service and matched up against outdoor tasks that are sensitive to bad weather, for an actual Indian data-centre hub city.

---

## 10. Known limitations

Being upfront about what this is and isn't:

- **This is a working prototype, not a finished production product.** It was built to prove the idea works and to demonstrate it convincingly, not to run a real, live construction project today.
- **The project data is realistic but made up.** The schedule, the equipment list, the staffing calendar, and the test plan were all built by hand to be believable and representative — they are not pulled from a real, ongoing project.
- **It doesn't connect to real industry software yet.** Tools like Primavera, SAP, or Procore (the systems real construction companies already use to manage schedules and procurement) are referenced conceptually, but there are no live, working connections built to them. In a production version, this system would need to plug directly into those tools instead of using its own sample data.
- **There's no login system or support for multiple companies/projects at once.** It's built to demonstrate one project for one team. A production version would need proper accounts, permissions, and the ability to run many projects side by side.
- **The AI-assisted parts (like reading free-text test descriptions) are a best-effort interpretation, not a certified judgment.** Anything with a hard number or a clear yes/no is checked with exact, reliable math — the AI is only used where a human would otherwise have to read and judge something written in plain words, and its judgment should still be reviewed by a person before being treated as final in a real project.
- **The export/report feature is a simple version of what a full compliance document would need to be.** A real handover-to-owner document for a Tier III/IV certified facility would likely need more formatting, sign-offs, and formal structure than this prototype currently produces.

---

*This document is meant to serve as both a project overview and a working user guide. If anything here doesn't match what you're seeing on screen, treat the screen as current — this file describes the system as designed.*
