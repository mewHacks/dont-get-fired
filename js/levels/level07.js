// Level 7: Live Incident. Manager + supervisor, four colleagues, five decisions a day including one meeting.

const clockIn = (day, bossId, bossName, situation) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Lobby clock-in',
  situation,
  choices: [
    { id: `d${day}s1a`, label: 'Arrive early', time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You check cluster health dashboards before morning traffic spikes.' },
    { id: `d${day}s1b`, label: `Notify ${bossName} of a 5-minute delay`, time: 0, energy: 1, work: 0, late: 5, trust: { [bossId]: 3 },
      outcome: `${bossName} acknowledges your ping on the shift channel.` },
    { id: `d${day}s1c`, label: 'Clock in 20 minutes late', time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'Pager alerts are already scrolling across the wall screen when you arrive.' }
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
      clockIn(1, 'aris', 'Aris', 'Amber latency warnings glow on the ops monitor as lift doors cycle slowly. How do you arrive?'),
      { id: 'd1s2', type: 'task', room: 'openOffice', with: ['sage', 'darcy'],
        title: 'Memory leak trace',
        situation: 'Heap usage climbs across four services every hour. Sage suspects query locks while Darcy checks percentiles.',
        choices: [
          { id: 'd1s2a', label: 'Trace query lock contention with Sage and Darcy', time: 3, energy: 2, work: 4, late: 0, trust: { sage: 9, darcy: 5 },
            outcome: 'Sage isolates an unclosed cursor pool and Darcy charts the exact leak curve.' },
          { id: 'd1s2b', label: 'Pull quick latency percentiles with Darcy', time: 2, energy: 1, work: 3, late: 0, trust: { darcy: 7, sage: 4 },
            outcome: 'Darcy tags the two noisiest endpoints for midday triage.' },
          { id: 'd1s2c', label: 'Raise alert thresholds to quiet the board', time: 0, energy: 0, work: 0, late: 0, trust: { aris: -4 },
            outcome: 'The dashboard turns green artificially while memory keeps climbing underneath.' }
        ] },
      { id: 'd1s3', type: 'meeting', room: 'meetingRoom', with: ['kendall', 'aris', 'sage', 'blair'],
        title: 'Triage stand-up',
        situation: 'Kendall and Aris review memory leak hypotheses before midday traffic peaks.',
        choices: [
          { id: 'd1s3a', label: 'Present trace data prepared on time', time: 2, energy: 2, work: 1, late: 0, trust: { kendall: 6, aris: 5 },
            outcome: 'Your clean heap timeline focuses the room in five minutes flat.' },
          { id: 'd1s3b', label: 'Join 10 minutes late with graph snapshot', time: 1, energy: 1, work: 1, late: 10, trust: { kendall: 2, aris: 2 },
            outcome: 'Your graph helps confirm scope, though Aris notes the missed opening.' },
          { id: 'd1s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { kendall: -4, aris: -4 },
            outcome: 'Action items were already assigned while your chair sat empty.' }
        ] },
      { id: 'd1s4', type: 'task', room: 'breakRoom', with: ['blair', 'ellis'],
        title: 'Pager rotation handoff',
        situation: 'Blair looks exhausted after overnight pages, and Ellis offers to co-check staging scripts.',
        choices: [
          { id: 'd1s4a', label: 'Take noisy alert triage off Blair with Ellis', time: 3, energy: 3, work: 5, late: 0, trust: { blair: 8, ellis: 5, aris: 2 },
            outcome: 'Blair catches a real break while you and Ellis prune false-positive pages.' },
          { id: 'd1s4b', label: 'Update runbook notes with Blair', time: 2, energy: 2, work: 3, late: 0, trust: { blair: 7, ellis: 4 },
            outcome: 'Blair shares two undocumented recovery commands for the shift log.' },
          { id: 'd1s4c', label: 'Rest quietly in the corner', time: 0, energy: 0, work: 0, late: 0, trust: {},
            outcome: 'You save strength while Blair answers another burst of pages.' }
        ] },
      { id: 'd1s5', type: 'task', room: 'openOffice', with: ['kendall', 'ellis'],
        title: 'Staging memory patch',
        situation: 'Evening traffic approaches and Kendall wants mitigation live on the cluster.',
        choices: [
          { id: 'd1s5a', label: 'Ship full cursor-pool patch to production', time: 4, energy: 4, work: 7, late: 0, trust: { kendall: 7, ellis: 4 },
            outcome: 'Heap usage flattens cleanly across all four nodes before night shift.' },
          { id: 'd1s5b', label: 'Deploy safe connection throttle with Ellis', time: 2, energy: 2, work: 4, late: 0, trust: { aris: 5, ellis: 5, kendall: 2 },
            outcome: 'Ellis verifies rollback hooks and the throttle buys overnight breathing room.' },
          { id: 'd1s5c', label: 'Defer mitigation to tomorrow', time: 0, energy: 0, work: 0, late: 0, trust: { kendall: -6, aris: -3 },
            outcome: 'Overnight nodes run hot without a single safeguard applied.' }
        ] }
    ] },
    { slots: [
      clockIn(2, 'kendall', 'Kendall', 'Primary database failover alerts light up phones right in the lobby queue. How do you clock in?'),
      { id: 'd2s2', type: 'task', room: 'openOffice', with: ['blair', 'aris'],
        title: 'Ingress traffic shedding',
        situation: 'Peak daytime traffic is hammering a stalled primary node. Aris and Blair need immediate triage.',
        choices: [
          { id: 'd2s2a', label: 'Shed non-critical queues with Aris and Blair', time: 3, energy: 2, work: 5, late: 0, trust: { aris: 7, blair: 8 },
            outcome: 'Write pressure drops by half and core checkout requests stay alive.' },
          { id: 'd2s2b', label: 'Draft customer status-page notice for Kendall', time: 2, energy: 1, work: 3, late: 0, trust: { kendall: 6 },
            outcome: 'Kendall posts your clear incident bulletin before support lines flood.' },
          { id: 'd2s2c', label: 'Tail raw logs without touching traffic', time: 0, energy: 0, work: 0, late: 0, trust: { aris: -4, kendall: -3 },
            outcome: 'Error rates climb while you watch stack traces scroll past.' }
        ] },
      { id: 'd2s3', type: 'meeting', room: 'meetingRoom', with: ['kendall', 'aris', 'sage', 'darcy'],
        title: 'Outage war-room bridge',
        situation: 'Leadership convenes a tight fifteen-minute bridge to choose between replica promotion and degraded mode.',
        choices: [
          { id: 'd2s3a', label: 'Lead bridge with replication metrics on time', time: 2, energy: 2, work: 1, late: 0, trust: { kendall: 6, aris: 5, darcy: 4 },
            outcome: 'Your clear lag figures stop three competing theories immediately.' },
          { id: 'd2s3b', label: 'Join 10 minutes late with failover checklist', time: 1, energy: 1, work: 1, late: 10, trust: { aris: 3, kendall: 2 },
            outcome: 'Your checklist slots into the plan despite the late join.' },
          { id: 'd2s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { kendall: -5, aris: -4 },
            outcome: 'The bridge has already broken up and Kendall looks deeply unimpressed.' }
        ] },
      { id: 'd2s4', type: 'task', room: 'openOffice', with: ['sage', 'ellis'],
        title: 'Replica promotion dry-run',
        situation: 'Promoting replica B without checking sequence locks could corrupt recent writes.',
        choices: [
          { id: 'd2s4a', label: 'Dry-run replica sequence locks with Sage and Ellis', time: 3, energy: 3, work: 5, late: 0, trust: { sage: 9, ellis: 4 },
            outcome: 'Sage catches a sequence gap in staging that would have broken live promotion.' },
          { id: 'd2s4b', label: 'Stage rollback snapshots with Ellis', time: 2, energy: 2, work: 3, late: 0, trust: { ellis: 6, sage: 4 },
            outcome: 'Ellis verifies clean snapshot checksums in case failover aborts.' },
          { id: 'd2s4c', label: 'Skip dry-run to conserve energy', time: 0, energy: 0, work: 0, late: 0, trust: { sage: -3 },
            outcome: 'Replica B stays untested ahead of the afternoon cutover window.' }
        ] },
      { id: 'd2s5', type: 'task', room: 'managerOffice', with: ['kendall', 'aris', 'sage'],
        title: 'Production failover cutover',
        situation: 'Afternoon SLA breach is thirty minutes away and Kendall needs the cluster restored.',
        choices: [
          { id: 'd2s5a', label: 'Execute full production failover hotfix', time: 4, energy: 4, work: 8, late: 0, trust: { kendall: 8, aris: 4 },
            rule: { ifTrust: 'sage', below: 48, then: { kendall: -6, aris: -4 },
              note: 'Without Sage\'s lock review, a stale sequence ID briefly stalls writes during your live cutover.' },
            outcome: 'You cut traffic over to the promoted replica and close the outage bridge.' },
          { id: 'd2s5b', label: 'Hold cluster in safe read-only degraded mode', time: 2, energy: 2, work: 4, late: 0, trust: { aris: 6, sage: 5, kendall: 2 },
            outcome: 'Data integrity holds firm and Aris backs your disciplined call.' },
          { id: 'd2s5c', label: 'Escalate unpatched to external vendor support', time: 0, energy: 0, work: 0, late: 0, trust: { kendall: -7, aris: -4 },
            outcome: 'SLA timers breach while external support queues your ticket.' }
        ] }
    ] },
    { slots: [
      clockIn(3, 'aris', 'Aris', 'Quiet monitors greet postmortem day while tired engineers queue for lifts downstairs. How do you start?'),
      { id: 'd3s2', type: 'task', room: 'openOffice', with: ['darcy', 'blair'],
        title: 'Incident timeline reconstruction',
        situation: 'Postmortem accuracy depends on matching pager timestamps against traffic graphs.',
        choices: [
          { id: 'd3s2a', label: 'Reconstruct full minute-by-minute timeline with Blair and Darcy', time: 3, energy: 2, work: 5, late: 0, trust: { blair: 7, darcy: 6 },
            outcome: 'Every alert and deploy lines up cleanly on one shared chart.' },
          { id: 'd3s2b', label: 'Export summary uptime counters with Darcy', time: 2, energy: 1, work: 3, late: 0, trust: { darcy: 6 },
            outcome: 'Darcy generates top-level SLA impact numbers for the doc.' },
          { id: 'd3s2c', label: 'Leave early timeline gaps blank', time: 0, energy: 0, work: 0, late: 0, trust: { aris: -3 },
            outcome: 'Twenty crucial minutes of the outage remain unexplained.' }
        ] },
      { id: 'd3s3', type: 'meeting', room: 'meetingRoom', with: ['kendall', 'aris', 'blair', 'ellis'],
        title: 'Blameless postmortem review',
        situation: 'The team gathers to agree on root causes and preventative deploy checks.',
        choices: [
          { id: 'd3s3a', label: 'Walk through root-cause chain on time', time: 2, energy: 2, work: 1, late: 0, trust: { kendall: 6, aris: 6 },
            outcome: 'Your objective framing keeps discussion constructive and action-focused.' },
          { id: 'd3s3b', label: 'Join 10 minutes late with remediation list', time: 1, energy: 1, work: 1, late: 10, trust: { kendall: 2, aris: 3 },
            outcome: 'Your action items land well once you join the table.' },
          { id: 'd3s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { kendall: -4, aris: -5 },
            outcome: 'Remediation owners were chosen without you and Aris frowns.' }
        ] },
      { id: 'd3s4', type: 'task', room: 'breakRoom', with: ['ellis', 'sage'],
        title: 'Deploy guardrail pairing',
        situation: 'Ellis and Sage are sketching automated pre-deploy lock checks over afternoon tea.',
        choices: [
          { id: 'd3s4a', label: 'Code automated lock guardrails with Ellis and Sage', time: 3, energy: 3, work: 5, late: 0, trust: { ellis: 5, sage: 6 },
            outcome: 'Your CI check blocks unsafe cursor pools automatically before merge.' },
          { id: 'd3s4b', label: 'Write guardrail ticket specs with Ellis', time: 2, energy: 2, work: 3, late: 0, trust: { ellis: 6, aris: 3 },
            outcome: 'Scoped backlog tickets are ready for next sprint.' },
          { id: 'd3s4c', label: 'Skip guardrail prep', time: 0, energy: 0, work: 0, late: 0, trust: {},
            outcome: 'Pipeline rules remain manual for another week.' }
        ] },
      { id: 'd3s5', type: 'task', room: 'managerOffice', with: ['kendall', 'aris'],
        title: 'Postmortem publication',
        situation: 'Kendall needs the final postmortem and action plan published before weekly engineering review.',
        choices: [
          { id: 'd3s5a', label: 'Publish full postmortem and verified pipeline patch', time: 4, energy: 4, work: 8, late: 0, trust: { kendall: 8, aris: 6 },
            outcome: 'Leadership praises the thorough report and live CI safeguard.' },
          { id: 'd3s5b', label: 'Circulate condensed postmortem action list', time: 2, energy: 2, work: 5, late: 0, trust: { kendall: 4, aris: 5 },
            rule: { ifTrust: 'blair', below: 50, then: { aris: -5 },
              note: 'Because Blair never vetted your short summary, Aris spots missing on-call fatigue factors right away.' },
            outcome: 'You distribute a concise summary of outage follow-ups.' },
          { id: 'd3s5c', label: 'Paste raw chat transcript without analysis', time: 0, energy: 0, work: 0, late: 0, trust: { kendall: -7, aris: -5 },
            outcome: 'Unedited chat logs leave leadership with more questions than answers.' }
        ] }
    ] }
  ]
};
