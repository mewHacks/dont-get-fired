// Level 5: the reference office. One manager, three colleagues, four decisions a day.
// Shape is documented in docs/levels.md.

const line = (who, text) => ({ who, text });

// Same costs and trust every morning; the story and wording change per day.
const clockIn = (day, situation, scene, options) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Morning clock-in',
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
  title: 'Full Office',
  summary: 'One manager, three colleagues and a team meeting every single day.',
  budgets: { time: 8, energy: 7 },
  workTarget: { intern: 7, freshGraduate: 8, experienced: 9 },
  rooms: ['lobby', 'openOffice', 'meetingRoom', 'managerOffice'],
  cast: [
    { id: 'sina', name: 'Dr Sina', kind: 'boss', title: 'Manager', startTrust: 55, home: 'managerOffice',
      style: 'Likes short updates early and work that actually gets done.' },
    { id: 'erin', name: 'Nurul', kind: 'colleague', title: 'Checker', startTrust: 35, home: 'openOffice',
      style: 'Very detailed and slow to trust. Dr Sina listens to Nurul.' },
    { id: 'jules', name: 'Darren', kind: 'colleague', title: 'Teammate', startTrust: 65, home: 'openOffice',
      style: 'Friendly, likes teaming up and is good at sorting messy work.' },
    { id: 'sam', name: 'Kavitha', kind: 'colleague', title: 'Specialist', startTrust: 50, home: 'openOffice',
      style: 'Quiet expert. Gives very useful advice, but only if you ask.' }
  ],
  days: [
    { slots: [
      clockIn(1, 'The clock is ticking and the lift queue is long. How do you start the day?', [
        line('narrator', '8:52. Long lift queue and the lobby clock is ticking.'),
        line('you', 'Eight minutes, one lift, twenty people. Aiyo.')
      ], [
        { label: 'Come in early', outcome: 'You\'re at your desk before the office fills up.',
          reply: [line('narrator', 'You reach at 8:59, before the office gets noisy.')] },
        { label: 'Message Dr Sina: "5 minutes late"', outcome: 'Dr Sina sends a thumbs-up. Telling early always helps.',
          reply: [line('you', 'Lift queue until outside. I\'ll be five minutes.'),
            line('sina', 'Okay. Thanks for telling me early.')] },
        { label: 'Reach 20 minutes late', outcome: 'You sneak in quietly. The attendance system still knows.',
          reply: [line('narrator', 'You queue and the scanner says 9:20. You didn\'t message anyone.')] }
      ]),
      { id: 'd1s2', type: 'task', room: 'openOffice', with: ['erin', 'jules'],
        title: 'Someone else\'s half-done work',
        situation: 'A half-finished project lands on your desk with a two-line note. Who do you ask?',
        scene: [
          line('erin', 'The note just says "finish". Never say which part first.'),
          line('jules', 'I can see with you. Messy work is faster with two people.'),
          line('you', 'Three pages of handover and don\'t know where to start.')
        ],
        choices: [
          { id: 'd1s2a', label: 'Ask Nurul for a checklist', time: 2, energy: 1, work: 3, late: 0, trust: { erin: 12 },
            outcome: 'Nurul is surprised you asked. The checklist is strict but very useful.',
            reply: [line('erin', 'Follow my checklist. If you follow properly, it will work.')] },
          { id: 'd1s2b', label: 'Ask Darren to sit with you', time: 2, energy: 2, work: 4, late: 0, trust: { jules: 8 },
            outcome: 'Darren pulls up a chair and you sort out the mess together.',
            reply: [line('jules', 'Come, I sit with you. We sort it out.')] },
          { id: 'd1s2c', label: 'Just take notes first', time: 0, energy: 0, work: 0, late: 0, trust: {},
            outcome: 'Your notes are very pretty. The work hasn\'t moved.',
            reply: [line('narrator', 'Your notes are very pretty. The work hasn\'t moved.')] }
        ] },
      meeting(1, 'Join 10 minutes late with a summary',
        'The week\'s first team meeting starts in two minutes and you\'re not ready.', [
          line('sina', 'Meeting in two minutes. I need a clear update.'),
          line('jules', 'A short summary will help you catch up.'),
          line('you', 'My notes not ready yet.')
        ], [
          { label: 'Come prepared', outcome: 'You give a clear update. Dr Sina puts your name on two tasks.',
            reply: [line('sina', 'Good clear start. I\'ll put you on two of these.')] },
          { label: 'Join 10 minutes late with a summary', outcome: 'You catch up fast, and your short summary helps.',
            reply: [line('sina', 'The summary helps, even though you\'re late.')] },
          { label: 'Join 25 minutes late', outcome: 'The meeting is almost over. Dr Sina looks at the clock.',
            reply: [line('sina', 'We\'re almost done. I\'ve noted the time.')] }
        ]),
      { id: 'd1s4', type: 'task', room: 'openOffice', with: ['sam'],
        title: 'End-of-day report',
        situation: 'Dr Sina wants a report on that project before going home. Time is running out.',
        scene: [
          line('sam', 'Dr Sina wants the report before going back. I can read your draft if you want.'),
          line('you', 'Four o\'clock already, and the page is still empty.')
        ],
        choices: [
          { id: 'd1s4a', label: 'Write a proper report', time: 4, energy: 4, work: 7, late: 0, trust: { sina: 9 },
            outcome: 'Dr Sina forwards it to the big boss without changing one word.',
            reply: [line('sina', 'No need to edit. I\'m sending it up as it is.')] },
          { id: 'd1s4b', label: 'Send a rough draft', time: 2, energy: 2, work: 4, late: 0, trust: { sam: 4 },
            outcome: 'Kavitha skims it and adds two useful fixes.',
            reply: [line('sam', 'The draft can use. I added two small fixes.')] },
          { id: 'd1s4c', label: 'Just write why it\'s late', time: 0, energy: 0, work: 0, late: 0, trust: { sina: -5 },
            outcome: 'You write down what\'s stuck. Dr Sina goes home without the report.',
            reply: [line('sina', 'So you wrote why it\'s late. I\'m still going home without my report.')] }
        ] }
    ] },
    { slots: [
      clockIn(2, 'The clock is ticking and the lift queue is long. How do you start the day?', [
        line('narrator', 'Day two. Lift still slow, queue still long.'),
        line('you', 'Desk is just upstairs, but the morning is tight.')
      ], [
        { label: 'Come in early', outcome: 'You\'re at your desk before the office fills up.',
          reply: [line('narrator', 'You\'re at your desk early again.')] },
        { label: 'Message Dr Sina: "5 minutes late"', outcome: 'Dr Sina sends a thumbs-up. Telling early always helps.',
          reply: [line('you', 'Lift slow. I\'ll be five minutes.'),
            line('sina', 'Thanks for the heads-up. I\'ll save your part.')] },
        { label: 'Reach 20 minutes late', outcome: 'You sneak in quietly. The attendance system still knows.',
          reply: [line('narrator', 'You wait out the queue and clock in at 9:20. No message sent.')] }
      ]),
      { id: 'd2s2', type: 'task', room: 'managerOffice', with: ['sina', 'jules'],
        title: 'Deadline moved earlier!',
        situation: 'The client wants it two days earlier. Yesterday\'s plan is useless now.',
        scene: [
          line('sina', 'Client moved the deadline two days earlier. The old plan cannot already.'),
          line('jules', 'Give me the new dates, I can rearrange the list.'),
          line('you', 'Two days gone, and we were full already.')
        ],
        choices: [
          { id: 'd2s2a', label: 'Redo the plan with Dr Sina', time: 2, energy: 1, work: 3, late: 0, trust: { sina: 6 },
            outcome: 'Ten minutes with Dr Sina and the plan makes sense again.',
            reply: [line('sina', 'Ten minutes and it\'s sorted. Good.')] },
          { id: 'd2s2b', label: 'Ask Darren to sort it', time: 2, energy: 2, work: 4, late: 0, trust: { jules: 7 },
            outcome: 'Darren splits it into now, later and forget it.',
            reply: [line('jules', 'Now, later, forget it. Done sorting.')] },
          { id: 'd2s2c', label: 'Stick to the old plan', time: 0, energy: 0, work: 0, late: 0, trust: { sina: -5 },
            outcome: 'You carry on like nothing happened. Dr Sina notices.',
            reply: [line('sina', 'Deadline changed and your list didn\'t? I noticed, you know.')] }
        ] },
      meeting(2, 'Join 10 minutes late and explain',
        'The team is discussing the new deadline and you\'re still fixing your list.', [
          line('sina', 'We\'re talking about the new deadline. I need a clear update.'),
          line('jules', 'The new list will help us move faster.'),
          line('you', 'I\'m still fixing my list.')
        ], [
          { label: 'Come prepared', outcome: 'You give a clear update. Dr Sina puts your name on two tasks.',
            reply: [line('sina', 'Clear update. I\'ll put you on two of these.')] },
          { label: 'Join 10 minutes late and explain', outcome: 'You catch up fast, and your short summary helps.',
            reply: [line('sina', 'Now it\'s clear. The summary helps.')] },
          { label: 'Join 25 minutes late', outcome: 'The meeting is almost over. Dr Sina looks at the clock.',
            reply: [line('sina', 'We decided without you already. Get the notes from Darren.')] }
        ]),
      { id: 'd2s4', type: 'task', room: 'openOffice', with: ['sam'],
        title: 'The client report',
        situation: 'The client report is due at the new, earlier time. How much do you send today?',
        scene: [
          line('sam', 'Report is due already. The main part is still rough.'),
          line('you', 'Send the whole thing, or just the part the client reads first.')
        ],
        choices: [
          { id: 'd2s4a', label: 'Finish the whole report', time: 4, energy: 4, work: 8, late: 0, trust: { sina: 9 },
            outcome: 'The full report goes out. Dr Sina tells the client it\'s early.',
            reply: [line('sina', 'Full report sent. I told the client we\'re early.')] },
          { id: 'd2s4b', label: 'Send the most important part', time: 2, energy: 2, work: 5, late: 0, trust: { sam: 4 },
            outcome: 'Kavitha checks the key part and it goes out clean.',
            reply: [line('sam', 'I checked the important part. Can send.')] },
          { id: 'd2s4c', label: 'Don\'t send, just note the date', time: 0, energy: 0, work: 0, late: 0, trust: { sina: -6 },
            outcome: 'You noted the new deadline. The report isn\'t even started.',
            reply: [line('sina', 'You noted the new deadline. The report isn\'t even started.')] }
        ] }
    ] },
    { slots: [
      clockIn(3, 'The clock is ticking and the lift queue is long. How do you start the day?', [
        line('narrator', 'Day three. Review day, and the lift is slow again.'),
        line('you', 'I need a calm start before the meeting.')
      ], [
        { label: 'Come in early', outcome: 'You\'re at your desk before the office fills up.',
          reply: [line('narrator', 'You reach at 8:58, ready for the review.')] },
        { label: 'Message Dr Sina: "5 minutes late"', outcome: 'Dr Sina sends a thumbs-up. Telling early always helps.',
          reply: [line('you', 'I\'m five minutes behind. Telling you now.'),
            line('sina', 'Thanks for telling. The review can wait a bit.')] },
        { label: 'Reach 20 minutes late', outcome: 'You sneak in quietly. The attendance system still knows.',
          reply: [line('narrator', 'You queue and clock in at 9:20. No message sent.')] }
      ]),
      { id: 'd3s2', type: 'task', room: 'openOffice', with: ['erin', 'sina'],
        title: 'Nurul says you\'re wrong',
        situation: 'Nurul says your numbers are wrong. You think you\'re right.',
        scene: [
          line('erin', 'Your numbers are wrong lah. Show me proof first.'),
          line('sina', 'I\'ll decide, but show me the facts.'),
          line('you', 'Nurul is across the desk. Dr Sina\'s door is open. Both waiting.')
        ],
        choices: [
          { id: 'd3s2a', label: 'Ask Nurul to check together', time: 2, energy: 2, work: 4, late: 0, trust: { erin: 13 },
            outcome: 'Nurul checks line by line and finds you were mostly right.',
            reply: [line('erin', 'I\'ll check line by line. If you\'re right, I\'ll say so.')] },
          { id: 'd3s2b', label: 'Go straight to Dr Sina', time: 1, energy: 1, work: 3, late: 0, trust: { sina: 7 },
            rule: { ifTrust: 'erin', below: 45, then: { sina: -4 },
              note: 'Nurul already told their side, so your proof sounds weaker than it is.' },
            outcome: 'Dr Sina reads your proof and decides.',
            reply: [line('sina', 'Let me read, then I decide.')] },
          { id: 'd3s2c', label: 'Note it down, settle later', time: 0, energy: 0, work: 0, late: 0, trust: { sina: -3 },
            outcome: 'The disagreement is written down. Nobody is any clearer.',
            reply: [line('sina', 'Writing it down doesn\'t move the work, you know.')] }
        ] },
      meeting(3, 'Join 10 minutes late with a new plan',
        'Last meeting before review. Your new plan is still open on your screen.', [
          line('sina', 'Last meeting before review. I need a clear update.'),
          line('erin', 'The numbers need one more check.'),
          line('jules', 'A short summary will help you catch up.'),
          line('you', 'The new plan is still open on my screen.')
        ], [
          { label: 'Come prepared', outcome: 'You give a clear update. Dr Sina puts your name on two tasks.',
            reply: [line('sina', 'Ready even on the last day. I\'ll remember that at your review.')] },
          { label: 'Join 10 minutes late with a new plan', outcome: 'You catch up fast, and your short summary helps.',
            reply: [line('sina', 'The new plan helps, even though you\'re late.')] },
          { label: 'Join 25 minutes late', outcome: 'The meeting is almost over. Dr Sina looks at the clock.',
            reply: [line('sina', 'Last meeting before review and you missed most of it?')] }
        ]),
      { id: 'd3s4', type: 'task', room: 'openOffice', with: ['sam'],
        title: 'Last push',
        situation: 'Review day. Whatever you send this afternoon is what they judge you on.',
        scene: [
          line('sam', 'Review is this afternoon. What you send out is what counts.'),
          line('you', 'One afternoon left, and too much work.')
        ],
        choices: [
          { id: 'd3s4a', label: 'Finish the biggest item', time: 4, energy: 4, work: 9, late: 0, trust: { sina: 10 },
            outcome: 'The big one is done. Dr Sina closes the laptop smiling.',
            reply: [line('sina', 'The big one is done, and done well. This is the week I hoped for.')] },
          { id: 'd3s4b', label: 'Send the urgent bits, list the rest', time: 2, energy: 2, work: 5, late: 0, trust: { sam: 5 },
            outcome: 'The urgent bits go out and Kavitha takes the leftover list.',
            reply: [line('sam', 'Urgent ones are in. I\'ll take over the rest.')] },
          { id: 'd3s4c', label: 'Just say what\'s not done', time: 0, energy: 0, work: 0, late: 0, trust: { sina: -7 },
            outcome: 'You admit what\'s missing. Honest, but very little delivered.',
            reply: [line('sina', 'At least you\'re honest. Still very little.')] }
        ] }
    ] }
  ]
};
