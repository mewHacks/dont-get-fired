// Level 6: Two Hats. Manager + supervisor, three colleagues, four decisions a day including one meeting.

const clockIn = (day, bossId, bossName, situation) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Lobby clock-in',
  situation,
  choices: [
    { id: `d${day}s1a`, label: 'Arrive early', time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You step onto the dispatch floor before the first bay doors roll open.' },
    { id: `d${day}s1b`, label: `Notify ${bossName} of a 5-minute delay`, time: 0, energy: 1, work: 0, late: 5, trust: { [bossId]: 3 },
      outcome: `${bossName} notes your early heads-up and keeps bay allocation moving.` },
    { id: `d${day}s1c`, label: 'Clock in 20 minutes late', time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'Forklifts are already queuing by the time your badge scans in.' }
  ]
});

export default {
  id: 'level06',
  number: 6,
  title: 'Two Hats',
  summary: 'A throughput-driven manager and a safety-first floor supervisor pull every shift in opposite directions.',
  budgets: { time: 8, energy: 7 },
  workTarget: { intern: 9, freshGraduate: 11, experienced: 12 },
  rooms: ['lobby', 'openOffice', 'meetingRoom', 'managerOffice', 'breakRoom'],
  cast: [
    { id: 'jordan', name: 'Jordan', kind: 'boss', title: 'Operations Manager', startTrust: 55, home: 'managerOffice',
      style: 'Measured on daily outbound volume and rewards fast freight turnaround.' },
    { id: 'sidney', name: 'Sidney', kind: 'boss', title: 'Floor Supervisor', startTrust: 42, home: 'openOffice',
      style: 'Enforces dock safety checklists and penalises rushed loading shortcuts.' },
    { id: 'taylor', name: 'Taylor', kind: 'colleague', title: 'Manifest Planner', startTrust: 55, home: 'openOffice',
      style: 'Methodical scheduler who untangles overlapping bay assignments.' },
    { id: 'remy', name: 'Remy', kind: 'colleague', title: 'Cold-Chain Tech', startTrust: 45, home: 'openOffice',
      style: 'Monitors reefer telemetry and speaks up only when asked directly.' },
    { id: 'shay', name: 'Shay', kind: 'colleague', title: 'Dock Coordinator', startTrust: 60, home: 'openOffice',
      style: 'Keeps bay crews moving and trades favours during break-room breathers.' }
  ],
  days: [
    { slots: [
      clockIn(1, 'sidney', 'Sidney', 'Three delayed freight rigs idle outside the gate while the lobby queue stalls. How do you arrive?'),
      { id: 'd1s2', type: 'task', room: 'openOffice', with: ['sidney', 'taylor'],
        title: 'Morning dock bottleneck',
        situation: 'Three freight manifests overlap on Bay 2. Sidney wants a full safety walk while Jordan asks for fast slotting.',
        choices: [
          { id: 'd1s2a', label: 'Run a full bay safety walk with Sidney', time: 2, energy: 1, work: 3, late: 0, trust: { sidney: 10 },
            outcome: 'Sidney signs the bay sheet cleanly and notes your respect for floor protocol.' },
          { id: 'd1s2b', label: 'Resequence manifests fast with Taylor', time: 2, energy: 2, work: 4, late: 0, trust: { jordan: 5, taylor: 7, sidney: -2 },
            outcome: 'Taylor slots all three rigs quickly, though Sidney winces at the tight bay spacing.' },
          { id: 'd1s2c', label: 'Watch the dispatch board without acting', time: 0, energy: 0, work: 0, late: 0, trust: { sidney: -3, jordan: -3 },
            outcome: 'Drivers honk outside while Bay 2 stays deadlocked.' }
        ] },
      { id: 'd1s3', type: 'meeting', room: 'meetingRoom', with: ['jordan', 'sidney', 'taylor', 'shay'],
        title: 'Midday dispatch sync',
        situation: 'Jordan and Sidney meet to lock afternoon outbound targets and crew breaks.',
        choices: [
          { id: 'd1s3a', label: 'Present a balanced bay schedule on time', time: 2, energy: 2, work: 1, late: 0, trust: { jordan: 5, sidney: 5 },
            outcome: 'Both bosses accept your phased schedule without trading barbs.' },
          { id: 'd1s3b', label: 'Join 10 minutes late with bay counts', time: 1, energy: 1, work: 1, late: 10, trust: { jordan: 3, sidney: 2 },
            outcome: 'Your bay totals settle the count, though Sidney taps a watch face.' },
          { id: 'd1s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { jordan: -4, sidney: -4 },
            outcome: 'Bay assignments closed without your update and both bosses look irritated.' }
        ] },
      { id: 'd1s4', type: 'task', room: 'openOffice', with: ['jordan', 'shay'],
        title: 'Afternoon truck turnaround',
        situation: 'Evening cutoff approaches with three heavy trailers still waiting for clearance.',
        choices: [
          { id: 'd1s4a', label: 'Push all three trailers out at peak speed', time: 4, energy: 4, work: 7, late: 0, trust: { jordan: 9, sidney: -3 },
            outcome: 'All three rigs roll out before dusk; Jordan cheers while Sidney logs a rushed check.' },
          { id: 'd1s4b', label: 'Clear priority bays within safety caps with Shay', time: 2, energy: 2, work: 4, late: 0, trust: { sidney: 6, shay: 7, jordan: 2 },
            outcome: 'Shay keeps the crew steady and two priority trailers depart with spotless paperwork.' },
          { id: 'd1s4c', label: 'Hold remaining trailers overnight', time: 0, energy: 0, work: 0, late: 0, trust: { jordan: -6, sidney: -2 },
            outcome: 'Idle trailers clog the yard and Jordan marks a missed outbound target.' }
        ] }
    ] },
    { slots: [
      clockIn(2, 'jordan', 'Jordan', 'Reefer alarms chirp faintly from the yard as staff crowd the lobby readers. How do you clock in?'),
      { id: 'd2s2', type: 'task', room: 'breakRoom', with: ['remy', 'sidney'],
        title: 'Cold-chain sensor drift',
        situation: 'Telemetry on a perishable crate shows a two-degree drift. Remy has raw cooling graphs in the break room.',
        choices: [
          { id: 'd2s2a', label: 'Inspect cooling graphs with Remy and Sidney', time: 2, energy: 1, work: 3, late: 0, trust: { sidney: 9, remy: 10 },
            outcome: 'Remy pinpoints a faulty door seal and Sidney endorses your containment plan.' },
          { id: 'd2s2b', label: 'Draft a quick temperature variance memo', time: 2, energy: 2, work: 4, late: 0, trust: { jordan: 6, sidney: -3 },
            outcome: 'Jordan likes keeping the crate moving, while Sidney doubts the seal check.' },
          { id: 'd2s2c', label: 'Ignore minor sensor drift until noon', time: 0, energy: 0, work: 0, late: 0, trust: { sidney: -4 },
            outcome: 'The warning light keeps blinking across the telemetry console.' }
        ] },
      { id: 'd2s3', type: 'meeting', room: 'meetingRoom', with: ['jordan', 'sidney', 'remy', 'taylor'],
        title: 'Cold-chain routing review',
        situation: 'Jordan wants a fast highway reroute on the perishable load before afternoon sun hits the yard.',
        choices: [
          { id: 'd2s3a', label: 'Pitch an express reroute from the start', time: 2, energy: 2, work: 1, late: 0, trust: { jordan: 8, sidney: 3 },
            rule: { ifTrust: 'sidney', below: 50, then: { jordan: -6 },
              note: 'Sidney interrupts to flag unverified seal checks, making your express pitch wobble before Jordan.' },
            outcome: 'You lay out express transit timings for the perishable consignment.' },
          { id: 'd2s3b', label: 'Join 10 minutes late with a containment option', time: 1, energy: 1, work: 1, late: 10, trust: { sidney: 4, jordan: 2 },
            outcome: 'Your staged transfer option keeps both safety and schedule alive.' },
          { id: 'd2s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { jordan: -4, sidney: -4 },
            outcome: 'Routing locked while you were absent and nobody is pleased.' }
        ] },
      { id: 'd2s4', type: 'task', room: 'openOffice', with: ['taylor', 'remy'],
        title: 'Perishable load dispatch',
        situation: 'The replacement chiller trailer backs into Bay 4 with two hours left on the clock.',
        choices: [
          { id: 'd2s4a', label: 'Repack and dispatch the entire perishable load', time: 4, energy: 4, work: 8, late: 0, trust: { jordan: 8, taylor: 4 },
            outcome: 'Every pallet transfers cleanly into the cold trailer before cutoff.' },
          { id: 'd2s4b', label: 'Isolate suspect pallets carefully with Remy', time: 2, energy: 2, work: 5, late: 0, trust: { remy: 8, sidney: 6 },
            outcome: 'Remy logs clean core temperatures and safe pallets clear inspection.' },
          { id: 'd2s4c', label: 'Park the trailer uninspected overnight', time: 0, energy: 0, work: 0, late: 0, trust: { jordan: -6, sidney: -4 },
            outcome: 'Both bosses stare at the stranded chiller unit at shift end.' }
        ] }
    ] },
    { slots: [
      clockIn(3, 'sidney', 'Sidney', 'Carrier contract scorecards sit on every desk this morning as rain slows the doors. How do you start?'),
      { id: 'd3s2', type: 'task', room: 'openOffice', with: ['taylor', 'shay'],
        title: 'Scorecard reconciliation',
        situation: 'Volume spreadsheets and safety incident logs tell different stories on the lead carrier.',
        choices: [
          { id: 'd3s2a', label: 'Reconcile volume and safety tables with Taylor', time: 2, energy: 2, work: 4, late: 0, trust: { taylor: 9, sidney: 5 },
            outcome: 'Taylor aligns every delayed rig against documented bay holds.' },
          { id: 'd3s2b', label: 'Gather quick crew observations with Shay', time: 1, energy: 1, work: 2, late: 0, trust: { shay: 7, jordan: 3 },
            outcome: 'Shay summarises which carrier drivers actually arrive load-ready.' },
          { id: 'd3s2c', label: 'Copy raw logs without checking totals', time: 0, energy: 0, work: 0, late: 0, trust: { jordan: -3, sidney: -3 },
            outcome: 'Contradictory columns sit side by side in your draft.' }
        ] },
      { id: 'd3s3', type: 'meeting', room: 'meetingRoom', with: ['jordan', 'sidney', 'taylor', 'remy'],
        title: 'Carrier review stand-up',
        situation: 'Jordan and Sidney debate whether to expand or restrict the primary carrier contract.',
        choices: [
          { id: 'd3s3a', label: 'Lead carrier review prepared on time', time: 2, energy: 2, work: 1, late: 0, trust: { jordan: 5, sidney: 5 },
            outcome: 'Your side-by-side metrics anchor a calm discussion between both bosses.' },
          { id: 'd3s3b', label: 'Join 10 minutes late with summary sheet', time: 1, energy: 1, work: 1, late: 10, trust: { jordan: 2, sidney: 3 },
            outcome: 'Your one-page summary helps bridge the gap despite the late start.' },
          { id: 'd3s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { jordan: -5, sidney: -4 },
            outcome: 'You walk in after both bosses have hardened into opposite camps.' }
        ] },
      { id: 'd3s4', type: 'task', room: 'managerOffice', with: ['jordan', 'sidney'],
        title: 'Final carrier recommendation',
        situation: 'Procurement needs one signed carrier recommendation from the office before five.',
        choices: [
          { id: 'd3s4a', label: 'Deliver high-volume expansion brief with safety tiers', time: 4, energy: 4, work: 8, late: 0, trust: { jordan: 9, sidney: 3 },
            outcome: 'Jordan signs the volume targets while Sidney accepts the staged compliance gates.' },
          { id: 'd3s4b', label: 'File cautious safety-hold renewal brief', time: 2, energy: 2, work: 5, late: 0, trust: { sidney: 8, jordan: 3 },
            rule: { ifTrust: 'jordan', below: 50, then: { jordan: -5 },
              note: 'With Jordan already doubtful of your pace, the cautious hold looks like an excuse to throttle volume.' },
            outcome: 'Sidney backs your strict renewal terms while Jordan eyes the volume cap.' },
          { id: 'd3s4c', label: 'Submit an incomplete carrier scorecard', time: 0, energy: 0, work: 0, late: 0, trust: { jordan: -7, sidney: -5 },
            outcome: 'Procurement rejects the blank sections and neither boss defends it.' }
        ] }
    ] }
  ]
};
