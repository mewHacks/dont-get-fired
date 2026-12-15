# DontGetFired

BAI3184 Algorithms for Optimization · Week 12 mini final-year project

Start with the repository checkout in **Prompt 4**, then use **Prompts 1–3** in that checkout to build and verify the game. Return to **Prompt 4** to commit the finished changes and hand off manual deployment. Attach a copy of the practical with the identity fields blank. The numeric values below are proposed game rules and can be changed together with the worksheet and tests.

## Prompt 1 · Build the game

> Build **DontGetFired**, an original, playable 3D browser strategy game. Players take the role of an intern, fresh graduate, or experienced employee at a fictional office and see how their decisions affect a simulated performance review. Use the supplied workplace RPG concept for manager preferences, coworker personalities, time and energy trade-offs, and career-stage differences. Deliver the playable files, then report what you verified and any release steps still pending.

Position **DontGetFired** as a career survival simulation. SimCity models city life, and LinkedIn offers static profile and job-listing views through its career portal. In DontGetFired, players replay office dilemmas and compare performance reviews to see how specific choices can support workforce continuity.

### Submission and scope

- Use only `index.html`, `styles.css`, and browser JavaScript files. Use native CSS 3D transforms with perspective and volumetric props, or native WebGL. Keep every dependency local and implement the game with vanilla JS. Use relative paths from `index.html` so the same files work on a GitHub Pages project site. The site must run without a backend, login, API key, build step, package install, or network dependency.
- Build one office floor, one player avatar, one manager, three coworkers, three selectable career difficulties, three playable days per run, and one results screen. Each day has four decision slots with three authored alternatives per slot. The selected role stays fixed until restart. All roles share the map and base situations and have different review weights and workload targets.
- Give the office cast fictional names and ask the player for a character name during setup. The public page, source comments, filenames, and deployment identity must preserve group anonymity. Include an accessible SDG 8 card that explains how practising punctuality, collaboration, and workload planning relates to decent work. Treat the app as a fictional learning exercise. [United Nations Goal 8](https://sdgs.un.org/goals/goal8)

### Main loop and progression

1. **Choose a role and name the main character.** Show Intern, Fresh Graduate, and Experienced, plus a short description of what each role values. After role selection, open a pop-up titled **Name your character** and focus the **Character name** field. Trim spaces, allow up to 32 characters, and offer **Start Day 1** and **Use default name**. Use **Alex** when the player skips or leaves the field blank. Display the name in the HUD, relevant dialogue, and the final review. Keep it in memory for the run and render it as plain text. Same-profile replay keeps the name, and a new game prompts again. Include the optional **Fictional avatar age** selector using preset ages. Name and age are avatar metadata with 0% scoring weight. After setup, spawn the player in the lobby.
2. **Explore and decide.** Walk to the active room, interact with the NPC or object, read the situation, then confirm one of three choices. Show time and energy cost before confirming. Show the immediate consequences and their causes after confirming. Move to the next slot only when the choice is committed. Optional NPC conversations reveal manager preferences or coworker working styles and award no repeatable perks. Free exploration has no budget cost.
3. **Review each day.** Show the day’s score and firing-risk index under the Routine trial, with the choice history and useful feedback. Offer a live simulation panel to compare the player’s current path under all three trials. On Days 1 and 2, the same panel can run ACO from the locked prefix to preview a continuation. Advance to the next day after reviewing the result. Fictional firing verdicts only apply at the end so a player can always complete all three days.
4. **Compare at the end.** Show the player’s day and campaign scores and ending per trial, then let them run ACO and a matched random baseline on the same starting profile. In this final comparison release the prefix so the search can suggest alternatives across the whole campaign. Show which choices changed, the resource trade-offs and how each weighted component moved. Offer replay with the same profile and seed or return to role selection.

### Floor plan, characters and UI

- Use a fixed, tilted 3D view over an open-front office. Place the **Lobby** at the entrance, **Open Office** with the player’s workstation and coworker desks in the centre, **Meeting Room** to the right, and **Manager’s Office** at the back. Include visible paths, collision or walkable bounds, accessible room names, and distinct depth and heights for desks, walls and characters. A clear movement grid is sufficient. Use an original low-poly look with warm neutral surfaces, navy highlights, amber warnings and teal progress. Distinguish states with text and icons alongside colour.
- **Dr Sina**, the manager, values early concise updates and reliable delivery. **Erin**, a detail-oriented reviewer, initially distrusts the player and has Dr Sina’s ear. **Jules**, a supportive colleague, likes the player and can help triage the queue. **Sam**, a quiet expert, gives useful practical feedback when asked. Reveal these working styles through dialogue and a small **People** journal. Use original dialogue and artwork.
- On desktop, show a top bar for Day, Role, Time and Energy, with the floor in the main view and a context panel for the active objective and dialogue. Put progress, People, and **Compare plans** within reach. On mobile, stack the floor, controls, and current choice panel. Support WASD and arrow keys plus E or Enter for interaction, and provide on-screen directional buttons and an Interact button. Provide equivalent keyboard and touch interactions, visible focus, reduced-motion support, and text alternatives for map cues. Pause movement while a decision dialog is open and restore focus when it closes.

### Decision data for the prototype

Create one data record per slot and one per choice. Every choice needs a stable ID, dialogue text, time cost, energy cost, weighted work credit, named trust effects, and attendance effects where applicable. The table gives starting fixtures. Tuples are `(time, energy, workCredit)`. Human-readable labels in the game should explain each consequence.

| Day and scene | Option A | Option B | Option C, always feasible |
| --- | --- | --- | --- |
| 1 · Lobby clock-in | Arrive early `(1,1,0)` | Notify Dr Sina of a 5-minute delay `(0,1,0)`, Dr Sina +3 | Clock in 20 minutes late `(0,0,0)` |
| 1 · Open Office handover | Ask Erin for a checklist `(2,1,3)`, Erin +12 | Ask Jules to pair `(2,2,4)`, Jules +8 | Take notes for later `(0,0,0)` |
| 1 · Meeting | Attend prepared `(2,2,1)`, Dr Sina +8 | Join 10 minutes late with a summary `(1,1,1)`, Dr Sina +3 | Join 25 minutes late `(0,0,0)`, Dr Sina −4 |
| 1 · End-of-day brief | Deliver a polished brief `(4,4,7)`, Dr Sina +9 | Send a usable draft `(2,2,4)`, Sam +4 | Defer the brief and document the blocker `(0,0,0)`, Dr Sina −5 |
| 2 · Lobby clock-in | Arrive early `(1,1,0)` | Notify Dr Sina of a 5-minute delay `(0,1,0)`, Dr Sina +3 | Clock in 20 minutes late `(0,0,0)` |
| 2 · Deadline change | Reprioritize with Dr Sina `(2,1,3)`, Dr Sina +6 | Ask Jules to triage `(2,2,4)`, Jules +7 | Keep the old plan `(0,0,0)`, Dr Sina −5 |
| 2 · Meeting | Attend prepared `(2,2,1)`, Dr Sina +8 | Join 10 minutes late and explain the change `(1,1,1)`, Dr Sina +3 | Join 25 minutes late `(0,0,0)`, Dr Sina −4 |
| 2 · Client report | Finish the priority report `(4,4,8)`, Dr Sina +9 | Ship the most important section `(2,2,5)`, Sam +4 | Defer delivery and log the new deadline `(0,0,0)`, Dr Sina −6 |
| 3 · Lobby clock-in | Arrive early `(1,1,0)` | Notify Dr Sina of a 5-minute delay `(0,1,0)`, Dr Sina +3 | Clock in 20 minutes late `(0,0,0)` |
| 3 · Conflicting feedback | Ask Erin to review the evidence `(2,2,4)`, Erin +13 | Take the evidence directly to Dr Sina `(1,1,3)`, Dr Sina +7 before the trust rule | Record the disagreement and defer `(0,0,0)`, Dr Sina −3 |
| 3 · Meeting | Attend prepared `(2,2,1)`, Dr Sina +8 | Join 10 minutes late with a revised plan `(1,1,1)`, Dr Sina +3 | Join 25 minutes late `(0,0,0)`, Dr Sina −4 |
| 3 · Final delivery | Finish the highest-impact work `(4,4,9)`, Dr Sina +10 | Send the critical items and flag follow-up `(2,2,5)`, Sam +5 | Flag the unfinished work `(0,0,0)`, Dr Sina −7 |

- Clock-in and meeting slots set work and meeting lateness respectively. A means zero minutes in both slots before context modifiers. B and C use the stated minutes. Apply other choice effects additively. At Day 3’s disagreement, taking evidence directly to Dr Sina reduces the nominal gain in Dr Sina’s trust by 4 if Erin’s **pre-choice** trust is below 45. Tell the player when that happens, using dialogue about Erin’s feedback shaping Dr Sina’s interpretation.
- Require exactly one feasible action per slot in order. Start each day with **8 time units and 7 energy units**, debit choice costs, and forbid spending below zero. Trust carries between days. Reset time, energy, lateness counters, and work credit each day. Clip trust to 0–100 after each decision. Trust, punctuality and high-priority delivery are soft objectives. Mildly unfavorable outcomes remain playable and trade-offs are intentional.

### Scoring and scenario trials

| Role | Collaboration and relationships | Attendance | Weighted delivery | Fictional age | Daily work target |
| --- | ---: | ---: | ---: | ---: | ---: |
| Intern | 45% | 35% | 20% | 0% | 7 |
| Fresh Graduate | 35% | 30% | 35% | 0% | 8 |
| Experienced | 30% | 20% | 50% | 0% | 9 |

Set starting trust to 55 for Dr Sina, 35 for Erin, 65 for Jules, and 50 for Sam. Store one immutable starting profile and a log of selected action IDs. Keep simulation logic callable independently from rendering. For each prefix or complete plan, replay the same action IDs in isolated trial states using these fixed parameter sets.

| Trial | Context modifiers |
| --- | --- |
| Routine | Base starting trust, arrival delay, and work target. |
| Commute disruption | +10 minutes to work arrival lateness each day, with identical meeting lateness rules. |
| Deadline pressure | −10 to Dr Sina’s starting trust at the start of the campaign and +2 work target each day. |

In the simulation panel, offer three **trait controls** for the fictional starting profile. Use a trust offset from −10 to +10 for all starting NPC trust, a base arrival delay from 0 to 15 minutes each day, and a work-target offset from 0 to 2 credits per day. Use zero defaults. Apply these offsets to all three trials, then apply each trial’s own modifier. Clamp trust after adding all offsets. In the panel, let the player rerun the same action log with new settings as a what-if preview. Keep the live playthrough’s settings frozen at start and snapshot the selected settings before each search. Give the trial cards a progress state and update them from actual evaluations.

At the end of each day in a trial, compute these components on a 0–100 scale.

```text
C = 0.5 × Dr Sina’s trust + 0.5 × mean(Erin trust, Jules trust, Sam trust)
A = clamp(100 − 2 × work lateness minutes − meeting lateness minutes, 0, 100)
W = clamp(100 × earned weighted work credit / daily work target, 0, 100)
dayScore = wC × C + wA × A + wW × W
trialScore = mean(the three dayScores)
fitness = mean(the three trialScores)              # ACO maximizes this
riskIndex = 100 − trialScore                      # game scale, out of 100
```

Use raw scores throughout calculations. For each trial, award **Retained** at 70 or above, **Warning** from 55 up to 70, and **Fired** below 55. For day recaps show `100 − dayScore` as the daily risk index. At campaign results show `<fired count> of 3 fictional trials` next to the trial values. Keep copy clear that the index and trial count describe fictional rules. Example scoring check under Routine for Fresh Graduate with all Option C on Day 1 gives `C = 48`, `A = 35`, `W = 0`, and `dayScore = 27.3`. Calculate from the event log and display how each action affected score, time, and relationships.

### Ant Colony Optimization and the live comparison

The search space is a layered graph. Each slot is one layer, and each path chooses one action at each layer from the currently feasible options. A path is a full 12-action plan or a completion of the locked prefix. The full campaign has up to `3^12 = 531,441` raw sequences per role and profile, with budgets eliminating some. Each ant samples a candidate independently of the player’s current UI state. Use pheromone-guided construction, evaporation, and reinforcement to implement ACO. [Dorigo, Maniezzo and Colorni, Ant System](https://doi.org/10.1109/3477.484436)

1. Initialize every slot/action pheromone to `1`. Use a deterministic seeded PRNG owned by the benchmark, outside the simulation state. Use independent, documented sub-seeds for ACO and the random baseline and show the parent seed. Keep trials deterministic so tuning and benchmark differences can be reproduced.
2. Use `24` ants per iteration and `25` iterations, giving 600 completed path evaluations per method. To build each path, sample among feasible actions with probability proportional to `tau[slot][action]^1 × eta^2`. Use `eta = 1 + max(0, mean immediate change in partial day score across trials) / 100`. Evaluate that partial score from the same component formulas on the cloned in-progress states before and after the candidate action. Start a new day before comparing its first action and finalize once the last slot is committed. Keep all feasible actions selectable because `eta` remains positive.
3. Simulate each completed path under all three trials and rank it by fitness. Every ant in an iteration uses the same pheromone snapshot and each path has independent trial states. Process candidates in small chunks that yield to the browser, with progress and cancellation. Updates happen once the whole iteration is complete. Several trials can be processed in the same batch or interleaved while the interface responds. The batches represent actual evaluated plans.
4. Each iteration applies `tau ← 0.8 × tau`, then reinforces the iteration-best path with `fitness / 100` on each unlocked slot/action it used. Clamp `tau` to `[0.05, 5]`. Track the global best and break ties by stable action-ID order. Keep the highest-scoring distinct plans for the ranked view. Count duplicate candidate evaluations toward the budget for both methods and report scenario rollouts as `3 × path evaluations`. Preliminary heuristic checks are separate from full plan evaluations.
5. Benchmark uniform random sampling from the same feasible action sets at each step. Use the same profile, prefix and 600-path budget. Surface best-so-far fitness versus path evaluations for both methods, the player’s equivalent fitness when their path is complete, per-trial score and risk, and the best alternatives and their changed decisions. Seeded runs may favour either method. At day checkpoints compare both searches under the same locked prefix, and label their completion scores as previews.

### Build order and definition of done

1. **Simulation first.** Write role and scene data, the immutable starting profile, feasible-action logic, decision replay, scoring, and a tiny independently enumerable fixture. Verify hand calculations and replay determinism before building the visual game.
2. **Playable first day.** Implement the 3D office and controls, accessible dialogue, HUD and state transitions. Connect the four Day 1 decisions to the real simulation. Verify all decision triggers from keyboard and touch and check that a choice cannot be committed twice.
3. **Full campaign.** Add Days 2–3, the three roles, people journal, role-specific results, trial panel, and restart. Render simulation results directly from the common engine so explorer play and search use identical rules.
4. **Optimizer and results.** Connect ACO and random search, show progress from real batches, add matched comparisons and explanatory output, and check that a rerun or reset cancels obsolete work. Load no remote dependencies.
5. **Demo readiness.** Verify the full three-day loop at desktop and phone sizes, the SDG 8 card, relative paths and anonymous public content. Deliver the static files and report measured benchmark results only if actually run. The worksheet’s URL remains pending until the live anonymous site is verified.

## Prompt 2 · Implement and check the simulation before polishing

> Using Prompt 1 as the source of truth, implement the data, pure simulation and seeded search before polishing the 3D scene. Check the all-C Day 1 scoring example. Create a tiny test-only fixture of two slots with three choices each and budgets that allow all nine paths. Exhaustively score all nine as an oracle, verify ACO and random scores cannot exceed it, and report the gap and evaluation count. For the full office, compare both methods with 600 paths per method on the same profile and prefix across ten fixed seeds. Report median best score, evaluation count, and elapsed time. Check that generation-best can fluctuate while best-so-far never decreases. Verify feasible choices, age invariance, the trust rule, daily resets, prefix preservation, and cancellation. Record observed results and explain any mismatch with the worksheet.

## Prompt 3 · Implement the interface and play through it

> Build the interactive 3D office and complete the mobile and desktop flow described in Prompt 1. Keep objectives and dialogue easy to read and use. Show where to go next, the costs of each choice, one clear consequence per decision, and a traceable results breakdown. Run one complete playthrough for each role, at least one keyboard-only flow, and one phone-sized flow using on-screen controls. Test the character-name pop-up with a custom name, blank input, and the default button. Verify keyboard and touch access, consistent display of the name, and identical results when only the name changes. Check path collisions, input while dialogue is open, locked-choice handling, day progression, risk thresholds, new-game reset, and that a late optimizer update cannot overwrite a newer game. Use original visuals and dialogue for the office, characters and UI.

## Prompt 4 · Clone the repository and commit the game

> Clone the project repository before implementation, or reuse the existing checkout after verifying its `origin`. Read its project instructions and preserve existing work. Build and verify the game inside that checkout. [mewHacks/dont-get-fired](https://github.com/mewHacks/dont-get-fired)
>
> Check that the static game runs locally on phone and laptop layouts, uses relative asset paths, and preserves group anonymity. Stage the game changes, review the staged diff, and commit locally in the repository. Report the branch, commit hash, and verification results. The team will push and deploy manually, then add the verified GitHub Pages URL to practical item 6a.
>
> Prepare a 60-second demo that shows a player naming their character, one decision and its effect on the review, the live ACO curve next to random search, and the three-trial comparison.
