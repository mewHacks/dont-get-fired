// Level 9: Three Layers Up. Director + manager + supervisor, five colleagues, five decisions a day including two meetings.

const clockIn = (day, bossId, bossName, situation) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Lobby clock-in',
  situation,
  choices: [
    { id: `d${day}s1a`, label: 'Arrive early', time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You open regional workbooks before the finance floor fills up.' },
    { id: `d${day}s1b`, label: `Notify ${bossName} of a 5-minute delay`, time: 0, energy: 1, work: 0, late: 5, trust: { [bossId]: 3 },
      outcome: `${bossName} notes your heads-up ahead of morning ledger checks.` },
    { id: `d${day}s1c`, label: 'Clock in 20 minutes late', time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'Shared spreadsheets already show three active cursors when you log on.' }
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
      clockIn(1, 'lennox', 'Lennox', 'New fiscal restatement memos wait on every printer while the lift queue drags. How do you arrive?'),
      { id: 'd1s2', type: 'task', room: 'openOffice', with: ['valen', 'harper', 'sloane'],
        title: 'Regional tax reconciliation',
        situation: 'Five regional ledgers need restating under updated tax rules. Valen, Harper and Sloane are splitting the tabs.',
        choices: [
          { id: 'd1s2a', label: 'Reconcile tax footnotes with Valen, Harper and Sloane', time: 3, energy: 3, work: 5, late: 0, trust: { valen: 9, sloane: 8, harper: 6 },
            outcome: 'Every regional tax line ties out to statutory proof and Valen initials the tab.' },
          { id: 'd1s2b', label: 'Merge regional rollups fast with Harper and Sloane', time: 2, energy: 2, work: 4, late: 0, trust: { harper: 6, sloane: 5, lennox: 3 },
            outcome: 'Top-line totals merge cleanly ahead of midday sync.' },
          { id: 'd1s2c', label: 'Carry forward unadjusted totals', time: 0, energy: 0, work: 0, late: 0, trust: { valen: -4 },
            outcome: 'Old tax assumptions remain untouched in the draft workbook.' }
        ] },
      { id: 'd1s3', type: 'meeting', room: 'meetingRoom', with: ['lennox', 'valen', 'greer', 'tatum'],
        title: 'Unit audit sync',
        situation: 'Lennox and Valen review ledger version control before presenting scope to Director Arden.',
        choices: [
          { id: 'd1s3a', label: 'Walk through version controls on time', time: 2, energy: 2, work: 1, late: 0, trust: { lennox: 5, valen: 5, greer: 4 },
            outcome: 'Your clean version log satisfies both Lennox and Valen.' },
          { id: 'd1s3b', label: 'Join 10 minutes late with variance list', time: 1, energy: 1, work: 1, late: 10, trust: { lennox: 2, valen: 2 },
            outcome: 'Your variance list covers key lines despite the late join.' },
          { id: 'd1s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { lennox: -4, valen: -4 },
            outcome: 'Unit actions closed before you sat down.' }
        ] },
      { id: 'd1s4', type: 'meeting', room: 'boardRoom', with: ['arden', 'lennox', 'briar'],
        title: 'Steering scope briefing',
        situation: 'Director Arden enters the boardroom expecting a crisp summary of restatement exposure.',
        choices: [
          { id: 'd1s4a', label: 'Present exposure summary prepared on time', time: 2, energy: 2, work: 1, late: 0, trust: { arden: 5, lennox: 4, briar: 4 },
            outcome: 'Arden appreciates the tight framing and Lennox backs your timeline.' },
          { id: 'd1s4b', label: 'Join 10 minutes late with Briar\'s margin chart', time: 1, energy: 1, work: 1, late: 10, trust: { arden: 2, briar: 3 },
            outcome: 'Briar\'s margin chart lands well, though Arden notes the late arrival.' },
          { id: 'd1s4c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { arden: -5, lennox: -3 },
            outcome: 'Arden has already moved to the final slide when you enter.' }
        ] },
      { id: 'd1s5', type: 'task', room: 'openOffice', with: ['lennox', 'briar', 'greer'],
        title: 'Restated workbook lock',
        situation: 'Day one closes with five regional sheets needing consolidation into the master ledger.',
        choices: [
          { id: 'd1s5a', label: 'Deliver full restated master workbook', time: 4, energy: 4, work: 7, late: 0, trust: { lennox: 6, briar: 5, greer: 5 },
            outcome: 'All five regions balance to the cent inside Greer\'s master file.' },
          { id: 'd1s5b', label: 'Submit core schedules with Greer and Briar', time: 2, energy: 2, work: 4, late: 0, trust: { greer: 6, briar: 5, lennox: 3 },
            outcome: 'Primary schedules lock cleanly with secondary tabs queued for morning.' },
          { id: 'd1s5c', label: 'Flag open variances and log off', time: 0, energy: 0, work: 0, late: 0, trust: { lennox: -6, valen: -3 },
            outcome: 'Unbalanced regional totals sit red in the master file overnight.' }
        ] }
    ] },
    { slots: [
      clockIn(2, 'valen', 'Valen', 'Rumours of merged finance teams buzz around the lobby turnstiles this morning. How do you clock in?'),
      { id: 'd2s2', type: 'task', room: 'managerOffice', with: ['lennox', 'briar'],
        title: 'Reorganisation cost model',
        situation: 'Draft charts merging two ledger units circulate quietly. Lennox wants unit workload numbers checked first.',
        choices: [
          { id: 'd2s2a', label: 'Align headcount model privately with Lennox and Briar', time: 3, energy: 3, work: 5, late: 0, trust: { lennox: 8, briar: 6 },
            outcome: 'Lennox trusts your discretion and signs off on the workload assumptions.' },
          { id: 'd2s2b', label: 'Check risk sensitivities with Briar', time: 2, energy: 2, work: 4, late: 0, trust: { briar: 5, lennox: 4 },
            outcome: 'Briar stress-tests two shared-service ratios before noon.' },
          { id: 'd2s2c', label: 'Stay clear of reorg spreadsheets', time: 0, energy: 0, work: 0, late: 0, trust: { lennox: -3 },
            outcome: 'Lennox builds the unit defence without your input.' }
        ] },
      { id: 'd2s3', type: 'meeting', room: 'meetingRoom', with: ['lennox', 'valen', 'harper', 'sloane'],
        title: 'Unit transition briefing',
        situation: 'Staff want straight answers on how regional ownership shifts during reorganisation.',
        choices: [
          { id: 'd2s3a', label: 'Share clear handover matrix on time', time: 2, energy: 2, work: 1, late: 0, trust: { valen: 5, harper: 6, sloane: 6 },
            outcome: 'Harper and Sloane relax once ownership lines are spelled out.' },
          { id: 'd2s3b', label: 'Join 10 minutes late with coverage notes', time: 1, energy: 1, work: 1, late: 10, trust: { harper: 4, sloane: 4 },
            outcome: 'Your coverage notes calm concerns despite the late entrance.' },
          { id: 'd2s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { lennox: -4, valen: -4 },
            outcome: 'Rumours filled the vacuum while your seat stayed empty.' }
        ] },
      { id: 'd2s4', type: 'meeting', room: 'boardRoom', with: ['arden', 'lennox', 'tatum'],
        title: 'Director reorg review',
        situation: 'Arden reviews cross-unit consolidation proposals in the boardroom with Lennox and Tatum watching closely.',
        choices: [
          { id: 'd2s4a', label: 'Pitch consolidation efficiencies directly to Arden', time: 2, energy: 2, work: 2, late: 0, trust: { arden: 7, tatum: 5 },
            rule: { ifTrust: 'lennox', below: 55, then: { lennox: -8, arden: -4 },
              note: 'Blindsided in the boardroom, Lennox challenges your unit numbers openly and Arden dislikes the friction.' },
            outcome: 'You present cross-unit efficiency numbers straight to the top of the table.' },
          { id: 'd2s4b', label: 'Join 10 minutes late backing Lennox\'s unit slide', time: 1, energy: 1, work: 1, late: 10, trust: { lennox: 5, arden: 2 },
            outcome: 'Your supporting figures reinforce Lennox cleanly once you join.' },
          { id: 'd2s4c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { arden: -5, lennox: -4 },
            outcome: 'Arden closes the deck just as you step into the boardroom.' }
        ] },
      { id: 'd2s5', type: 'task', room: 'openOffice', with: ['valen', 'tatum', 'sloane'],
        title: 'Risk-adjusted reorg ledger',
        situation: 'Tatum and Valen need downside tax and audit risks priced into tomorrow\'s board pack.',
        choices: [
          { id: 'd2s5a', label: 'Build full risk-adjusted ledger with Tatum and Sloane', time: 4, energy: 4, work: 7, late: 0, trust: { valen: 7, tatum: 8, sloane: 6 },
            outcome: 'Every downside case carries documented audit backing.' },
          { id: 'd2s5b', label: 'Ship baseline cost map with Tatum', time: 2, energy: 2, work: 4, late: 0, trust: { tatum: 7, valen: 5 },
            outcome: 'Tatum approves the core risk table for morning circulation.' },
          { id: 'd2s5c', label: 'Hold risk model unpriced', time: 0, energy: 0, work: 0, late: 0, trust: { arden: -5, valen: -4 },
            outcome: 'Tomorrow\'s draft pack goes forward missing downside figures.' }
        ] }
    ] },
    { slots: [
      clockIn(3, 'lennox', 'Lennox', 'Board pack binders stack up at print stations while rain slows morning traffic. How do you start?'),
      { id: 'd3s2', type: 'task', room: 'openOffice', with: ['valen', 'tatum', 'greer'],
        title: 'Final footnote audit',
        situation: 'Three restated schedules still lack Valen\'s audit stamp ahead of final binding.',
        choices: [
          { id: 'd3s2a', label: 'Clear every audit footnote with Valen, Tatum and Greer', time: 3, energy: 3, work: 5, late: 0, trust: { valen: 9, tatum: 7, greer: 5 },
            outcome: 'Valen stamps all three schedules and Greer locks the master version.' },
          { id: 'd3s2b', label: 'Tidy slide tables with Greer and Tatum', time: 2, energy: 2, work: 3, late: 0, trust: { greer: 6, tatum: 5, valen: 3 },
            outcome: 'Tables align cleanly across every appendix page.' },
          { id: 'd3s2c', label: 'Skip final footnote check', time: 0, energy: 0, work: 0, late: 0, trust: { valen: -5 },
            outcome: 'Unverified footnotes roll straight toward executive print.' }
        ] },
      { id: 'd3s3', type: 'meeting', room: 'meetingRoom', with: ['lennox', 'valen', 'harper'],
        title: 'Unit sign-off stand-up',
        situation: 'Lennox and Valen conduct final unit check before walking upstairs to the boardroom.',
        choices: [
          { id: 'd3s3a', label: 'Confirm unit sign-off prepared on time', time: 2, energy: 2, work: 1, late: 0, trust: { lennox: 5, valen: 5, harper: 4 },
            outcome: 'Unit leadership marches upstairs speaking with one voice.' },
          { id: 'd3s3b', label: 'Join 10 minutes late with final errata', time: 1, energy: 1, work: 1, late: 10, trust: { lennox: 2, valen: 2 },
            outcome: 'Your errata sheet catches one last rounding drift.' },
          { id: 'd3s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { lennox: -4, valen: -5 },
            outcome: 'Everyone already left for the boardroom without your sign-off.' }
        ] },
      { id: 'd3s4', type: 'meeting', room: 'boardRoom', with: ['arden', 'lennox', 'valen'],
        title: 'Forecast defence session',
        situation: 'Arden tests every unit forecast line by line in the boardroom.',
        choices: [
          { id: 'd3s4a', label: 'Defend unit forecasts from the start', time: 2, energy: 2, work: 1, late: 0, trust: { arden: 6, lennox: 4, valen: 4 },
            outcome: 'Your crisp answers satisfy all three tiers around the table.' },
          { id: 'd3s4b', label: 'Join 10 minutes late with backup schedules', time: 1, energy: 1, work: 1, late: 10, trust: { arden: 2, lennox: 2 },
            outcome: 'Your backup tabs answer Arden\'s closing question cleanly.' },
          { id: 'd3s4c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { arden: -6, lennox: -4 },
            outcome: 'Lennox had to field questions on your tabs unassisted.' }
        ] },
      { id: 'd3s5', type: 'task', room: 'directorOffice', with: ['arden', 'lennox', 'valen'],
        title: 'Board pack delivery',
        situation: 'Final bound packs are due on Arden\'s desk before couriers leave for board members.',
        choices: [
          { id: 'd3s5a', label: 'Hand locked board pack directly to Arden', time: 4, energy: 4, work: 8, late: 0, trust: { arden: 8, lennox: 4 },
            rule: { ifTrust: 'valen', below: 50, then: { arden: -7 },
              note: 'Valen refuses to countersign an unverified footnote, forcing an awkward correction in Arden\'s office.' },
            outcome: 'You place the complete bound forecast pack on Arden\'s desk.' },
          { id: 'd3s5b', label: 'Submit verified core schedules through Lennox', time: 2, energy: 2, work: 5, late: 0, trust: { lennox: 5, valen: 5, arden: 3 },
            outcome: 'Lennox and Valen co-sign the core pack cleanly before couriers depart.' },
          { id: 'd3s5c', label: 'Log unresolved lines and miss courier cutoff', time: 0, energy: 0, work: 0, late: 0, trust: { arden: -7, lennox: -5, valen: -4 },
            outcome: 'Couriers depart without your section in the board binder.' }
        ] }
    ] }
  ]
};
