// Level 5: the reference office. One manager, three colleagues, four decisions a day.
// Shape is documented in docs/levels.md.

const clockIn = (day) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Lobby clock-in',
  situation: 'The lobby clock is ticking and the lift queue is long. How do you start the day?',
  choices: [
    { id: `d${day}s1a`, label: 'Arrive early', time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You are at your desk before the floor fills up.' },
    { id: `d${day}s1b`, label: 'Notify Dr Sina of a 5-minute delay', time: 0, energy: 1, work: 0, late: 5, trust: { sina: 3 },
      outcome: 'Dr Sina replies with a thumbs-up. Early notice always goes down well.' },
    { id: `d${day}s1c`, label: 'Clock in 20 minutes late', time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'You slip in quietly. The attendance log does not forget.' }
  ]
});

const meeting = (day, lateLabel, situation) => ({
  id: `d${day}s3`, type: 'meeting', room: 'meetingRoom', with: ['sina', 'erin', 'jules', 'sam'],
  title: 'Team meeting',
  situation,
  choices: [
    { id: `d${day}s3a`, label: 'Attend prepared', time: 2, energy: 2, work: 1, late: 0, trust: { sina: 8 },
      outcome: 'You open with a clear update. Dr Sina writes your name next to two action items.' },
    { id: `d${day}s3b`, label: lateLabel, time: 1, energy: 1, work: 1, late: 10, trust: { sina: 3 },
      outcome: 'You catch up fast, and the short summary helps.' },
    { id: `d${day}s3c`, label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { sina: -4 },
      outcome: 'The meeting is nearly over. Dr Sina glances at the clock.' }
  ]
});

export default {
  id: 'level05',
  number: 5,
  title: 'The Full Office',
  summary: 'One manager, three colleagues and a team meeting every day.',
  budgets: { time: 8, energy: 7 },
  workTarget: { intern: 7, freshGraduate: 8, experienced: 9 },
  rooms: ['lobby', 'openOffice', 'meetingRoom', 'managerOffice'],
  cast: [
    { id: 'sina', name: 'Dr Sina', kind: 'boss', title: 'Manager', startTrust: 55, home: 'managerOffice',
      style: 'Values early, concise updates and reliable delivery.' },
    { id: 'erin', name: 'Erin', kind: 'colleague', title: 'Reviewer', startTrust: 35, home: 'openOffice',
      style: 'Detail-oriented and slow to trust. Dr Sina listens to Erin.' },
    { id: 'jules', name: 'Jules', kind: 'colleague', title: 'Teammate', startTrust: 65, home: 'openOffice',
      style: 'Supportive, likes pairing and is good at sorting a messy queue.' },
    { id: 'sam', name: 'Sam', kind: 'colleague', title: 'Specialist', startTrust: 50, home: 'openOffice',
      style: 'Quiet expert. Gives practical feedback, but only when asked.' }
  ],
  days: [
    { slots: [
      clockIn(1),
      { id: 'd1s2', type: 'task', room: 'openOffice', with: ['erin', 'jules'],
        title: 'Open Office handover',
        situation: 'A half-finished project lands on your desk with a two-line note. Who do you turn to?',
        choices: [
          { id: 'd1s2a', label: 'Ask Erin for a checklist', time: 2, energy: 1, work: 3, late: 0, trust: { erin: 12 },
            outcome: 'Erin is surprised you asked. The checklist is strict and very useful.' },
          { id: 'd1s2b', label: 'Ask Jules to pair', time: 2, energy: 2, work: 4, late: 0, trust: { jules: 8 },
            outcome: 'Jules pulls up a chair and you untangle the handover together.' },
          { id: 'd1s2c', label: 'Take notes for later', time: 0, energy: 0, work: 0, late: 0, trust: {},
            outcome: 'The notes are tidy. The work has not moved.' }
        ] },
      meeting(1, 'Join 10 minutes late with a summary',
        'The first team meeting of the week starts in two minutes and your notes are not ready.'),
      { id: 'd1s4', type: 'task', room: 'openOffice', with: ['sam'],
        title: 'End-of-day brief',
        situation: 'Dr Sina wants a brief on the handover before leaving for the day. You have what is left of the day.',
        choices: [
          { id: 'd1s4a', label: 'Deliver a polished brief', time: 4, energy: 4, work: 7, late: 0, trust: { sina: 9 },
            outcome: 'Dr Sina forwards the brief upward without a single edit.' },
          { id: 'd1s4b', label: 'Send a usable draft', time: 2, energy: 2, work: 4, late: 0, trust: { sam: 4 },
            outcome: 'Sam skims the draft and adds two practical fixes.' },
          { id: 'd1s4c', label: 'Defer the brief and document the blocker', time: 0, energy: 0, work: 0, late: 0, trust: { sina: -5 },
            outcome: 'The blocker is written down. Dr Sina leaves without the brief.' }
        ] }
    ] },
    { slots: [
      clockIn(2),
      { id: 'd2s2', type: 'task', room: 'managerOffice', with: ['sina', 'jules'],
        title: 'Deadline change',
        situation: 'The client moved the deadline forward by two days. Yesterday\'s plan no longer fits.',
        choices: [
          { id: 'd2s2a', label: 'Reprioritize with Dr Sina', time: 2, energy: 1, work: 3, late: 0, trust: { sina: 6 },
            outcome: 'Ten minutes with Dr Sina and the list is in a new, sensible order.' },
          { id: 'd2s2b', label: 'Ask Jules to triage', time: 2, energy: 2, work: 4, late: 0, trust: { jules: 7 },
            outcome: 'Jules sorts the queue into now, next and never.' },
          { id: 'd2s2c', label: 'Keep the old plan', time: 0, energy: 0, work: 0, late: 0, trust: { sina: -5 },
            outcome: 'You carry on as before. Dr Sina notices nothing has shifted.' }
        ] },
      meeting(2, 'Join 10 minutes late and explain the change',
        'The team is meeting about the new deadline and you are still rewriting your list.'),
      { id: 'd2s4', type: 'task', room: 'openOffice', with: ['sam'],
        title: 'Client report',
        situation: 'The client report is due under the new deadline. How much of it goes out today?',
        choices: [
          { id: 'd2s4a', label: 'Finish the priority report', time: 4, energy: 4, work: 8, late: 0, trust: { sina: 9 },
            outcome: 'The full report goes out. Dr Sina tells the client it is early.' },
          { id: 'd2s4b', label: 'Ship the most important section', time: 2, energy: 2, work: 5, late: 0, trust: { sam: 4 },
            outcome: 'Sam checks the key section and it ships clean.' },
          { id: 'd2s4c', label: 'Defer delivery and log the new deadline', time: 0, energy: 0, work: 0, late: 0, trust: { sina: -6 },
            outcome: 'The deadline is logged. The report is not started.' }
        ] }
    ] },
    { slots: [
      clockIn(3),
      { id: 'd3s2', type: 'task', room: 'openOffice', with: ['erin', 'sina'],
        title: 'Conflicting feedback',
        situation: 'Erin says your numbers are wrong. You think the evidence is on your side.',
        choices: [
          { id: 'd3s2a', label: 'Ask Erin to review the evidence', time: 2, energy: 2, work: 4, late: 0, trust: { erin: 13 },
            outcome: 'Erin goes through it line by line and finds you were mostly right.' },
          { id: 'd3s2b', label: 'Take the evidence directly to Dr Sina', time: 1, energy: 1, work: 3, late: 0, trust: { sina: 7 },
            rule: { ifTrust: 'erin', below: 45, then: { sina: -4 },
              note: 'Erin has already given Dr Sina the other side, so your evidence lands flatter than it should.' },
            outcome: 'Dr Sina reads the evidence and makes a call.' },
          { id: 'd3s2c', label: 'Record the disagreement and defer', time: 0, energy: 0, work: 0, late: 0, trust: { sina: -3 },
            outcome: 'The disagreement is on file. Nobody is any wiser.' }
        ] },
      meeting(3, 'Join 10 minutes late with a revised plan',
        'The last meeting before the review. The revised plan is still open on your screen.'),
      { id: 'd3s4', type: 'task', room: 'openOffice', with: ['sam'],
        title: 'Final delivery',
        situation: 'Review day. Whatever leaves your desk this afternoon is what gets judged.',
        choices: [
          { id: 'd3s4a', label: 'Finish the highest-impact work', time: 4, energy: 4, work: 9, late: 0, trust: { sina: 10 },
            outcome: 'The big piece is done. Dr Sina closes the laptop with a smile.' },
          { id: 'd3s4b', label: 'Send the critical items and flag follow-up', time: 2, energy: 2, work: 5, late: 0, trust: { sam: 5 },
            outcome: 'The critical items land and Sam picks up the follow-up list.' },
          { id: 'd3s4c', label: 'Flag the unfinished work', time: 0, energy: 0, work: 0, late: 0, trust: { sina: -7 },
            outcome: 'You flag what is missing. It is an honest, thin delivery.' }
        ] }
    ] }
  ]
};
