// Level 4: The Floor Whisperer. One boss, three colleagues, four decisions a day including one meeting.
// Each slot has a `scene` (dialogue before the choice) and each choice a `reply` (dialogue after it).

const line = (who, text) => ({ who, text });

// Costs and trust stay the same every day; the dialogue changes per day.
const clockIn = (day, situation, scene, replies) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Lobby clock-in',
  situation, scene,
  choices: [
    { id: `d${day}s1a`, label: 'Arrive early', time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You sign the lab entry sheet before instruments finish warming up.', reply: replies[0] },
    { id: `d${day}s1b`, label: 'Notify Morgan of a 5-minute delay', time: 0, energy: 1, work: 0, late: 5, trust: { morgan: 3 },
      outcome: 'Morgan logs your notice and keeps morning bench assignments flexible.', reply: replies[1] },
    { id: `d${day}s1c`, label: 'Clock in 20 minutes late', time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'Lab coats are already off the hooks by the time you enter.', reply: replies[2] }
  ]
});

const meeting = (day, situation, lateLabel, scene, replies) => ({
  id: `d${day}s3`, type: 'meeting', room: 'meetingRoom', with: ['morgan', 'keegan', 'casey', 'robin'],
  title: 'Quality lab stand-up',
  situation, scene,
  choices: [
    { id: `d${day}s3a`, label: 'Attend prepared with bench logs', time: 2, energy: 2, work: 1, late: 0, trust: { morgan: 7, keegan: 3 },
      outcome: 'Your structured figures keep the stand-up brief and Morgan nods approval.', reply: replies[0] },
    { id: `d${day}s3b`, label: lateLabel, time: 1, energy: 1, work: 1, late: 10, trust: { morgan: 3 },
      outcome: 'You step in late with concise figures that keep the agenda moving.', reply: replies[1] },
    { id: `d${day}s3c`, label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { morgan: -4 },
      outcome: 'Bench actions have already been assigned as you pull out a chair.', reply: replies[2] }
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
      clockIn(1, 'Three sample trolleys rattle past reception while the lift queue stalls. How do you arrive?', [
        line('narrator', 'You reach the lobby at 8:52. Sample trolleys crowd the lift and the clock-in desk crawls.'),
        line('you', 'The lift will not help today. I need to reach the bench before the runs start.')
      ], [
        [line('narrator', 'You take the stairs and sign the entry sheet at 8:58, before the instruments finish warming.')],
        [line('you', 'Morgan, the lift queue is slow. I will be about five minutes behind.'),
          line('morgan', 'Noted. The bench assignments can flex until you are up.')],
        [line('narrator', 'You walk in at 9:20. The coats are off the hooks and no one was told.')]
      ]),
      { id: 'd1s2', type: 'task', room: 'breakRoom', with: ['keegan', 'casey'],
        title: 'Morning calibration chat',
        situation: 'Test gauges across three benches disagree by half a point. Keegan and Casey are debating tolerances over coffee.',
        scene: [
          line('keegan', 'Three benches, three readings, half a point apart. That is not a calibration.'),
          line('casey', 'I can trade a zeroing sequence if we swap bench diagnostics for a while.'),
          line('you', 'Keegan wants the strict walk. Casey wants a fast swap. Or I stay out of it.')
        ],
        choices: [
          { id: 'd1s2a', label: 'Walk strict tolerances with Keegan', time: 2, energy: 1, work: 3, late: 0, trust: { keegan: 15 },
            outcome: 'Keegan respects your patience and marks the exact reference baseline for you.',
            reply: [line('keegan', 'Good. Line by line against the reference. No shortcuts.'),
              line('narrator', 'You clear the strict tolerances together, slow and exact.')] },
          { id: 'd1s2b', label: 'Swap bench diagnostics with Casey', time: 2, energy: 2, work: 4, late: 0, trust: { casey: 11 },
            outcome: 'Casey shares a fast zeroing sequence that steadies two gauges.',
            reply: [line('casey', 'Zero here first, then span. Two gauges settle in a minute.'),
              line('narrator', 'You swap diagnostics and the two gauges steady under Casey\'s sequence.')] },
          { id: 'd1s2c', label: 'Pour coffee and stay out of it', time: 0, energy: 0, work: 0, late: 0, trust: {},
            outcome: 'You enjoy a quiet cup while the gauge mismatch stays unresolved.',
            reply: [line('narrator', 'You sip your coffee. The mismatch stays open on both benches.')] }
        ] },
      meeting(1, 'Morgan wants morning calibration baselines confirmed before sample runs start.', 'Join 10 minutes late with gauge readings', [
        line('morgan', 'Stand-up. I want the calibration baselines confirmed before sample runs start.'),
        line('keegan', 'Gauges are close but not clean. The paperwork should say so.'),
        line('morgan', 'So speak now with your figures, or join late and catch up.')
      ], [
        [line('morgan', 'That is the order I want. Brief, structured, on the record.'),
          line('keegan', 'The figures hold. That is all I ask.')],
        [line('narrator', 'You step in at the ten-minute mark with the gauge readings in hand.'),
          line('morgan', 'Late, but the readings are usable. Next item.')],
        [line('narrator', 'You pull out a chair twenty-five minutes in, after bench actions are assigned.'),
          line('morgan', 'You joined late with nothing. I have noted the gap.')]
      ]),
      { id: 'd1s4', type: 'task', room: 'openOffice', with: ['robin'],
        title: 'Baseline certificate filing',
        situation: 'Signed instrument certificates must go into the compliance drawer before evening lockup.',
        scene: [
          line('robin', 'Certificates go in the drawer before lockup. I can format tabs if you want help.'),
          line('you', 'Full filing is slow. The priority sheets keep the drawers compliant.')
        ],
        choices: [
          { id: 'd1s4a', label: 'Complete full baseline certificates', time: 4, energy: 4, work: 6, late: 0, trust: { morgan: 8 },
            outcome: 'Every bench certificate is stamped and filed ahead of schedule.',
            reply: [line('narrator', 'You stamp every certificate and file the lot before evening lockup.')] },
          { id: 'd1s4b', label: 'File priority bench sheets with Robin', time: 2, energy: 2, work: 4, late: 0, trust: { robin: 7, morgan: 4 },
            outcome: 'Robin formats the priority sheets neatly so active benches stay compliant.',
            reply: [line('robin', 'Tabs, stamps, filed. The active benches stay clean.'),
              line('narrator', 'Robin formats the priority sheets neatly and they go in the drawer.')] },
          { id: 'd1s4c', label: 'Leave calibration tags pending', time: 0, energy: 0, work: 0, late: 0, trust: { morgan: -5 },
            outcome: 'Unsigned tags hang on the gauges when Morgan locks up.',
            reply: [line('narrator', 'The tags stay unsigned on the gauges when the lights go out.')] }
        ] }
    ] },
    { slots: [
      clockIn(2, 'External audit badges appear at security downstairs without prior warning. How do you clock in?', [
        line('narrator', 'Audit badges appear at security without warning. The lift queue crawls again.'),
        line('you', 'An audit morning. If I am late, the floor sees it before the auditors do.')
      ], [
        [line('narrator', 'You take the stairs and sign the entry sheet before the badges finish printing.')],
        [line('you', 'Morgan, the lift queue is slow. I will be five minutes behind.'),
          line('morgan', 'Thanks for the word. The bench sheet can flex until you arrive.')],
        [line('narrator', 'You sign in at 9:20. The floor is already running and no one was told.')]
      ]),
      { id: 'd2s2', type: 'task', room: 'openOffice', with: ['keegan', 'robin'],
        title: 'Chain-of-custody check',
        situation: 'Visiting auditors have requested full sample traceability logs by late afternoon.',
        scene: [
          line('keegan', 'The auditors want full traceability by late afternoon. Custody logs first.'),
          line('robin', 'I can cut binder tabs quickly if we work the batches together.'),
          line('you', 'Full logs are deep. The priority batches matter most today.')
        ],
        choices: [
          { id: 'd2s2a', label: 'Cross-check custody logs with Keegan', time: 2, energy: 1, work: 3, late: 0, trust: { keegan: 13 },
            outcome: 'Keegan verifies every timestamp and signs the margin initials.',
            reply: [line('keegan', 'Timestamps first, initials after. Every line matches.'),
              line('narrator', 'Keegan verifies the custody logs and initials the margin.')] },
          { id: 'd2s2b', label: 'Assemble quick binder tabs with Robin', time: 2, energy: 2, work: 4, late: 0, trust: { robin: 7 },
            outcome: 'Robin organises crisp divider tabs across the last three batches.',
            reply: [line('robin', 'Tabs for the last three batches. Dividers, labels, done.'),
              line('narrator', 'You and Robin assemble the quick binder tabs in record time.')] },
          { id: 'd2s2c', label: 'Wait until auditors request specific rows', time: 0, energy: 0, work: 0, late: 0, trust: { morgan: -4 },
            outcome: 'Nothing is pulled ahead of time and the desk looks unprepared.',
            reply: [line('narrator', 'You wait to be asked. The desk stays empty-handed.')] }
        ] },
      meeting(2, 'The team regroups midday to compare notes before auditors inspect the main archive.', 'Join 10 minutes late with custody summary', [
        line('morgan', 'Midday regroup. The auditors inspect the main archive this afternoon.'),
        line('keegan', 'Custody notes should be shared before anyone walks in there.'),
        line('morgan', 'Decide your side, then we move.')
      ], [
        [line('morgan', 'Notes compared, agenda clear. That is how a stand-up runs.'),
          line('keegan', 'The custody notes hold. Good.')],
        [line('narrator', 'You join at the ten-minute mark with the custody summary in hand.'),
          line('morgan', 'Late, but the summary keeps the agenda moving.')],
        [line('morgan', 'Twenty-five minutes in with no summary. I have noted it.'),
          line('narrator', 'You pull out a chair after the actions are assigned.')]
      ]),
      { id: 'd2s4', type: 'task', room: 'managerOffice', with: ['morgan', 'keegan'],
        title: 'External audit submission',
        situation: 'Morgan needs the traceability submission on the table before the auditors wrap up.',
        scene: [
          line('morgan', 'The auditors wrap up soon. I need the traceability submission on the table.'),
          line('keegan', 'A short log risks gaps. The full binder is the safe play.'),
          line('you', 'The full binder is slow. The extract covers the primary lots.')
        ],
        choices: [
          { id: 'd2s4a', label: 'Deliver the complete traceability binder', time: 4, energy: 4, work: 8, late: 0, trust: { morgan: 9 },
            outcome: 'Auditors close the folder without a single finding and Morgan relaxes.',
            reply: [line('morgan', 'Complete and clean. The folder closes without a finding.')] },
          { id: 'd2s4b', label: 'Hand Morgan an abbreviated audit log', time: 2, energy: 2, work: 4, late: 0, trust: { morgan: 6 },
            rule: { ifTrust: 'keegan', below: 45, then: { morgan: -6 },
              note: 'Keegan points out unverified custody gaps in your short log right in front of Morgan.' },
            outcome: 'You submit a condensed custody extract covering the primary lots.',
            reply: [line('morgan', 'Condensed is acceptable. It covers the primary lots.')] },
          { id: 'd2s4c', label: 'Request an overnight audit extension', time: 0, energy: 0, work: 0, late: 0, trust: { morgan: -6 },
            outcome: 'The extension goes onto the official audit record and Morgan stiffens.',
            reply: [line('morgan', 'An extension goes on the official record. That is a surprise I do not want.')] }
        ] }
    ] },
    { slots: [
      clockIn(3, 'Final review morning arrives with a borderline production batch holding at dispatch. How do you start?', [
        line('narrator', 'Final review morning. Batch 14 holds at dispatch while the lab confirms moisture.'),
        line('you', 'A borderline batch. Today we decide with readings, not rumours.')
      ], [
        [line('narrator', 'You sign in early and head straight for the bench before the runs start.')],
        [line('you', 'Morgan, the lift is slow. I will be five minutes behind the start.'),
          line('morgan', 'Noted. The morning bench sheet can flex.')],
        [line('narrator', 'You clock in at 9:20. The bench is already warming and no one was told.')]
      ]),
      { id: 'd3s2', type: 'task', room: 'breakRoom', with: ['casey', 'robin'],
        title: 'Bench reading re-check',
        situation: 'Batch 14 sits right on the moisture threshold. Casey has raw sensor strips in the break room.',
        scene: [
          line('casey', 'Batch 14 sits right on the moisture threshold. Raw strips are here in the break room.'),
          line('robin', 'If it clears, I can format the waiver appendix in minutes.'),
          line('you', 'Verify the strips first, or paper the waiver blind.')
        ],
        choices: [
          { id: 'd3s2a', label: 'Re-verify raw sensor strips with Casey', time: 2, energy: 2, work: 4, late: 0, trust: { casey: 12 },
            outcome: 'Casey walks through the duplicate strips and confirms true moisture stability.',
            reply: [line('casey', 'Duplicate strips here. See? Moisture holds steady.'),
              line('narrator', 'Casey walks you through the strips and confirms the moisture.')] },
          { id: 'd3s2b', label: 'Format waiver appendix with Robin', time: 1, energy: 1, work: 2, late: 0, trust: { robin: 6, morgan: 3 },
            outcome: 'Robin lays out a clean cover sheet for afternoon review.',
            reply: [line('robin', 'Cover sheet, tabs, signature lines. It will be clean for review.'),
              line('narrator', 'Robin lays out the waiver appendix, tidy and ready.')] },
          { id: 'd3s2c', label: 'Skip the raw strip pre-check', time: 0, energy: 0, work: 0, late: 0, trust: { morgan: -3 },
            outcome: 'Raw readings stay unverified ahead of the decision meeting.',
            reply: [line('narrator', 'You skip the pre-check. The raw readings stay unverified.')] }
        ] },
      meeting(3, 'Morgan convenes final stand-up to decide whether Batch 14 clears or holds.', 'Join 10 minutes late with batch memo', [
        line('morgan', 'Final stand-up. Batch 14 clears or holds. Dispatch closes at five.'),
        line('casey', 'Strips are read. The bench is stable if you trust the calibration.'),
        line('morgan', 'Then decide. I want a ruling on the record, not a rumour.')
      ], [
        [line('morgan', 'Prepared and brief. That is the ruling I want on record.'),
          line('keegan', 'The figures hold. I will back that ruling.')] ,
        [line('narrator', 'You join at the ten-minute mark with the batch memo in hand.'),
          line('morgan', 'Late, but the memo keeps the agenda moving.')],
        [line('morgan', 'Twenty-five minutes in with no memo. I have noted the gap.'),
          line('narrator', 'You pull out a chair after the bench actions are assigned.')]
      ]),
      { id: 'd3s4', type: 'task', room: 'openOffice', with: ['morgan', 'casey'],
        title: 'Batch 14 waiver ruling',
        situation: 'Dispatch closes at five and Morgan needs a signed disposition report on Batch 14.',
        scene: [
          line('morgan', 'Dispatch closes at five. I need a signed disposition on Batch 14.'),
          line('casey', 'If the strips check out, release is fine. If not, we hold.'),
          line('you', 'Full release, a conditional hold, or leave it open. Pick one.')
        ],
        choices: [
          { id: 'd3s4a', label: 'Certify full batch release report', time: 4, energy: 4, work: 8, late: 0, trust: { morgan: 9 },
            rule: { ifTrust: 'casey', below: 50, then: { morgan: -5, keegan: -4 },
              note: 'Because you never synced with Casey, an uncalibrated bench strip undermines your release certificate.' },
            outcome: 'You file full release paperwork backed by documented moisture readings.',
            reply: [line('morgan', 'Full release, backed by the readings. That is what I sign.')] },
          { id: 'd3s4b', label: 'Issue a conditional hold report', time: 2, energy: 2, work: 5, late: 0, trust: { keegan: 6, casey: 5, morgan: 4 },
            outcome: 'Your conservative hold protects compliance while isolating safe sub-lots.',
            reply: [line('casey', 'Conditional hold is the safe call. Sub-lots stay isolated.'),
              line('morgan', 'Conservative and clean. I can sign that.')] },
          { id: 'd3s4c', label: 'Leave Batch 14 disposition undecided', time: 0, energy: 0, work: 0, late: 0, trust: { morgan: -7 },
            outcome: 'Dispatch misses its window with no signed ruling on file.',
            reply: [line('morgan', 'No ruling on file and dispatch misses its window. Noted.'),
              line('narrator', 'Batch 14 stays undecided as the clock runs past five.')] }
        ] }
    ] }
  ]
};
