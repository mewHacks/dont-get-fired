// Level 7: Live Incident. Manager + supervisor, four colleagues, five decisions a day including one meeting.

const line = (who, text) => ({ who, text });

const clockIn = (day, bossId, bossName, situation, scene, options) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Lobby clock-in',
  situation, scene,
  choices: [
    { id: `d${day}s1a`, label: 'Arrive early', time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You check cluster health dashboards before morning traffic spikes.', reply: options[0] },
    { id: `d${day}s1b`, label: `Notify ${bossName} of a 5-minute delay`, time: 0, energy: 1, work: 0, late: 5, trust: { [bossId]: 3 },
      outcome: `${bossName} acknowledges your ping on the shift channel.`, reply: options[1] },
    { id: `d${day}s1c`, label: 'Clock in 20 minutes late', time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'Pager alerts are already scrolling across the wall screen when you arrive.', reply: options[2] }
  ]
});

export default {
  id: 'level07',
  number: 7,
  title: 'Live Incident',
  summary: 'Five decisions a day across an infrastructure team nursing a failing cluster through an outage.',
  budgets: { time: 10, energy: 9 },
  workTarget: { intern: 15, freshGraduate: 16, experienced: 17 },
  rooms: ['lobby', 'openOffice', 'meetingRoom', 'managerOffice', 'breakRoom'],
  cast: [
    { id: 'kendall', name: 'Kendall', kind: 'boss', title: 'Reliability Manager', startTrust: 55, home: 'managerOffice',
      style: 'Cares about uptime metrics and crisp customer status updates.' },
    { id: 'aris', name: 'Aris', kind: 'boss', title: 'Shift Supervisor', startTrust: 48, home: 'openOffice',
      style: 'Watches runbook discipline and protects exhausted on-call staff from cowboy deploys.' },
    { id: 'sage', name: 'Sage', kind: 'colleague', title: 'Database Specialist', startTrust: 36, home: 'openOffice',
      style: 'Guards schema locking rules fiercely and spots subtle replication hazards.' },
    { id: 'blair', name: 'Blair', kind: 'colleague', title: 'On-Call Engineer', startTrust: 44, home: 'openOffice',
      style: 'Carrying pager fatigue; remembers who helped shoulder alert noise.' },
    { id: 'darcy', name: 'Darcy', kind: 'colleague', title: 'Metrics Analyst', startTrust: 55, home: 'openOffice',
      style: 'Builds latency dashboards that prove whether a patch actually worked.' },
    { id: 'ellis', name: 'Ellis', kind: 'colleague', title: 'Release Builder', startTrust: 62, home: 'openOffice',
      style: 'Keeps rollback scripts warm and happily pairs on staging checks.' }
  ],
  days: [
    { slots: [
      clockIn(1, 'aris', 'Aris', 'Amber latency warnings glow on the ops monitor as lift doors cycle slowly. How do you arrive?', [
        line('narrator', 'Day one. Amber latency warnings glow on the ops screen as the lift doors open.'),
        line('aris', 'Traffic peaks by midday. We need clean metrics before I call this a morning.'),
        line('you', 'The monitor is already amber. The queue is moving.')
      ], [
        [line('narrator', 'You beat the queue and check cluster health before traffic spikes.')],
        [line('you', 'Badge queue is slow. I am about five minutes out.'),
         line('aris', 'Thanks for telling me. Your post stays warm.')],
        [line('narrator', 'You clock in at nine twenty. The wall screen is already full of alerts.')]
      ]),
      { id: 'd1s2', type: 'task', room: 'openOffice', with: ['sage', 'darcy'],
        title: 'Memory leak trace',
        situation: 'Heap usage climbs across four services every hour. Sage suspects query locks while Darcy checks percentiles.',
        scene: [
          line('sage', 'Heap climbs by four services every hour. I think query locks. Darcy can show the curve.'),
          line('darcy', 'I can pull the percentiles now. The question is how deep we dig.'),
          line('you', 'The morning is short, and everyone wants numbers.')
        ],
        choices: [
          { id: 'd1s2a', label: 'Trace query lock contention with Sage and Darcy', time: 3, energy: 2, work: 4, late: 0, trust: { sage: 9, darcy: 5 },
            outcome: 'Sage isolates an unclosed cursor pool and Darcy charts the exact leak curve.',
            reply: [line('sage', 'There. A cursor pool never closed. Darcy, chart the exact leak.'),
                    line('darcy', 'The curve is clear. Those endpoints are next.')] },
          { id: 'd1s2b', label: 'Pull quick latency percentiles with Darcy', time: 2, energy: 1, work: 3, late: 0, trust: { darcy: 7, sage: 4 },
            outcome: 'Darcy tags the two noisiest endpoints for midday triage.',
            reply: [line('darcy', 'The two noisiest endpoints are tagged. That gives us a triage path.'),
                    line('sage', 'Good enough to start. I will still watch the locks.')] },
          { id: 'd1s2c', label: 'Raise alert thresholds to quiet the board', time: 0, energy: 0, work: 0, late: 0, trust: { aris: -4 },
            outcome: 'The dashboard turns green artificially while memory keeps climbing underneath.',
            reply: [line('aris', 'Green is not fixed. That threshold change only hides the climb.')] }
        ] },
      { id: 'd1s3', type: 'meeting', room: 'meetingRoom', with: ['kendall', 'aris', 'sage', 'blair'],
        title: 'Triage stand-up',
        situation: 'Kendall and Aris review memory leak hypotheses before midday traffic peaks.',
        scene: [
          line('kendall', 'Traffic peaks at midday. I need a concise status and a plan before then.'),
          line('aris', 'We have leak hypotheses, not proof. Use the trace to focus us.'),
          line('you', 'The trace is on my screen. The room is waiting.')
        ],
        choices: [
          { id: 'd1s3a', label: 'Present trace data prepared on time', time: 2, energy: 2, work: 1, late: 0, trust: { kendall: 6, aris: 5 },
            outcome: 'Your clean heap timeline focuses the room in five minutes flat.',
            reply: [line('kendall', 'This timeline is clean and concise. That is what we needed.'),
                    line('aris', 'Now we know where to dig.')] },
          { id: 'd1s3b', label: 'Join 10 minutes late with graph snapshot', time: 1, energy: 1, work: 1, late: 10, trust: { kendall: 2, aris: 2 },
            outcome: 'Your graph helps confirm scope, though Aris notes the missed opening.',
            reply: [line('kendall', 'The graph helps, even though you missed the opening.'),
                    line('aris', 'Next time send the snapshot before you walk in.')] },
          { id: 'd1s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { kendall: -4, aris: -4 },
            outcome: 'Action items were already assigned while your chair sat empty.',
            reply: [line('kendall', 'Actions were assigned while you were away. Please join next time.'),
                    line('aris', 'The empty chair cost us twenty five minutes.')] }
        ] },
      { id: 'd1s4', type: 'task', room: 'breakRoom', with: ['blair', 'ellis'],
        title: 'Pager rotation handoff',
        situation: 'Blair looks exhausted after overnight pages, and Ellis offers to co-check staging scripts.',
        scene: [
          line('blair', 'The overnight pages are starting again. I need one quiet hour.'),
          line('ellis', 'I can co-check the staging scripts. We can cut the noise together.'),
          line('you', 'Blair looks exhausted. There is real work here to share.')
        ],
        choices: [
          { id: 'd1s4a', label: 'Take noisy alert triage off Blair with Ellis', time: 3, energy: 3, work: 5, late: 0, trust: { blair: 8, ellis: 5, aris: 2 },
            outcome: 'Blair catches a real break while you and Ellis prune false-positive pages.',
            reply: [line('blair', 'Thank you. I can breathe while you and Ellis prune the pages.'),
                    line('ellis', 'The false positives are down. Blair gets the break.')] },
          { id: 'd1s4b', label: 'Update runbook notes with Blair', time: 2, energy: 2, work: 3, late: 0, trust: { blair: 7, ellis: 4 },
            outcome: 'Blair shares two undocumented recovery commands for the shift log.',
            reply: [line('blair', 'Two recovery commands added. The shift log is safer now.'),
                    line('ellis', 'Notes are clear. The handoff will go smoothly.')] },
          { id: 'd1s4c', label: 'Rest quietly in the corner', time: 0, energy: 0, work: 0, late: 0, trust: {},
            outcome: 'You save strength while Blair answers another burst of pages.',
            reply: [line('blair', 'We will manage the next burst ourselves.'),
                    line('ellis', 'Understood. The scripts stay as they are.')] }
        ] },
      { id: 'd1s5', type: 'task', room: 'openOffice', with: ['kendall', 'ellis'],
        title: 'Staging memory patch',
        situation: 'Evening traffic approaches and Kendall wants mitigation live on the cluster.',
        scene: [
          line('kendall', 'Evening traffic is close. I need mitigation on the cluster tonight.'),
          line('ellis', 'I can pair on staging. The rollback hooks are warm.'),
          line('you', 'Full patch or a safe throttle. The choice is ours.')
        ],
        choices: [
          { id: 'd1s5a', label: 'Ship full cursor-pool patch to production', time: 4, energy: 4, work: 7, late: 0, trust: { kendall: 7, ellis: 4 },
            outcome: 'Heap usage flattens cleanly across all four nodes before night shift.',
            reply: [line('kendall', 'Heap flattens on all four nodes before night shift. Good work.'),
                    line('ellis', 'The full patch is clean.')] },
          { id: 'd1s5b', label: 'Deploy safe connection throttle with Ellis', time: 2, energy: 2, work: 4, late: 0, trust: { aris: 5, ellis: 5, kendall: 2 },
            outcome: 'Ellis verifies rollback hooks and the throttle buys overnight breathing room.',
            reply: [line('ellis', 'Throttle is verified, rollback hooks hold. We buy the night room.'),
                    line('kendall', 'A safe stopgap is acceptable tonight.')] },
          { id: 'd1s5c', label: 'Defer mitigation to tomorrow', time: 0, energy: 0, work: 0, late: 0, trust: { kendall: -6, aris: -3 },
            outcome: 'Overnight nodes run hot without a single safeguard applied.',
            reply: [line('kendall', 'Deferring this is not safe for the overnight nodes.'),
                    line('aris', 'The nodes will run hot.')] }
        ] }
    ] },
    { slots: [
      clockIn(2, 'kendall', 'Kendall', 'Primary database failover alerts light up phones right in the lobby queue. How do you clock in?', [
        line('narrator', 'Day two. Phones light up with failover alerts as the lobby queue forms.'),
        line('kendall', 'The primary has stalled. We need traffic shed and status ready before peak.'),
        line('you', 'The queue is slow. The alerts are already moving.')
      ], [
        [line('narrator', 'You reach the desk before traffic and check the cluster health screen.')],
        [line('you', 'I am five minutes out. The lift queue is backed up.'),
         line('kendall', 'Noted. Thank you for the notice.')],
        [line('narrator', 'You enter at nine twenty after the queue. No warning was sent.')]
      ]),
      { id: 'd2s2', type: 'task', room: 'openOffice', with: ['blair', 'aris'],
        title: 'Ingress traffic shedding',
        situation: 'Peak daytime traffic is hammering a stalled primary node. Aris and Blair need immediate triage.',
        scene: [
          line('aris', 'The primary is stalled. We need to shed non critical queues now.'),
          line('blair', 'The core checkout traffic is at risk. I can help triage.'),
          line('you', 'We can cut load or keep staring at logs.')
        ],
        choices: [
          { id: 'd2s2a', label: 'Shed non-critical queues with Aris and Blair', time: 3, energy: 2, work: 5, late: 0, trust: { aris: 7, blair: 8 },
            outcome: 'Write pressure drops by half and core checkout requests stay alive.',
            reply: [line('aris', 'Write pressure is half. Core checkout is still alive.'),
                    line('blair', 'That gives us room to breathe.')] },
          { id: 'd2s2b', label: 'Draft customer status-page notice for Kendall', time: 2, energy: 1, work: 3, late: 0, trust: { kendall: 6 },
            outcome: 'Kendall posts your clear incident bulletin before support lines flood.',
            reply: [line('kendall', 'The bulletin is clear. Support lines stay manageable.')] },
          { id: 'd2s2c', label: 'Tail raw logs without touching traffic', time: 0, energy: 0, work: 0, late: 0, trust: { aris: -4, kendall: -3 },
            outcome: 'Error rates climb while you watch stack traces scroll past.',
            reply: [line('aris', 'Watching logs does not shed traffic. Error rates are climbing.'),
                    line('kendall', 'This needs action, not a log stream.')] }
        ] },
      { id: 'd2s3', type: 'meeting', room: 'meetingRoom', with: ['kendall', 'aris', 'sage', 'darcy'],
        title: 'Outage war-room bridge',
        situation: 'Leadership convenes a tight fifteen-minute bridge to choose between replica promotion and degraded mode.',
        scene: [
          line('kendall', 'We have fifteen minutes to choose between promotion and degraded mode.'),
          line('aris', 'The replication numbers decide this. I need them before we act.'),
          line('you', 'The bridge is open. I have to lead or join late.')
        ],
        choices: [
          { id: 'd2s3a', label: 'Lead bridge with replication metrics on time', time: 2, energy: 2, work: 1, late: 0, trust: { kendall: 6, aris: 5, darcy: 4 },
            outcome: 'Your clear lag figures stop three competing theories immediately.',
            reply: [line('kendall', 'The lag figures settle it. We stop guessing now.'),
                    line('aris', 'Clear numbers. That is the bridge back on track.')] },
          { id: 'd2s3b', label: 'Join 10 minutes late with failover checklist', time: 1, energy: 1, work: 1, late: 10, trust: { aris: 3, kendall: 2 },
            outcome: 'Your checklist slots into the plan despite the late join.',
            reply: [line('aris', 'The checklist fits the plan. Thank you for bringing it.'),
                    line('kendall', 'Join earlier next time. The numbers still help.')] },
          { id: 'd2s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { kendall: -5, aris: -4 },
            outcome: 'The bridge has already broken up and Kendall looks deeply unimpressed.',
            reply: [line('kendall', 'The bridge ended without you. I expected better.'),
                    line('aris', 'We lost twenty five minutes we cannot recover.')] }
        ] },
      { id: 'd2s4', type: 'task', room: 'openOffice', with: ['sage', 'ellis'],
        title: 'Replica promotion dry-run',
        situation: 'Promoting replica B without checking sequence locks could corrupt recent writes.',
        scene: [
          line('sage', 'Replica B has sequence locks. Promoting it blind could corrupt writes.'),
          line('ellis', 'I can stage rollback snapshots. We need a dry run first.'),
          line('you', 'Skip the test, or spend the energy and do it safely.')
        ],
        choices: [
          { id: 'd2s4a', label: 'Dry-run replica sequence locks with Sage and Ellis', time: 3, energy: 3, work: 5, late: 0, trust: { sage: 9, ellis: 4 },
            outcome: 'Sage catches a sequence gap in staging that would have broken live promotion.',
            reply: [line('sage', 'A sequence gap in staging. The dry run caught it before live.'),
                    line('ellis', 'The lock check is done. We are ready to proceed.')] },
          { id: 'd2s4b', label: 'Stage rollback snapshots with Ellis', time: 2, energy: 2, work: 3, late: 0, trust: { ellis: 6, sage: 4 },
            outcome: 'Ellis verifies clean snapshot checksums in case failover aborts.',
            reply: [line('ellis', 'Snapshot checksums are clean. Rollback is staged if we abort.'),
                    line('sage', 'Good. I will still watch the sequence state.')] },
          { id: 'd2s4c', label: 'Skip dry-run to conserve energy', time: 0, energy: 0, work: 0, late: 0, trust: { sage: -3 },
            outcome: 'Replica B stays untested ahead of the afternoon cutover window.',
            reply: [line('sage', 'An untested replica is not a safe promotion. This is a risk.')] }
        ] },
      { id: 'd2s5', type: 'task', room: 'managerOffice', with: ['kendall', 'aris', 'sage'],
        title: 'Production failover cutover',
        situation: 'Afternoon SLA breach is thirty minutes away and Kendall needs the cluster restored.',
        scene: [
          line('kendall', 'The SLA breach is thirty minutes away. The cluster needs restoration.'),
          line('aris', 'A full hotfix can fail if the locks are wrong. Check them.'),
          line('sage', 'I will review the sequence state if you call on it.'),
          line('you', 'Full failover, safe mode, or hand it to the vendor.')
        ],
        choices: [
          { id: 'd2s5a', label: 'Execute full production failover hotfix', time: 4, energy: 4, work: 8, late: 0, trust: { kendall: 8, aris: 4 },
            rule: { ifTrust: 'sage', below: 48, then: { kendall: -6, aris: -4 },
              note: 'Without Sage\'s lock review, a stale sequence ID briefly stalls writes during your live cutover.' },
            outcome: 'You cut traffic over to the promoted replica and close the outage bridge.',
            reply: [line('kendall', 'Traffic is cut over. The outage bridge is closed.'),
                    line('aris', 'The cutover is done.')] },
          { id: 'd2s5b', label: 'Hold cluster in safe read-only degraded mode', time: 2, energy: 2, work: 4, late: 0, trust: { aris: 6, sage: 5, kendall: 2 },
            outcome: 'Data integrity holds firm and Aris backs your disciplined call.',
            reply: [line('aris', 'Safe mode holds. Data integrity stays firm.'),
                    line('sage', 'Read only is the disciplined call.')] },
          { id: 'd2s5c', label: 'Escalate unpatched to external vendor support', time: 0, energy: 0, work: 0, late: 0, trust: { kendall: -7, aris: -4 },
            outcome: 'SLA timers breach while external support queues your ticket.',
            reply: [line('kendall', 'The SLA timer has breached. The ticket is in a queue.'),
                    line('aris', 'This is not restoration. It is escalation.')] }
        ] }
    ] },
    { slots: [
      clockIn(3, 'aris', 'Aris', 'Quiet monitors greet postmortem day while tired engineers queue for lifts downstairs. How do you start?', [
        line('narrator', 'Day three. Quiet monitors greet postmortem staff as engineers wait for lifts.'),
        line('aris', 'The postmortem is today. I need the timeline clean and the actions real.'),
        line('you', 'The queue is slow. The day ahead is long.')
      ], [
        [line('narrator', 'You clock in on time with tired feet and check the runbook.')],
        [line('you', 'I am five minutes out. The lift queue is slow.'),
         line('aris', 'Noted. Thank you for the heads up.')],
        [line('narrator', 'You arrive at nine twenty. No one was told you were delayed.')]
      ]),
      { id: 'd3s2', type: 'task', room: 'openOffice', with: ['darcy', 'blair'],
        title: 'Incident timeline reconstruction',
        situation: 'Postmortem accuracy depends on matching pager timestamps against traffic graphs.',
        scene: [
          line('blair', 'The pager timestamps are messy. If we miss twenty minutes, the report stays vague.'),
          line('darcy', 'I can match the traffic graph. We need precise entries.'),
          line('you', 'How much of the gap do we rebuild?')
        ],
        choices: [
          { id: 'd3s2a', label: 'Reconstruct full minute-by-minute timeline with Blair and Darcy', time: 3, energy: 2, work: 5, late: 0, trust: { blair: 7, darcy: 6 },
            outcome: 'Every alert and deploy lines up cleanly on one shared chart.',
            reply: [line('blair', 'Every alert lines up now. The full timeline is clear.'),
                    line('darcy', 'The shared chart is ready for the document.')] },
          { id: 'd3s2b', label: 'Export summary uptime counters with Darcy', time: 2, energy: 1, work: 3, late: 0, trust: { darcy: 6 },
            outcome: 'Darcy generates top-level SLA impact numbers for the doc.',
            reply: [line('darcy', 'Summary counters are exported. SLA impact is clear.'),
                    line('blair', 'Enough for the leadership view.')] },
          { id: 'd3s2c', label: 'Leave early timeline gaps blank', time: 0, energy: 0, work: 0, late: 0, trust: { aris: -3 },
            outcome: 'Twenty crucial minutes of the outage remain unexplained.',
            reply: [line('aris', 'Twenty minutes stays unexplained. That is not a postmortem.')] }
        ] },
      { id: 'd3s3', type: 'meeting', room: 'meetingRoom', with: ['kendall', 'aris', 'blair', 'ellis'],
        title: 'Blameless postmortem review',
        situation: 'The team gathers to agree on root causes and preventative deploy checks.',
        scene: [
          line('kendall', 'We need root cause and prevention before the weekly review.'),
          line('aris', 'Keep this blameless. Actions need owners and deadlines.'),
          line('you', 'The chain is ready. I need to present it properly.')
        ],
        choices: [
          { id: 'd3s3a', label: 'Walk through root-cause chain on time', time: 2, energy: 2, work: 1, late: 0, trust: { kendall: 6, aris: 6 },
            outcome: 'Your objective framing keeps discussion constructive and action-focused.',
            reply: [line('kendall', 'The framing is objective. This keeps us focused.'),
                    line('aris', 'Constructive actions. That is the tone we need.')] },
          { id: 'd3s3b', label: 'Join 10 minutes late with remediation list', time: 1, energy: 1, work: 1, late: 10, trust: { kendall: 2, aris: 3 },
            outcome: 'Your action items land well once you join the table.',
            reply: [line('kendall', 'The list lands once you are here. Please join on time.'),
                    line('aris', 'The items are useful, despite the delay.')] },
          { id: 'd3s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { kendall: -4, aris: -5 },
            outcome: 'Remediation owners were chosen without you and Aris frowns.',
            reply: [line('kendall', 'Owners were chosen without you. That is not the plan.'),
                    line('aris', 'The empty chair cost us more discussion.')] }
        ] },
      { id: 'd3s4', type: 'task', room: 'breakRoom', with: ['ellis', 'sage'],
        title: 'Deploy guardrail pairing',
        situation: 'Ellis and Sage are sketching automated pre-deploy lock checks over afternoon tea.',
        scene: [
          line('ellis', 'Automated lock checks can stop the next unsafe merge.'),
          line('sage', 'I can sketch the rules. Pair with me and we can code them.'),
          line('you', 'Do we build now, or write specs and leave it manual?')
        ],
        choices: [
          { id: 'd3s4a', label: 'Code automated lock guardrails with Ellis and Sage', time: 3, energy: 3, work: 5, late: 0, trust: { ellis: 5, sage: 6 },
            outcome: 'Your CI check blocks unsafe cursor pools automatically before merge.',
            reply: [line('ellis', 'The CI check blocks unsafe cursor pools automatically.'),
                    line('sage', 'The rules are live. The next merge gets caught.')] },
          { id: 'd3s4b', label: 'Write guardrail ticket specs with Ellis', time: 2, energy: 2, work: 3, late: 0, trust: { ellis: 6, aris: 3 },
            outcome: 'Scoped backlog tickets are ready for next sprint.',
            reply: [line('ellis', 'The tickets are scoped and ready for the next sprint.'),
                    line('aris', 'Good. The backlog is clear.')] },
          { id: 'd3s4c', label: 'Skip guardrail prep', time: 0, energy: 0, work: 0, late: 0, trust: {},
            outcome: 'Pipeline rules remain manual for another week.',
            reply: [line('ellis', 'The rules stay manual for another week.'),
                    line('sage', 'Understood. We leave it for now.')] }
        ] },
      { id: 'd3s5', type: 'task', room: 'managerOffice', with: ['kendall', 'aris'],
        title: 'Postmortem publication',
        situation: 'Kendall needs the final postmortem and action plan published before weekly engineering review.',
        scene: [
          line('kendall', 'The weekly review is next. I need the final postmortem published.'),
          line('aris', 'The action plan needs owners. Do not paste raw chat.'),
          line('you', 'Full report, short list, or transcript. Choose the format.')
        ],
        choices: [
          { id: 'd3s5a', label: 'Publish full postmortem and verified pipeline patch', time: 4, energy: 4, work: 8, late: 0, trust: { kendall: 8, aris: 6 },
            outcome: 'Leadership praises the thorough report and live CI safeguard.',
            reply: [line('kendall', 'The full report is thorough and the patch is verified.'),
                    line('aris', 'The safeguards are live. Leadership gets a clear plan.')] },
          { id: 'd3s5b', label: 'Circulate condensed postmortem action list', time: 2, energy: 2, work: 5, late: 0, trust: { kendall: 4, aris: 5 },
            rule: { ifTrust: 'blair', below: 50, then: { aris: -5 },
              note: 'Because Blair never vetted your short summary, Aris spots missing on-call fatigue factors right away.' },
            outcome: 'You distribute a concise summary of outage follow-ups.',
            reply: [line('kendall', 'The concise list is distributed.'),
                    line('aris', 'The action list is ready.')] },
          { id: 'd3s5c', label: 'Paste raw chat transcript without analysis', time: 0, energy: 0, work: 0, late: 0, trust: { kendall: -7, aris: -5 },
            outcome: 'Unedited chat logs leave leadership with more questions than answers.',
            reply: [line('kendall', 'Raw chat leaves more questions than answers.'),
                    line('aris', 'This is not a finished postmortem.')] }
        ] }
    ] }
  ]
};
