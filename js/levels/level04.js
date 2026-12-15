// Level 4: The Floor Whisperer. One boss, three colleagues, four decisions a day including one meeting.

const clockIn = (day, situation) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Lobby clock-in',
  situation,
  choices: [
    { id: `d${day}s1a`, label: 'Arrive early', time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You sign the lab entry sheet before instruments finish warming up.' },
    { id: `d${day}s1b`, label: 'Notify Morgan of a 5-minute delay', time: 0, energy: 1, work: 0, late: 5, trust: { morgan: 3 },
      outcome: 'Morgan logs your notice and keeps morning bench assignments flexible.' },
    { id: `d${day}s1c`, label: 'Clock in 20 minutes late', time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'Lab coats are already off the hooks by the time you enter.' }
  ]
});

const meeting = (day, situation, lateLabel) => ({
  id: `d${day}s3`, type: 'meeting', room: 'meetingRoom', with: ['morgan', 'keegan', 'casey', 'robin'],
  title: 'Quality lab stand-up',
  situation,
  choices: [
    { id: `d${day}s3a`, label: 'Attend prepared with bench logs', time: 2, energy: 2, work: 1, late: 0, trust: { morgan: 7, keegan: 3 },
      outcome: 'Your structured figures keep the stand-up brief and Morgan nods approval.' },
    { id: `d${day}s3b`, label: lateLabel, time: 1, energy: 1, work: 1, late: 10, trust: { morgan: 3 },
      outcome: 'You step in late with concise figures that keep the agenda moving.' },
    { id: `d${day}s3c`, label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { morgan: -4 },
      outcome: 'Bench actions have already been assigned as you pull out a chair.' }
  ]
});

export default {
  id: 'level04',
  number: 4,
  title: 'The Floor Whisperer',
  summary: 'Three lab colleagues, a break room rumour mill and a surprise external audit.',
  budgets: { time: 8, energy: 7 },
  workTarget: { intern: 6, freshGraduate: 11, experienced: 12 },
  rooms: ['lobby', 'openOffice', 'managerOffice', 'meetingRoom', 'breakRoom'],
  cast: [
    { id: 'morgan', name: 'Morgan', kind: 'boss', title: 'QA Manager', startTrust: 55, home: 'managerOffice',
      style: 'Expects clean traceability paperwork and hates surprises in front of auditors.' },
    { id: 'keegan', name: 'Keegan', kind: 'colleague', title: 'Senior Inspector', startTrust: 30, home: 'openOffice',
      style: 'Unforgiving stickler whose quiet nod carries huge weight with Morgan.' },
    { id: 'casey', name: 'Casey', kind: 'colleague', title: 'Lab Technician', startTrust: 42, home: 'openOffice',
      style: 'Runs the test benches and trades practical calibration help over coffee.' },
    { id: 'robin', name: 'Robin', kind: 'colleague', title: 'Compliance Scribe', startTrust: 65, home: 'openOffice',
      style: 'Friendly archivist who helps format binders when timelines compress.' }
  ],
  days: [
    { slots: [
      clockIn(1, 'Three sample trolleys rattle past reception while the lift queue stalls. How do you arrive?'),
      { id: 'd1s2', type: 'task', room: 'breakRoom', with: ['keegan', 'casey'],
        title: 'Morning calibration chat',
        situation: 'Test gauges across three benches disagree by half a point. Keegan and Casey are debating tolerances over coffee.',
        choices: [
          { id: 'd1s2a', label: 'Walk strict tolerances with Keegan', time: 2, energy: 1, work: 3, late: 0, trust: { keegan: 15 },
            outcome: 'Keegan respects your patience and marks the exact reference baseline for you.' },
          { id: 'd1s2b', label: 'Swap bench diagnostics with Casey', time: 2, energy: 2, work: 4, late: 0, trust: { casey: 11 },
            outcome: 'Casey shares a fast zeroing sequence that steadies two gauges.' },
          { id: 'd1s2c', label: 'Pour coffee and stay out of it', time: 0, energy: 0, work: 0, late: 0, trust: {},
            outcome: 'You enjoy a quiet cup while the gauge mismatch stays unresolved.' }
        ] },
      meeting(1, 'Morgan wants morning calibration baselines confirmed before sample runs start.', 'Join 10 minutes late with gauge readings'),
      { id: 'd1s4', type: 'task', room: 'openOffice', with: ['robin'],
        title: 'Baseline certificate filing',
        situation: 'Signed instrument certificates must go into the compliance drawer before evening lockup.',
        choices: [
          { id: 'd1s4a', label: 'Complete full baseline certificates', time: 4, energy: 4, work: 6, late: 0, trust: { morgan: 8 },
            outcome: 'Every bench certificate is stamped and filed ahead of schedule.' },
          { id: 'd1s4b', label: 'File priority bench sheets with Robin', time: 2, energy: 2, work: 4, late: 0, trust: { robin: 7, morgan: 4 },
            outcome: 'Robin formats the priority sheets neatly so active benches stay compliant.' },
          { id: 'd1s4c', label: 'Leave calibration tags pending', time: 0, energy: 0, work: 0, late: 0, trust: { morgan: -5 },
            outcome: 'Unsigned tags hang on the gauges when Morgan locks up.' }
        ] }
    ] },
    { slots: [
      clockIn(2, 'External audit badges appear at security downstairs without prior warning. How do you clock in?'),
      { id: 'd2s2', type: 'task', room: 'openOffice', with: ['keegan', 'robin'],
        title: 'Chain-of-custody check',
        situation: 'Visiting auditors have requested full sample traceability logs by late afternoon.',
        choices: [
          { id: 'd2s2a', label: 'Cross-check custody logs with Keegan', time: 2, energy: 1, work: 3, late: 0, trust: { keegan: 13 },
            outcome: 'Keegan verifies every timestamp and signs the margin initials.' },
          { id: 'd2s2b', label: 'Assemble quick binder tabs with Robin', time: 2, energy: 2, work: 4, late: 0, trust: { robin: 7 },
            outcome: 'Robin organises crisp divider tabs across the last three batches.' },
          { id: 'd2s2c', label: 'Wait until auditors request specific rows', time: 0, energy: 0, work: 0, late: 0, trust: { morgan: -4 },
            outcome: 'Nothing is pulled ahead of time and the desk looks unprepared.' }
        ] },
      meeting(2, 'The team regroups midday to compare notes before auditors inspect the main archive.', 'Join 10 minutes late with custody summary'),
      { id: 'd2s4', type: 'task', room: 'managerOffice', with: ['morgan', 'keegan'],
        title: 'External audit submission',
        situation: 'Morgan needs the traceability submission on the table before the auditors wrap up.',
        choices: [
          { id: 'd2s4a', label: 'Deliver the complete traceability binder', time: 4, energy: 4, work: 8, late: 0, trust: { morgan: 9 },
            outcome: 'Auditors close the folder without a single finding and Morgan relaxes.' },
          { id: 'd2s4b', label: 'Hand Morgan an abbreviated audit log', time: 2, energy: 2, work: 4, late: 0, trust: { morgan: 6 },
            rule: { ifTrust: 'keegan', below: 45, then: { morgan: -6 },
              note: 'Keegan points out unverified custody gaps in your short log right in front of Morgan.' },
            outcome: 'You submit a condensed custody extract covering the primary lots.' },
          { id: 'd2s4c', label: 'Request an overnight audit extension', time: 0, energy: 0, work: 0, late: 0, trust: { morgan: -6 },
            outcome: 'The extension goes onto the official audit record and Morgan stiffens.' }
        ] }
    ] },
    { slots: [
      clockIn(3, 'Final review morning arrives with a borderline production batch holding at dispatch. How do you start?'),
      { id: 'd3s2', type: 'task', room: 'breakRoom', with: ['casey', 'robin'],
        title: 'Bench reading re-check',
        situation: 'Batch 14 sits right on the moisture threshold. Casey has raw sensor strips in the break room.',
        choices: [
          { id: 'd3s2a', label: 'Re-verify raw sensor strips with Casey', time: 2, energy: 2, work: 4, late: 0, trust: { casey: 12 },
            outcome: 'Casey walks through the duplicate strips and confirms true moisture stability.' },
          { id: 'd3s2b', label: 'Format waiver appendix with Robin', time: 1, energy: 1, work: 2, late: 0, trust: { robin: 6, morgan: 3 },
            outcome: 'Robin lays out a clean cover sheet for afternoon review.' },
          { id: 'd3s2c', label: 'Skip the raw strip pre-check', time: 0, energy: 0, work: 0, late: 0, trust: { morgan: -3 },
            outcome: 'Raw readings stay unverified ahead of the decision meeting.' }
        ] },
      meeting(3, 'Morgan convenes final stand-up to decide whether Batch 14 clears or holds.', 'Join 10 minutes late with batch memo'),
      { id: 'd3s4', type: 'task', room: 'openOffice', with: ['morgan', 'casey'],
        title: 'Batch 14 waiver ruling',
        situation: 'Dispatch closes at five and Morgan needs a signed disposition report on Batch 14.',
        choices: [
          { id: 'd3s4a', label: 'Certify full batch release report', time: 4, energy: 4, work: 8, late: 0, trust: { morgan: 9 },
            rule: { ifTrust: 'casey', below: 50, then: { morgan: -5, keegan: -4 },
              note: 'Because you never synced with Casey, an uncalibrated bench strip undermines your release certificate.' },
            outcome: 'You file full release paperwork backed by documented moisture readings.' },
          { id: 'd3s4b', label: 'Issue a conditional hold report', time: 2, energy: 2, work: 5, late: 0, trust: { keegan: 6, casey: 5, morgan: 4 },
            outcome: 'Your conservative hold protects compliance while isolating safe sub-lots.' },
          { id: 'd3s4c', label: 'Leave Batch 14 disposition undecided', time: 0, energy: 0, work: 0, late: 0, trust: { morgan: -7 },
            outcome: 'Dispatch misses its window with no signed ruling on file.' }
        ] }
    ] }
  ]
};
