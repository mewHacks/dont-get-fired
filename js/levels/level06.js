// Level 6: Two Hats. Manager + supervisor, three colleagues, four decisions a day including one meeting.

const line = (who, text) => ({ who, text });

const clockIn = (day, bossId, bossName, situation, scene, replies) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Lobby clock-in',
  situation, scene,
  choices: [
    { id: `d${day}s1a`, label: 'Arrive early', time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You step onto the dispatch floor before the first bay doors roll open.', reply: replies[0] },
    { id: `d${day}s1b`, label: `Notify ${bossName} of a 5-minute delay`, time: 0, energy: 1, work: 0, late: 5, trust: { [bossId]: 3 },
      outcome: `${bossName} notes your early heads-up and keeps bay allocation moving.`, reply: replies[1] },
    { id: `d${day}s1c`, label: 'Clock in 20 minutes late', time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'Forklifts are already queuing by the time your badge scans in.', reply: replies[2] }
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
      clockIn(1, 'sidney', 'Sidney', 'Three delayed freight rigs idle outside the gate while the lobby queue stalls. How do you arrive?', [
        line('narrator', 'Day one at the depot. Three freight rigs are idling outside while the lobby queue crawls.'),
        line('sidney', 'Three manifests are stacked on Bay 2. I want a full safety walk before we slot anything.'),
        line('you', 'The walk and the evening cutoff cannot both wait on me.')
      ], [
        [line('narrator', 'You reach Bay 2 before the first rig doors open, with time for the full walk.')],
        [line('you', 'The gate queue is slow. I will be five minutes behind.'),
          line('sidney', 'Noted. Your bay sheet stays open while allocation keeps moving.')],
        [line('narrator', 'You join the queue silently. The forklifts are already working when your badge scans.')]
      ]),
      { id: 'd1s2', type: 'task', room: 'openOffice', with: ['sidney', 'taylor'],
        title: 'Morning dock bottleneck',
        situation: 'Three freight manifests overlap on Bay 2. Sidney wants a full safety walk while Jordan asks for fast slotting.',
        scene: [
          line('sidney', 'All three manifests are on Bay 2. We walk the bay before we chase speed.'),
          line('taylor', 'I can resequence the slots if Sidney signs the bay sheet first.'),
          line('you', 'One path now, or two arguments later.')
        ],
        choices: [
          { id: 'd1s2a', label: 'Run a full bay safety walk with Sidney', time: 2, energy: 1, work: 3, late: 0, trust: { sidney: 10 },
            outcome: 'Sidney signs the bay sheet cleanly and notes your respect for floor protocol.',
            reply: [line('sidney', 'Clean walk, signed. That is the order I wanted.')] },
          { id: 'd1s2b', label: 'Resequence manifests fast with Taylor', time: 2, energy: 2, work: 4, late: 0, trust: { jordan: 5, taylor: 7, sidney: -2 },
            outcome: 'Taylor slots all three rigs quickly, though Sidney winces at the tight bay spacing.',
            reply: [line('taylor', 'Slots are set. The rigs move faster now.'),
              line('sidney', 'The spacing is tight. I am logging it.')] },
          { id: 'd1s2c', label: 'Watch the dispatch board without acting', time: 0, energy: 0, work: 0, late: 0, trust: { sidney: -3, jordan: -3 },
            outcome: 'Drivers honk outside while Bay 2 stays deadlocked.',
            reply: [line('taylor', 'The board has not changed. Neither has the deadlock.')] }
        ] },
      { id: 'd1s3', type: 'meeting', room: 'meetingRoom', with: ['jordan', 'sidney', 'taylor', 'shay'],
        title: 'Midday dispatch sync',
        situation: 'Jordan and Sidney meet to lock afternoon outbound targets and crew breaks.',
        scene: [
          line('jordan', 'The afternoon targets need locking. I want outbound volume moving by dusk.'),
          line('sidney', 'And I want crew breaks and bay checks kept intact.'),
          line('you', 'One schedule has to carry both sides.')
        ],
        choices: [
          { id: 'd1s3a', label: 'Present a balanced bay schedule on time', time: 2, energy: 2, work: 1, late: 0, trust: { jordan: 5, sidney: 5 },
            outcome: 'Both bosses accept your phased schedule without trading barbs.',
            reply: [line('jordan', 'Phased and on time. That is what the afternoon needs.'),
              line('sidney', 'The checks stay in. I can work with that.')] },
          { id: 'd1s3b', label: 'Join 10 minutes late with bay counts', time: 1, energy: 1, work: 1, late: 10, trust: { jordan: 3, sidney: 2 },
            outcome: 'Your bay totals settle the count, though Sidney taps a watch face.',
            reply: [line('jordan', 'The counts help. Bring the next update sooner.'),
              line('sidney', 'Totals are fine. The late start is noted.')] },
          { id: 'd1s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { jordan: -4, sidney: -4 },
            outcome: 'Bay assignments closed without your update and both bosses look irritated.',
            reply: [line('jordan', 'The assignments closed without you. We will manage the gap.'),
              line('sidney', 'Twenty-five minutes. Do not make it a habit.')] }
        ] },
      { id: 'd1s4', type: 'task', room: 'openOffice', with: ['jordan', 'shay'],
        title: 'Afternoon truck turnaround',
        situation: 'Evening cutoff approaches with three heavy trailers still waiting for clearance.',
        scene: [
          line('jordan', 'Three trailers are still waiting. I need them out before the cutoff.'),
          line('shay', 'I can keep the crew moving, but the bay checks cannot be rushed.'),
          line('you', 'Speed and clean clearance pull in different directions.')
        ],
        choices: [
          { id: 'd1s4a', label: 'Push all three trailers out at peak speed', time: 4, energy: 4, work: 7, late: 0, trust: { jordan: 9, sidney: -3 },
            outcome: 'All three rigs roll out before dusk; Jordan cheers while Sidney logs a rushed check.',
            reply: [line('shay', 'All three are clear. The crew is spent.'),
              line('jordan', 'Three rigs before dusk. That is the volume I needed.')] },
          { id: 'd1s4b', label: 'Clear priority bays within safety caps with Shay', time: 2, energy: 2, work: 4, late: 0, trust: { sidney: 6, shay: 7, jordan: 2 },
            outcome: 'Shay keeps the crew steady and two priority trailers depart with spotless paperwork.',
            reply: [line('shay', 'Priority bays are clear and the checks stayed clean.'),
              line('jordan', 'Two rigs moving. I can work with that.')] },
          { id: 'd1s4c', label: 'Hold remaining trailers overnight', time: 0, energy: 0, work: 0, late: 0, trust: { jordan: -6, sidney: -2 },
            outcome: 'Idle trailers clog the yard and Jordan marks a missed outbound target.',
            reply: [line('jordan', 'They stay overnight. That is a missed outbound target.')] }
        ] }
    ] },
    { slots: [
      clockIn(2, 'jordan', 'Jordan', 'Reefer alarms chirp faintly from the yard as staff crowd the lobby readers. How do you clock in?', [
        line('narrator', 'Day two. Reefer alarms are chirping from the yard as the lobby readers fill.'),
        line('jordan', 'The cold load cannot sit. Check the seals before we rush anything.'),
        line('you', 'Remy has the graphs, and Sidney still wants the floor checked.')
      ], [
        [line('narrator', 'You reach the dispatch floor before the bay doors open, with time to check the first graphs.')],
        [line('you', 'The readers are crowded. I am five minutes behind.'),
          line('jordan', 'Thanks for the warning. The load plan can wait five minutes.')],
        [line('narrator', 'You wait in line without sending word. The alarm keeps chirping as you scan in.')]
      ]),
      { id: 'd2s2', type: 'task', room: 'breakRoom', with: ['remy', 'sidney'],
        title: 'Cold-chain sensor drift',
        situation: 'Telemetry on a perishable crate shows a two-degree drift. Remy has raw cooling graphs in the break room.',
        scene: [
          line('remy', 'The crate is two degrees high. I pulled the cooling graphs before they changed.'),
          line('sidney', 'A drift is a warning. We inspect before we decide what moves.'),
          line('you', 'The graphs are here, but the cutoff is still coming.')
        ],
        choices: [
          { id: 'd2s2a', label: 'Inspect cooling graphs with Remy and Sidney', time: 2, energy: 1, work: 3, late: 0, trust: { sidney: 9, remy: 10 },
            outcome: 'Remy pinpoints a faulty door seal and Sidney endorses your containment plan.',
            reply: [line('remy', 'There is the seal fault. The graphs line up.'),
              line('sidney', 'Containment first. Good, we check before we move it.')] },
          { id: 'd2s2b', label: 'Draft a quick temperature variance memo', time: 2, energy: 2, work: 4, late: 0, trust: { jordan: 6, sidney: -3 },
            outcome: 'Jordan likes keeping the crate moving, while Sidney doubts the seal check.',
            reply: [line('jordan', 'The memo keeps the crate moving. That is useful.'),
              line('sidney', 'The seal check is still missing. I noted the doubt.')] },
          { id: 'd2s2c', label: 'Ignore minor sensor drift until noon', time: 0, energy: 0, work: 0, late: 0, trust: { sidney: -4 },
            outcome: 'The warning light keeps blinking across the telemetry console.',
            reply: [line('sidney', 'It is still drifting. The warning light stays on.')] }
        ] },
      { id: 'd2s3', type: 'meeting', room: 'meetingRoom', with: ['jordan', 'sidney', 'remy', 'taylor'],
        title: 'Cold-chain routing review',
        situation: 'Jordan wants a fast highway reroute on the perishable load before afternoon sun hits the yard.',
        scene: [
          line('jordan', 'The load needs a highway reroute before the afternoon sun hits the yard.'),
          line('remy', 'The seals are the weak point. I have the telemetry if anyone checks.'),
          line('sidney', 'Speed is fine only if the cold chain stays contained.'),
          line('you', 'We need one route that does not trade away the seal checks.')
        ],
        choices: [
          { id: 'd2s3a', label: 'Pitch an express reroute from the start', time: 2, energy: 2, work: 1, late: 0, trust: { jordan: 8, sidney: 3 },
            rule: { ifTrust: 'sidney', below: 50, then: { jordan: -6 },
              note: 'Sidney interrupts to flag unverified seal checks, making your express pitch wobble before Jordan.' },
            outcome: 'You lay out express transit timings for the perishable consignment.',
            reply: [line('remy', 'The seal checks must stay in the plan.'),
              line('jordan', 'Express timings are on the table. I am listening.')] },
          { id: 'd2s3b', label: 'Join 10 minutes late with a containment option', time: 1, energy: 1, work: 1, late: 10, trust: { sidney: 4, jordan: 2 },
            outcome: 'Your staged transfer option keeps both safety and schedule alive.',
            reply: [line('sidney', 'The staged transfer keeps the seal option alive.'),
              line('jordan', 'Late, but useful. The schedule can hold.')] },
          { id: 'd2s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { jordan: -4, sidney: -4 },
            outcome: 'Routing locked while you were absent and nobody is pleased.',
            reply: [line('jordan', 'Routing locked without us. That costs us time.'),
              line('sidney', 'Twenty-five minutes. The seal checks waited for no one.')] }
        ] },
      { id: 'd2s4', type: 'task', room: 'openOffice', with: ['taylor', 'remy'],
        title: 'Perishable load dispatch',
        situation: 'The replacement chiller trailer backs into Bay 4 with two hours left on the clock.',
        scene: [
          line('remy', 'The replacement chiller is backing into Bay 4. Two hours left.'),
          line('taylor', 'I can pack the whole load, or isolate the suspect pallets first.'),
          line('you', 'Two hours for either the whole load or the clean part.')
        ],
        choices: [
          { id: 'd2s4a', label: 'Repack and dispatch the entire perishable load', time: 4, energy: 4, work: 8, late: 0, trust: { jordan: 8, taylor: 4 },
            outcome: 'Every pallet transfers cleanly into the cold trailer before cutoff.',
            reply: [line('taylor', 'Every pallet is in the cold trailer before cutoff.'),
              line('jordan', 'The whole load moved. That is the dispatch we needed.')] },
          { id: 'd2s4b', label: 'Isolate suspect pallets carefully with Remy', time: 2, energy: 2, work: 5, late: 0, trust: { remy: 8, sidney: 6 },
            outcome: 'Remy logs clean core temperatures and safe pallets clear inspection.',
            reply: [line('remy', 'Clean cores are logged. The suspect pallets are isolated.'),
              line('sidney', 'Inspection kept the safe part moving. Good work.')] },
          { id: 'd2s4c', label: 'Park the trailer uninspected overnight', time: 0, energy: 0, work: 0, late: 0, trust: { jordan: -6, sidney: -4 },
            outcome: 'Both bosses stare at the stranded chiller unit at shift end.',
            reply: [line('jordan', 'It stays parked. That is a missed dispatch.')] }
        ] }
    ] },
    { slots: [
      clockIn(3, 'sidney', 'Sidney', 'Carrier contract scorecards sit on every desk this morning as rain slows the doors. How do you start?', [
        line('narrator', 'Day three. Rain slows the lobby doors, and carrier scorecards sit on every desk.'),
        line('sidney', 'Procurement wants one recommendation before five. Do not hand them guesswork.'),
        line('you', 'The scorecards need matching before they become a decision.')
      ], [
        [line('narrator', 'You reach the floor before the first bay doors open, scorecards in hand.')],
        [line('you', 'The rain has the queue slow. I am five minutes behind.'),
          line('sidney', 'Thanks for saying so. The recommendation slot stays open.')],
        [line('narrator', 'You scan in twenty minutes late without a message. The scorecards are already on desks.')]
      ]),
      { id: 'd3s2', type: 'task', room: 'openOffice', with: ['taylor', 'shay'],
        title: 'Scorecard reconciliation',
        situation: 'Volume spreadsheets and safety incident logs tell different stories on the lead carrier.',
        scene: [
          line('taylor', 'The volume sheet and the incident log tell different stories.'),
          line('shay', 'The crews know which drivers arrived load-ready. I can gather that quickly.'),
          line('you', 'One story has to hold before procurement sees it.')
        ],
        choices: [
          { id: 'd3s2a', label: 'Reconcile volume and safety tables with Taylor', time: 2, energy: 2, work: 4, late: 0, trust: { taylor: 9, sidney: 5 },
            outcome: 'Taylor aligns every delayed rig against documented bay holds.',
            reply: [line('taylor', 'Every delayed rig now matches the bay holds.')] },
          { id: 'd3s2b', label: 'Gather quick crew observations with Shay', time: 1, energy: 1, work: 2, late: 0, trust: { shay: 7, jordan: 3 },
            outcome: 'Shay summarises which carrier drivers actually arrive load-ready.',
            reply: [line('shay', 'These are the drivers who actually arrived load-ready.'),
              line('jordan', 'Good. The crew notes give us something solid.')] },
          { id: 'd3s2c', label: 'Copy raw logs without checking totals', time: 0, energy: 0, work: 0, late: 0, trust: { jordan: -3, sidney: -3 },
            outcome: 'Contradictory columns sit side by side in your draft.',
            reply: [line('taylor', 'The totals still do not match. The draft is no cleaner.')] }
        ] },
      { id: 'd3s3', type: 'meeting', room: 'meetingRoom', with: ['jordan', 'sidney', 'taylor', 'remy'],
        title: 'Carrier review stand-up',
        situation: 'Jordan and Sidney debate whether to expand or restrict the primary carrier contract.',
        scene: [
          line('jordan', 'The review needs volume. Procurement wants the carrier expanded.'),
          line('sidney', 'And the incident pattern says we restrict it until the checks are clean.'),
          line('taylor', 'The reconciled tables are ready if the review needs them.'),
          line('you', 'One recommendation will carry both the volume and the risk.')
        ],
        choices: [
          { id: 'd3s3a', label: 'Lead carrier review prepared on time', time: 2, energy: 2, work: 1, late: 0, trust: { jordan: 5, sidney: 5 },
            outcome: 'Your side-by-side metrics anchor a calm discussion between both bosses.',
            reply: [line('jordan', 'Prepared and on time. That keeps the room calm.'),
              line('sidney', 'The risk side is on the page too. Good.')] },
          { id: 'd3s3b', label: 'Join 10 minutes late with summary sheet', time: 1, energy: 1, work: 1, late: 10, trust: { jordan: 2, sidney: 3 },
            outcome: 'Your one-page summary helps bridge the gap despite the late start.',
            reply: [line('sidney', 'The summary sheet helps despite the late start.'),
              line('jordan', 'It bridges the gap. Bring the next one sooner.')] },
          { id: 'd3s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { jordan: -5, sidney: -4 },
            outcome: 'You walk in after both bosses have hardened into opposite camps.',
            reply: [line('jordan', 'We have already hardened the camps. You are late.'),
              line('sidney', 'The review moved on without your update.')] }
        ] },
      { id: 'd3s4', type: 'task', room: 'managerOffice', with: ['jordan', 'sidney'],
        title: 'Final carrier recommendation',
        situation: 'Procurement needs one signed carrier recommendation from the office before five.',
        scene: [
          line('jordan', 'Procurement needs one signed recommendation before five.'),
          line('sidney', 'And it cannot hide the safety pattern behind the volume.'),
          line('you', 'One page has to carry the decision.')
        ],
        choices: [
          { id: 'd3s4a', label: 'Deliver high-volume expansion brief with safety tiers', time: 4, energy: 4, work: 8, late: 0, trust: { jordan: 9, sidney: 3 },
            outcome: 'Jordan signs the volume targets while Sidney accepts the staged compliance gates.',
            reply: [line('jordan', 'Volume targets signed. The tiers are on the page.'),
              line('sidney', 'I accept the staged gates. That is workable.')] },
          { id: 'd3s4b', label: 'File cautious safety-hold renewal brief', time: 2, energy: 2, work: 5, late: 0, trust: { sidney: 8, jordan: 3 },
            rule: { ifTrust: 'jordan', below: 50, then: { jordan: -5 },
              note: 'With Jordan already doubtful of your pace, the cautious hold looks like an excuse to throttle volume.' },
            outcome: 'Sidney backs your strict renewal terms while Jordan eyes the volume cap.',
            reply: [line('sidney', 'The strict holds are on the page. I back them.'),
              line('jordan', 'The cap is noted. I am watching the pace.')] },
          { id: 'd3s4c', label: 'Submit an incomplete carrier scorecard', time: 0, energy: 0, work: 0, late: 0, trust: { jordan: -7, sidney: -5 },
            outcome: 'Procurement rejects the blank sections and neither boss defends it.',
            reply: [line('jordan', 'Those blanks are not a recommendation.'),
              line('sidney', 'Procurement is right to reject it.')] }
        ] }
    ] }
  ]
};
