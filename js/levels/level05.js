// Level 5: the reference office. One manager, three colleagues, four decisions a day.
// Shape is documented in docs/levels.md.

const line = (who, text) => ({ who, text });

// Same costs and trust every morning; the story and wording change per day.
const clockIn = (day, situation, scene, options) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Lobby clock-in',
  situation, scene,
  choices: [
    { id: `d${day}s1a`, label: options[0].label, time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: options[0].outcome, reply: options[0].reply },
    { id: `d${day}s1b`, label: options[1].label, time: 0, energy: 1, work: 0, late: 5, trust: { sina: 3 },
      outcome: options[1].outcome, reply: options[1].reply },
    { id: `d${day}s1c`, label: options[2].label, time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: options[2].outcome, reply: options[2].reply }
  ]
});

const meeting = (day, lateLabel, situation, scene, options) => ({
  id: `d${day}s3`, type: 'meeting', room: 'meetingRoom', with: ['sina', 'erin', 'jules', 'sam'],
  title: 'Team meeting',
  situation, scene,
  choices: [
    { id: `d${day}s3a`, label: options[0].label, time: 2, energy: 2, work: 1, late: 0, trust: { sina: 8 },
      outcome: options[0].outcome, reply: options[0].reply },
    { id: `d${day}s3b`, label: lateLabel, time: 1, energy: 1, work: 1, late: 10, trust: { sina: 3 },
      outcome: options[1].outcome, reply: options[1].reply },
    { id: `d${day}s3c`, label: options[2].label, time: 0, energy: 0, work: 0, late: 25, trust: { sina: -4 },
      outcome: options[2].outcome, reply: options[2].reply }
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
      clockIn(1, 'The lobby clock is ticking and the lift queue is long. How do you start the day?', [
        line('narrator', 'It is 8:52. The lift queue is long and the lobby clock is ticking.'),
        line('you', 'Eight minutes, one lift, and a queue of twenty.')
      ], [
        { label: 'Arrive early', outcome: 'You are at your desk before the floor fills up.',
          reply: [line('narrator', 'You reach your desk at 8:59, before the floor fills up.')] },
        { label: 'Notify Dr Sina of a 5-minute delay', outcome: 'Dr Sina replies with a thumbs-up. Early notice always goes down well.',
          reply: [line('you', 'Lift queue is out the door. I will be five minutes.'),
            line('sina', 'Noted. Thank you for telling me early.')] },
        { label: 'Clock in 20 minutes late', outcome: 'You slip in quietly. The attendance log does not forget.',
          reply: [line('narrator', 'You join the queue and the reader stamps 9:20. No message was sent.')] }
      ]),
      { id: 'd1s2', type: 'task', room: 'openOffice', with: ['erin', 'jules'],
        title: 'Open Office handover',
        situation: 'A half-finished project lands on your desk with a two-line note. Who do you turn to?',
        scene: [
          line('erin', 'The note only says finish. It does not say which part comes first.'),
          line('jules', 'I can look it over with you. A mess usually clears faster.'),
          line('you', 'Three pages of handover and no starting point.')
        ],
        choices: [
          { id: 'd1s2a', label: 'Ask Erin for a checklist', time: 2, energy: 1, work: 3, late: 0, trust: { erin: 12 },
            outcome: 'Erin is surprised you asked. The checklist is strict and very useful.',
            reply: [line('erin', 'Use the checklist. If you follow it, the work will hold.')] },
          { id: 'd1s2b', label: 'Ask Jules to pair', time: 2, energy: 2, work: 4, late: 0, trust: { jules: 8 },
            outcome: 'Jules pulls up a chair and you untangle the handover together.',
            reply: [line('jules', 'Pull up a chair. We can untangle it together.')] },
          { id: 'd1s2c', label: 'Take notes for later', time: 0, energy: 0, work: 0, late: 0, trust: {},
            outcome: 'The notes are tidy. The work has not moved.',
            reply: [line('narrator', 'The notes are tidy. The work has not moved.')] }
        ] },
      meeting(1, 'Join 10 minutes late with a summary',
        'The first team meeting of the week starts in two minutes and your notes are not ready.', [
          line('sina', 'The meeting starts in two minutes. We need a clear update.'),
          line('jules', 'A short summary will help us catch up.'),
          line('you', 'The notes are not ready yet.')
        ], [
          { label: 'Attend prepared', outcome: 'You open with a clear update. Dr Sina writes your name next to two action items.',
            reply: [line('sina', 'A clear opening. I will put your name beside two actions.')] },
          { label: 'Join 10 minutes late with a summary', outcome: 'You catch up fast, and the short summary helps.',
            reply: [line('sina', 'The summary helps, even with the late start.')] },
          { label: 'Join 25 minutes late', outcome: 'The meeting is nearly over. Dr Sina glances at the clock.',
            reply: [line('sina', 'The meeting is nearly over. I have noted the time.')] }
        ]),
      { id: 'd1s4', type: 'task', room: 'openOffice', with: ['sam'],
        title: 'End-of-day brief',
        situation: 'Dr Sina wants a brief on the handover before leaving for the day. You have what is left of the day.',
        scene: [
          line('sam', 'Dr Sina wants the brief before the end of the day. I can read a draft if it helps.'),
          line('you', 'It is four already, and the brief is a blank page.')
        ],
        choices: [
          { id: 'd1s4a', label: 'Deliver a polished brief', time: 4, energy: 4, work: 7, late: 0, trust: { sina: 9 },
            outcome: 'Dr Sina forwards the brief upward without a single edit.',
            reply: [line('sina', 'It needs no edits. This goes up as it is.')] },
          { id: 'd1s4b', label: 'Send a usable draft', time: 2, energy: 2, work: 4, late: 0, trust: { sam: 4 },
            outcome: 'Sam skims the draft and adds two practical fixes.',
            reply: [line('sam', 'The draft is usable. I added two practical fixes.')] },
          { id: 'd1s4c', label: 'Defer the brief and document the blocker', time: 0, energy: 0, work: 0, late: 0, trust: { sina: -5 },
            outcome: 'The blocker is written down. Dr Sina leaves without the brief.',
            reply: [line('sina', 'The blocker is on record. I am leaving without the brief I asked for.')] }
        ] }
    ] },
    { slots: [
      clockIn(2, 'The lobby clock is ticking and the lift queue is long. How do you start the day?', [
        line('narrator', 'Day two. The lift is still slow and the queue is back at the clock.'),
        line('you', 'The desk is close, but the morning is already tight.')
      ], [
        { label: 'Arrive early', outcome: 'You are at your desk before the floor fills up.',
          reply: [line('narrator', 'You are at your desk before the floor fills up again.')] },
        { label: 'Notify Dr Sina of a 5-minute delay', outcome: 'Dr Sina replies with a thumbs-up. Early notice always goes down well.',
          reply: [line('you', 'The lift is slow. I will be five minutes.'),
            line('sina', 'Thanks for the heads-up. I will keep your slot open.')] },
        { label: 'Clock in 20 minutes late', outcome: 'You slip in quietly. The attendance log does not forget.',
          reply: [line('narrator', 'You wait out the queue and the log stamps 9:20. No message was sent.')] }
      ]),
      { id: 'd2s2', type: 'task', room: 'managerOffice', with: ['sina', 'jules'],
        title: 'Deadline change',
        situation: 'The client moved the deadline forward by two days. Yesterday\'s plan no longer fits.',
        scene: [
          line('sina', 'The client moved the deadline two days forward. The old list cannot stand.'),
          line('jules', 'Give me the new dates and I can sort the queue.'),
          line('you', 'Two days gone, and the list was already full.')
        ],
        choices: [
          { id: 'd2s2a', label: 'Reprioritize with Dr Sina', time: 2, energy: 1, work: 3, late: 0, trust: { sina: 6 },
            outcome: 'Ten minutes with Dr Sina and the list is in a new, sensible order.',
            reply: [line('sina', 'Ten minutes and the order makes sense. Good.')] },
          { id: 'd2s2b', label: 'Ask Jules to triage', time: 2, energy: 2, work: 4, late: 0, trust: { jules: 7 },
            outcome: 'Jules sorts the queue into now, next and never.',
            reply: [line('jules', 'Now, next, never. The queue is sorted.')] },
          { id: 'd2s2c', label: 'Keep the old plan', time: 0, energy: 0, work: 0, late: 0, trust: { sina: -5 },
            outcome: 'You carry on as before. Dr Sina notices nothing has shifted.',
            reply: [line('sina', 'The deadline moved and your list did not. I noticed.')] }
        ] },
      meeting(2, 'Join 10 minutes late and explain the change',
        'The team is meeting about the new deadline and you are still rewriting your list.', [
          line('sina', 'We are meeting on the new deadline. I need a clear update.'),
          line('jules', 'The revised list will help us move faster.'),
          line('you', 'My list is still being rewritten.')
        ], [
          { label: 'Attend prepared', outcome: 'You open with a clear update. Dr Sina writes your name next to two action items.',
            reply: [line('sina', 'A clear update. I will put your name beside two actions.')] },
          { label: 'Join 10 minutes late and explain the change', outcome: 'You catch up fast, and the short summary helps.',
            reply: [line('sina', 'The change is clear. The summary helps.')] },
          { label: 'Join 25 minutes late', outcome: 'The meeting is nearly over. Dr Sina glances at the clock.',
            reply: [line('sina', 'We covered the new deadline without you. Ask Jules for the notes.')] }
        ]),
      { id: 'd2s4', type: 'task', room: 'openOffice', with: ['sam'],
        title: 'Client report',
        situation: 'The client report is due under the new deadline. How much of it goes out today?',
        scene: [
          line('sam', 'The report is due under the new deadline. The key section is still rough.'),
          line('you', 'A whole report, or the one section the client will read first.')
        ],
        choices: [
          { id: 'd2s4a', label: 'Finish the priority report', time: 4, energy: 4, work: 8, late: 0, trust: { sina: 9 },
            outcome: 'The full report goes out. Dr Sina tells the client it is early.',
            reply: [line('sina', 'The full report is out. I told the client it is early.')] },
          { id: 'd2s4b', label: 'Ship the most important section', time: 2, energy: 2, work: 5, late: 0, trust: { sam: 4 },
            outcome: 'Sam checks the key section and it ships clean.',
            reply: [line('sam', 'I checked the key section. It ships clean.')] },
          { id: 'd2s4c', label: 'Defer delivery and log the new deadline', time: 0, energy: 0, work: 0, late: 0, trust: { sina: -6 },
            outcome: 'The deadline is logged. The report is not started.',
            reply: [line('sina', 'The deadline is logged. The report is not started.')] }
        ] }
    ] },
    { slots: [
      clockIn(3, 'The lobby clock is ticking and the lift queue is long. How do you start the day?', [
        line('narrator', 'Day three. The review is today and the lift queue is slow again.'),
        line('you', 'I need a clean start before the meeting.')
      ], [
        { label: 'Arrive early', outcome: 'You are at your desk before the floor fills up.',
          reply: [line('narrator', 'You reach your desk at 8:58, ahead of the review.')] },
        { label: 'Notify Dr Sina of a 5-minute delay', outcome: 'Dr Sina replies with a thumbs-up. Early notice always goes down well.',
          reply: [line('you', 'I am five minutes behind. I am telling you now.'),
            line('sina', 'Thank you for the notice. The review can wait a few minutes.')] },
        { label: 'Clock in 20 minutes late', outcome: 'You slip in quietly. The attendance log does not forget.',
          reply: [line('narrator', 'You join the queue and clock in at 9:20. No message was sent.')] }
      ]),
      { id: 'd3s2', type: 'task', room: 'openOffice', with: ['erin', 'sina'],
        title: 'Conflicting feedback',
        situation: 'Erin says your numbers are wrong. You think the evidence is on your side.',
        scene: [
          line('erin', 'Your numbers are wrong. I need to see the evidence before I agree.'),
          line('sina', 'I will make the call, but I need the facts in front of me.'),
          line('you', 'Erin is across the desk. Dr Sina has the door open. Both are waiting.')
        ],
        choices: [
          { id: 'd3s2a', label: 'Ask Erin to review the evidence', time: 2, energy: 2, work: 4, late: 0, trust: { erin: 13 },
            outcome: 'Erin goes through it line by line and finds you were mostly right.',
            reply: [line('erin', 'I will go through it line by line. If you are right, I will say so.')] },
          { id: 'd3s2b', label: 'Take the evidence directly to Dr Sina', time: 1, energy: 1, work: 3, late: 0, trust: { sina: 7 },
            rule: { ifTrust: 'erin', below: 45, then: { sina: -4 },
              note: 'Erin has already given Dr Sina the other side, so your evidence lands flatter than it should.' },
            outcome: 'Dr Sina reads the evidence and makes a call.',
            reply: [line('sina', 'I will read the evidence and make a call.')] },
          { id: 'd3s2c', label: 'Record the disagreement and defer', time: 0, energy: 0, work: 0, late: 0, trust: { sina: -3 },
            outcome: 'The disagreement is on file. Nobody is any wiser.',
            reply: [line('sina', 'The disagreement is on file. That does not move the work.')] }
        ] },
      meeting(3, 'Join 10 minutes late with a revised plan',
        'The last meeting before the review. The revised plan is still open on your screen.', [
          line('sina', 'This is the last meeting before review. I need a clear update.'),
          line('erin', 'The numbers still need one more pass.'),
          line('jules', 'A short summary will help us catch up.'),
          line('you', 'The revised plan is still open on my screen.')
        ], [
          { label: 'Attend prepared', outcome: 'You open with a clear update. Dr Sina writes your name next to two action items.',
            reply: [line('sina', 'Prepared, on the last day. That is what I will remember at review.')] },
          { label: 'Join 10 minutes late with a revised plan', outcome: 'You catch up fast, and the short summary helps.',
            reply: [line('sina', 'The revised plan helps, even with the late start.')] },
          { label: 'Join 25 minutes late', outcome: 'The meeting is nearly over. Dr Sina glances at the clock.',
            reply: [line('sina', 'The last meeting before review, and you missed most of it.')] }
        ]),
      { id: 'd3s4', type: 'task', room: 'openOffice', with: ['sam'],
        title: 'Final delivery',
        situation: 'Review day. Whatever leaves your desk this afternoon is what gets judged.',
        scene: [
          line('sam', 'Review is this afternoon. Whatever leaves your desk is what gets judged.'),
          line('you', 'One afternoon left, and more work than afternoon.')
        ],
        choices: [
          { id: 'd3s4a', label: 'Finish the highest-impact work', time: 4, energy: 4, work: 9, late: 0, trust: { sina: 10 },
            outcome: 'The big piece is done. Dr Sina closes the laptop with a smile.',
            reply: [line('sina', 'The big piece is done, and done well. That is the week I hoped for.')] },
          { id: 'd3s4b', label: 'Send the critical items and flag follow-up', time: 2, energy: 2, work: 5, late: 0, trust: { sam: 5 },
            outcome: 'The critical items land and Sam picks up the follow-up list.',
            reply: [line('sam', 'The critical items are in. I will take the follow-up list.')] },
          { id: 'd3s4c', label: 'Flag the unfinished work', time: 0, energy: 0, work: 0, late: 0, trust: { sina: -7 },
            outcome: 'You flag what is missing. It is an honest, thin delivery.',
            reply: [line('sina', 'Honest, at least. It is still a thin delivery.')] }
        ] }
    ] }
  ]
};
