// Level 9: Three Layers Up. Director + manager + supervisor, five colleagues, five decisions a day including two meetings.

const line = (who, text) => ({ who, text });

// Same costs every morning; the story and the wording change per day.
const clockIn = (day, bossId, bossName, situation, scene, replies) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Lobby clock-in',
  situation, scene,
  choices: [
    { id: `d${day}s1a`, label: 'Arrive early', time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You open regional workbooks before the finance floor fills up.', reply: replies[0] },
    { id: `d${day}s1b`, label: `Notify ${bossName} of a 5-minute delay`, time: 0, energy: 1, work: 0, late: 5, trust: { [bossId]: 3 },
      outcome: `${bossName} notes your heads-up ahead of morning ledger checks.`, reply: replies[1] },
    { id: `d${day}s1c`, label: 'Clock in 20 minutes late', time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'Shared spreadsheets already show three active cursors when you log on.', reply: replies[2] }
  ]
});

export default {
  id: 'level09',
  number: 9,
  title: 'Three Layers Up',
  summary: 'A director, a manager and a supervisor watch every forecast across a reorganising finance floor.',
  budgets: { time: 10, energy: 9 },
  workTarget: { intern: 11, freshGraduate: 13, experienced: 14 },
  rooms: ['lobby', 'openOffice', 'meetingRoom', 'managerOffice', 'breakRoom', 'boardRoom', 'directorOffice'],
  cast: [
    { id: 'arden', name: 'Arden', kind: 'boss', title: 'Finance Director', startTrust: 50, home: 'directorOffice',
      style: 'Focuses on board-level narrative and punishes messy internal politics reaching the top office.' },
    { id: 'lennox', name: 'Lennox', kind: 'boss', title: 'Ledger Manager', startTrust: 52, home: 'managerOffice',
      style: 'Protective of unit boundaries; expects every upward deck to clear the manager office first.' },
    { id: 'valen', name: 'Valen', kind: 'boss', title: 'Audit Supervisor', startTrust: 40, home: 'openOffice',
      style: 'Demands footnote proof on every restated line before signing off.' },
    { id: 'harper', name: 'Harper', kind: 'colleague', title: 'Regional Analyst', startTrust: 48, home: 'openOffice',
      style: 'Owns three regional sheets and shares clean rollups when paired.' },
    { id: 'sloane', name: 'Sloane', kind: 'colleague', title: 'Tax Specialist', startTrust: 44, home: 'openOffice',
      style: 'Quiet authority on statutory adjustments under the new fiscal rule.' },
    { id: 'briar', name: 'Briar', kind: 'colleague', title: 'Cost Modeller', startTrust: 58, home: 'openOffice',
      style: 'Fast spreadsheet builder who helps stress-test margin scenarios.' },
    { id: 'greer', name: 'Greer', kind: 'colleague', title: 'Consolidation Clerk', startTrust: 52, home: 'openOffice',
      style: 'Tracks version control across shared workbooks.' },
    { id: 'tatum', name: 'Tatum', kind: 'colleague', title: 'Risk Reviewer', startTrust: 38, home: 'openOffice',
      style: 'Sceptical checker who spots optimistic assumptions quickly.' }
  ],
  days: [
    { slots: [
      clockIn(1, 'lennox', 'Lennox', 'New fiscal restatement memos wait on every printer while the lift queue drags. How do you arrive?', [
        line('narrator', 'Day one of the restatement. It is 8:53 and the lift queue crawls past the memo printers.'),
        line('lennox', 'Morning. Five regional ledgers need restating today. I want clean numbers before the sync.'),
        line('you', 'The queue is slow and the memos are everywhere. How do I start?')
      ], [
        [line('narrator', 'You beat the queue to the floor and open the regional workbooks before nine.')],
        [line('you', 'The lift queue is bad. I will be five minutes.'),
         line('lennox', 'Noted. The ledger checks keep until you are up.')],
        [line('narrator', 'You log on at 9:20. Three cursors are already moving in the shared sheets.')]
      ]),
      { id: 'd1s2', type: 'task', room: 'openOffice', with: ['valen', 'harper', 'sloane'],
        title: 'Regional tax reconciliation',
        situation: 'Five regional ledgers need restating under updated tax rules. Valen, Harper and Sloane are splitting the tabs.',
        scene: [
          line('valen', 'New fiscal rules hit every tax footnote. Nothing gets signed until the proof ties out.'),
          line('harper', 'I have three regional sheets open. Sloane carries the statutory adjustments.'),
          line('sloane', 'The adjustments are quiet but strict. Follow them and the tabs hold.'),
          line('you', 'Five ledgers, one morning. Where do we start?')
        ],
        choices: [
          { id: 'd1s2a', label: 'Reconcile tax footnotes with Valen, Harper and Sloane', time: 3, energy: 3, work: 5, late: 0, trust: { valen: 9, sloane: 8, harper: 6 },
            outcome: 'Every regional tax line ties out to statutory proof and Valen initials the tab.',
            reply: [line('valen', 'Every tax line ties to statutory proof. That is how the tab gets initialled.')] },
          { id: 'd1s2b', label: 'Merge regional rollups fast with Harper and Sloane', time: 2, energy: 2, work: 4, late: 0, trust: { harper: 6, sloane: 5, lennox: 3 },
            outcome: 'Top-line totals merge cleanly ahead of midday sync.',
            reply: [line('harper', 'Rollups merged, top lines clean before the midday sync.'),
              line('sloane', 'Tax notes attached. The totals hold.')] },
          { id: 'd1s2c', label: 'Carry forward unadjusted totals', time: 0, energy: 0, work: 0, late: 0, trust: { valen: -4 },
            outcome: 'Old tax assumptions remain untouched in the draft workbook.',
            reply: [line('valen', 'Unadjusted totals on my desk. That is not a restatement.')] }
        ] },
      { id: 'd1s3', type: 'meeting', room: 'meetingRoom', with: ['lennox', 'valen', 'greer', 'tatum'],
        title: 'Unit audit sync',
        situation: 'Lennox and Valen review ledger version control before presenting scope to Director Arden.',
        scene: [
          line('lennox', 'We review version control before scope goes to Director Arden. Every line must be traceable.'),
          line('valen', 'And every restated line needs footnote proof. No exceptions.'),
          line('greer', 'The version log is open. I keep the master file straight.'),
          line('you', 'Walk it through clean, or let the actions close without us.')
        ],
        choices: [
          { id: 'd1s3a', label: 'Walk through version controls on time', time: 2, energy: 2, work: 1, late: 0, trust: { lennox: 5, valen: 5, greer: 4 },
            outcome: 'Your clean version log satisfies both Lennox and Valen.',
            reply: [line('lennox', 'Clean log, clean unit. That is what goes upstairs.')] },
          { id: 'd1s3b', label: 'Join 10 minutes late with variance list', time: 1, energy: 1, work: 1, late: 10, trust: { lennox: 2, valen: 2 },
            outcome: 'Your variance list covers key lines despite the late join.',
            reply: [line('valen', 'Ten minutes late, but the variance list covers the key lines.')] },
          { id: 'd1s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { lennox: -4, valen: -4 },
            outcome: 'Unit actions closed before you sat down.',
            reply: [line('lennox', 'You missed the version walk. The actions closed without you.')] }
        ] },
      { id: 'd1s4', type: 'meeting', room: 'boardRoom', with: ['arden', 'lennox', 'briar'],
        title: 'Steering scope briefing',
        situation: 'Director Arden enters the boardroom expecting a crisp summary of restatement exposure.',
        scene: [
          line('arden', 'I expect a crisp summary of restatement exposure. The board will ask one question: what changed.'),
          line('lennox', 'The unit numbers are ready, if we present them straight.'),
          line('briar', 'I have the margin chart if you need a visual.'),
          line('you', 'Arden wants the narrative tight. We hand it over clean.')
        ],
        choices: [
          { id: 'd1s4a', label: 'Present exposure summary prepared on time', time: 2, energy: 2, work: 1, late: 0, trust: { arden: 5, lennox: 4, briar: 4 },
            outcome: 'Arden appreciates the tight framing and Lennox backs your timeline.',
            reply: [line('arden', 'Tight framing. That is the story I take upstairs.')] },
          { id: 'd1s4b', label: 'Join 10 minutes late with Briar\'s margin chart', time: 1, energy: 1, work: 1, late: 10, trust: { arden: 2, briar: 3 },
            outcome: 'Briar\'s margin chart lands well, though Arden notes the late arrival.',
            reply: [line('briar', 'The margin chart landed. Arden noted the late start, though.')] },
          { id: 'd1s4c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { arden: -5, lennox: -3 },
            outcome: 'Arden has already moved to the final slide when you enter.',
            reply: [line('arden', 'You joined on the final slide. That is not how we brief the board.')] }
        ] },
      { id: 'd1s5', type: 'task', room: 'openOffice', with: ['lennox', 'briar', 'greer'],
        title: 'Restated workbook lock',
        situation: 'Day one closes with five regional sheets needing consolidation into the master ledger.',
        scene: [
          line('lennox', 'Day one closes with five regional sheets. The master ledger locks tonight, balanced or flagged.'),
          line('briar', 'I can build the consolidation fast if you feed me the regions.'),
          line('greer', 'The master file is open. Version history is clean so far.'),
          line('you', 'Lock it complete, lock it partial, or leave it red overnight.')
        ],
        choices: [
          { id: 'd1s5a', label: 'Deliver full restated master workbook', time: 4, energy: 4, work: 7, late: 0, trust: { lennox: 6, briar: 5, greer: 5 },
            outcome: 'All five regions balance to the cent inside Greer\'s master file.',
            reply: [line('greer', 'All five regions balance to the cent. Master file locked.')] },
          { id: 'd1s5b', label: 'Submit core schedules with Greer and Briar', time: 2, energy: 2, work: 4, late: 0, trust: { greer: 6, briar: 5, lennox: 3 },
            outcome: 'Primary schedules lock cleanly with secondary tabs queued for morning.',
            reply: [line('briar', 'Core schedules in, secondary tabs queued. Clean enough to lock.')] },
          { id: 'd1s5c', label: 'Flag open variances and log off', time: 0, energy: 0, work: 0, late: 0, trust: { lennox: -6, valen: -3 },
            outcome: 'Unbalanced regional totals sit red in the master file overnight.',
            reply: [line('lennox', 'Red variances overnight. That is how morning starts badly.')] }
        ] }
    ] },
    { slots: [
      clockIn(2, 'valen', 'Valen', 'Rumours of merged finance teams buzz around the lobby turnstiles this morning. How do you clock in?', [
        line('narrator', 'Day two. Rumours of merged finance teams buzz around the turnstiles as the lift queue drags.'),
        line('valen', 'Morning. Reorg rumours are fine. Unchecked spreadsheets are not.'),
        line('you', 'Everyone is talking. Nobody has checked the numbers.')
      ], [
        [line('narrator', 'You reach the floor before the queues peak and open the cost model before nine.')],
        [line('you', 'The floor is chaos before nine. I will be five minutes.'),
         line('valen', 'Noted. The rumour mill keeps without you for five minutes.')],
        [line('narrator', 'You log on at 9:20. The shared sheets already show active cursors.')]
      ]),
      { id: 'd2s2', type: 'task', room: 'managerOffice', with: ['lennox', 'briar'],
        title: 'Reorganisation cost model',
        situation: 'Draft charts merging two ledger units circulate quietly. Lennox wants unit workload numbers checked first.',
        scene: [
          line('lennox', 'Merged-unit charts are circulating quietly. Workload numbers get checked first.'),
          line('briar', 'I can run the model fast. Give me the assumptions.'),
          line('you', 'Checked in private, or left to rumour.')
        ],
        choices: [
          { id: 'd2s2a', label: 'Align headcount model privately with Lennox and Briar', time: 3, energy: 3, work: 5, late: 0, trust: { lennox: 8, briar: 6 },
            outcome: 'Lennox trusts your discretion and signs off on the workload assumptions.',
            reply: [line('lennox', 'Headcount model checked privately. The workload assumptions stand.')] },
          { id: 'd2s2b', label: 'Check risk sensitivities with Briar', time: 2, energy: 2, work: 4, late: 0, trust: { briar: 5, lennox: 4 },
            outcome: 'Briar stress-tests two shared-service ratios before noon.',
            reply: [line('briar', 'Two shared-service ratios stress-tested. Both hold before noon.')] },
          { id: 'd2s2c', label: 'Stay clear of reorg spreadsheets', time: 0, energy: 0, work: 0, late: 0, trust: { lennox: -3 },
            outcome: 'Lennox builds the unit defence without your input.',
            reply: [line('lennox', 'You stayed clear. I will build the unit defence without you.')] }
        ] },
      { id: 'd2s3', type: 'meeting', room: 'meetingRoom', with: ['lennox', 'valen', 'harper', 'sloane'],
        title: 'Unit transition briefing',
        situation: 'Staff want straight answers on how regional ownership shifts during reorganisation.',
        scene: [
          line('harper', 'Staff want straight answers on how regional ownership shifts. The rumours are getting messy.'),
          line('sloane', 'Statutory adjustments do not pause for the reorg. Ownership lines matter.'),
          line('lennox', 'We answer clearly, on time, or not at all.'),
          line('you', 'A clean matrix, or let the rumours run.')
        ],
        choices: [
          { id: 'd2s3a', label: 'Share clear handover matrix on time', time: 2, energy: 2, work: 1, late: 0, trust: { valen: 5, harper: 6, sloane: 6 },
            outcome: 'Harper and Sloane relax once ownership lines are spelled out.',
            reply: [line('harper', 'Ownership lines spelled out. That settles half the corridor talk.')] },
          { id: 'd2s3b', label: 'Join 10 minutes late with coverage notes', time: 1, energy: 1, work: 1, late: 10, trust: { harper: 4, sloane: 4 },
            outcome: 'Your coverage notes calm concerns despite the late entrance.',
            reply: [line('sloane', 'Coverage notes calm the room, even with the late start.')] },
          { id: 'd2s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { lennox: -4, valen: -4 },
            outcome: 'Rumours filled the vacuum while your seat stayed empty.',
            reply: [line('valen', 'Twenty-five minutes gone. Rumours filled the empty chair.')] }
        ] },
      { id: 'd2s4', type: 'meeting', room: 'boardRoom', with: ['arden', 'lennox', 'tatum'],
        title: 'Director reorg review',
        situation: 'Arden reviews cross-unit consolidation proposals in the boardroom with Lennox and Tatum watching closely.',
        scene: [
          line('arden', 'I am reviewing the consolidation proposals myself. Cross-unit numbers, no theatre.'),
          line('lennox', 'The unit slide is ready. I will hold the boundaries.'),
          line('tatum', 'I have checked the optimistic assumptions. Some need pricing.'),
          line('you', 'Pitch straight to Arden, or let Lennox carry the slide.')
        ],
        choices: [
          { id: 'd2s4a', label: 'Pitch consolidation efficiencies directly to Arden', time: 2, energy: 2, work: 2, late: 0, trust: { arden: 7, tatum: 5 },
            rule: { ifTrust: 'lennox', below: 55, then: { lennox: -8, arden: -4 },
              note: 'Blindsided in the boardroom, Lennox challenges your unit numbers openly and Arden dislikes the friction.' },
            outcome: 'You present cross-unit efficiency numbers straight to the top of the table.',
            reply: [line('arden', 'Cross-unit efficiencies, straight to the table. That is the review I wanted.')] },
          { id: 'd2s4b', label: 'Join 10 minutes late backing Lennox\'s unit slide', time: 1, energy: 1, work: 1, late: 10, trust: { lennox: 5, arden: 2 },
            outcome: 'Your supporting figures reinforce Lennox cleanly once you join.',
            reply: [line('lennox', 'Backup figures reinforce the unit slide. Clean join.')] },
          { id: 'd2s4c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { arden: -5, lennox: -4 },
            outcome: 'Arden closes the deck just as you step into the boardroom.',
            reply: [line('arden', 'You arrived as the deck closed. Questions on your tabs go unanswered.')] }
        ] },
      { id: 'd2s5', type: 'task', room: 'openOffice', with: ['valen', 'tatum', 'sloane'],
        title: 'Risk-adjusted reorg ledger',
        situation: 'Tatum and Valen need downside tax and audit risks priced into tomorrow\'s board pack.',
        scene: [
          line('tatum', 'Tomorrow\'s board pack needs the downside cases priced. Tax and audit risk, both.'),
          line('valen', 'Unpriced risk going upstairs is how units get merged without a word.'),
          line('sloane', 'I can carry the tax side. Someone needs to drive the ledger.'),
          line('you', 'Full pricing, baseline only, or leave it open.')
        ],
        choices: [
          { id: 'd2s5a', label: 'Build full risk-adjusted ledger with Tatum and Sloane', time: 4, energy: 4, work: 7, late: 0, trust: { valen: 7, tatum: 8, sloane: 6 },
            outcome: 'Every downside case carries documented audit backing.',
            reply: [line('tatum', 'Every downside case documented. The audit backing holds.')] },
          { id: 'd2s5b', label: 'Ship baseline cost map with Tatum', time: 2, energy: 2, work: 4, late: 0, trust: { tatum: 7, valen: 5 },
            outcome: 'Tatum approves the core risk table for morning circulation.',
            reply: [line('tatum', 'Baseline cost map ships. Core risk table is ready for circulation.')] },
          { id: 'd2s5c', label: 'Hold risk model unpriced', time: 0, energy: 0, work: 0, late: 0, trust: { arden: -5, valen: -4 },
            outcome: 'Tomorrow\'s draft pack goes forward missing downside figures.',
            reply: [line('valen', 'Unpriced risk in tomorrow\'s pack. That is on the record.')] }
        ] }
    ] },
    { slots: [
      clockIn(3, 'lennox', 'Lennox', 'Board pack binders stack up at print stations while rain slows morning traffic. How do you start?', [
        line('narrator', 'Day three. Rain slows the street, and the print stations are stacking board binders.'),
        line('lennox', 'Binders leave for the board today. I need the floor calm and the numbers straight.'),
        line('you', 'Rain outside, printers running. Same morning call.')
      ], [
        [line('narrator', 'You reach the floor before the lift queues peak and open the final workbooks.')],
        [line('you', 'Traffic is bad. I will be five minutes.'),
         line('lennox', 'Noted. The binders keep until you arrive.')],
        [line('narrator', 'You log on at 9:20. Three cursors are already moving in the shared sheets.')]
      ]),
      { id: 'd3s2', type: 'task', room: 'openOffice', with: ['valen', 'tatum', 'greer'],
        title: 'Final footnote audit',
        situation: 'Three restated schedules still lack Valen\'s audit stamp ahead of final binding.',
        scene: [
          line('valen', 'Three restated schedules still lack my stamp. Bindings go out today. Nothing unsigned leaves.'),
          line('tatum', 'I will check the risk lines. Someone needs to chase the footnotes.'),
          line('greer', 'The master version is staged. I lock it when the stamp lands.'),
          line('you', 'Footnotes cleared, tables tidied, or checks skipped.')
        ],
        choices: [
          { id: 'd3s2a', label: 'Clear every audit footnote with Valen, Tatum and Greer', time: 3, energy: 3, work: 5, late: 0, trust: { valen: 9, tatum: 7, greer: 5 },
            outcome: 'Valen stamps all three schedules and Greer locks the master version.',
            reply: [line('valen', 'All three schedules stamped. The audit side is closed.')] },
          { id: 'd3s2b', label: 'Tidy slide tables with Greer and Tatum', time: 2, energy: 2, work: 3, late: 0, trust: { greer: 6, tatum: 5, valen: 3 },
            outcome: 'Tables align cleanly across every appendix page.',
            reply: [line('greer', 'Tables aligned across every appendix. Clean enough to bind.')] },
          { id: 'd3s2c', label: 'Skip final footnote check', time: 0, energy: 0, work: 0, late: 0, trust: { valen: -5 },
            outcome: 'Unverified footnotes roll straight toward executive print.',
            reply: [line('valen', 'You skipped the check. Unverified footnotes go to print.')] }
        ] },
      { id: 'd3s3', type: 'meeting', room: 'meetingRoom', with: ['lennox', 'valen', 'harper'],
        title: 'Unit sign-off stand-up',
        situation: 'Lennox and Valen conduct final unit check before walking upstairs to the boardroom.',
        scene: [
          line('lennox', 'Final unit check before we walk upstairs. Sign-off has to be one voice.'),
          line('valen', 'Every footnote verified, every rounding line straight. Then we go.'),
          line('harper', 'Regional tabs are merged. I just need the room to agree.'),
          line('you', 'One voice upstairs, or twenty-five minutes of silence.')
        ],
        choices: [
          { id: 'd3s3a', label: 'Confirm unit sign-off prepared on time', time: 2, energy: 2, work: 1, late: 0, trust: { lennox: 5, valen: 5, harper: 4 },
            outcome: 'Unit leadership marches upstairs speaking with one voice.',
            reply: [line('lennox', 'Sign-off prepared. We march upstairs as one unit.')] },
          { id: 'd3s3b', label: 'Join 10 minutes late with final errata', time: 1, energy: 1, work: 1, late: 10, trust: { lennox: 2, valen: 2 },
            outcome: 'Your errata sheet catches one last rounding drift.',
            reply: [line('valen', 'Ten minutes late, but the errata caught the last drift.')] },
          { id: 'd3s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { lennox: -4, valen: -5 },
            outcome: 'Everyone already left for the boardroom without your sign-off.',
            reply: [line('valen', 'You missed the stand-up. The unit left without your sign-off.')] }
        ] },
      { id: 'd3s4', type: 'meeting', room: 'boardRoom', with: ['arden', 'lennox', 'valen'],
        title: 'Forecast defence session',
        situation: 'Arden tests every unit forecast line by line in the boardroom.',
        scene: [
          line('arden', 'Line by line, I test every forecast. Bring crisp answers, not caveats.'),
          line('lennox', 'The unit numbers are straight. I will hold the boundaries.'),
          line('valen', 'Footnotes verified. Nothing contradicts the audit trail.'),
          line('you', 'Defend from the first line, or join the closing debate.')
        ],
        choices: [
          { id: 'd3s4a', label: 'Defend unit forecasts from the start', time: 2, energy: 2, work: 1, late: 0, trust: { arden: 6, lennox: 4, valen: 4 },
            outcome: 'Your crisp answers satisfy all three tiers around the table.',
            reply: [line('arden', 'Crisp answers, line by line. That is how the forecast defends itself.')] },
          { id: 'd3s4b', label: 'Join 10 minutes late with backup schedules', time: 1, energy: 1, work: 1, late: 10, trust: { arden: 2, lennox: 2 },
            outcome: 'Your backup tabs answer Arden\'s closing question cleanly.',
            reply: [line('arden', 'The backup tabs answer the closing question. Late, but clean.')] },
          { id: 'd3s4c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { arden: -6, lennox: -4 },
            outcome: 'Lennox had to field questions on your tabs unassisted.',
            reply: [line('lennox', 'Twenty-five minutes gone. I field the questions on your tabs alone.')] }
        ] },
      { id: 'd3s5', type: 'task', room: 'directorOffice', with: ['arden', 'lennox', 'valen'],
        title: 'Board pack delivery',
        situation: 'Final bound packs are due on Arden\'s desk before couriers leave for board members.',
        scene: [
          line('arden', 'Bound packs are due on my desk before the couriers leave. Complete sections only.'),
          line('lennox', 'Core schedules verified, through my office first. That is the order.'),
          line('valen', 'Footnotes countersigned. Whatever is not verified stays out.'),
          line('you', 'Hand it over directly, route it through Lennox, or miss the cutoff.')
        ],
        choices: [
          { id: 'd3s5a', label: 'Hand locked board pack directly to Arden', time: 4, energy: 4, work: 8, late: 0, trust: { arden: 8, lennox: 4 },
            rule: { ifTrust: 'valen', below: 50, then: { arden: -7 },
              note: 'Valen refuses to countersign an unverified footnote, forcing an awkward correction in Arden\'s office.' },
            outcome: 'You place the complete bound forecast pack on Arden\'s desk.',
            reply: [line('arden', 'Complete pack on my desk before the couriers. That is how it lands.')] },
          { id: 'd3s5b', label: 'Submit verified core schedules through Lennox', time: 2, energy: 2, work: 5, late: 0, trust: { lennox: 5, valen: 5, arden: 3 },
            outcome: 'Lennox and Valen co-sign the core pack cleanly before couriers depart.',
            reply: [line('lennox', 'Core schedules co-signed and routed. Clean before departure.')] },
          { id: 'd3s5c', label: 'Log unresolved lines and miss courier cutoff', time: 0, energy: 0, work: 0, late: 0, trust: { arden: -7, lennox: -5, valen: -4 },
            outcome: 'Couriers depart without your section in the board binder.',
            reply: [line('narrator', 'The couriers leave without your section. The binder closes unfinished.')] }
        ] }
    ] }
  ]
};
