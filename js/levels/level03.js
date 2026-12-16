// Level 3: Stand-Up Pressure. One boss, two colleagues, three decisions a day including one meeting.
// Each slot has a `scene` (dialogue before the choice) and each choice a `reply` (dialogue after it).

const line = (who, text) => ({ who, text });

// Same costs every morning; the story and the wording change per day.
const clockIn = (day, situation, scene, options) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Morning clock-in',
  situation, scene,
  choices: [
    { id: `d${day}s1a`, label: options[0].label, time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You get your files ready while the design room is still quiet.', reply: options[0].reply },
    { id: `d${day}s1b`, label: options[1].label, time: 0, energy: 1, work: 0, late: 5, trust: { hollis: 3 },
      outcome: 'Razak likes that you told him early.', reply: options[1].reply },
    { id: `d${day}s1c`, label: options[2].label, time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'The wall is already half full of designs when you reach your desk.', reply: options[2].reply }
  ]
});

export default {
  id: 'level03',
  number: 3,
  title: 'Design Crunch',
  summary: 'A design review joins your timetable and eats into your work time.',
  budgets: { time: 6, energy: 5 },
  workTarget: { intern: 5, freshGraduate: 7, experienced: 9 },
  rooms: ['lobby', 'openOffice', 'managerOffice', 'meetingRoom'],
  cast: [
    { id: 'hollis', name: 'Razak', kind: 'boss', title: 'Design Manager', startTrust: 55, home: 'managerOffice',
      style: 'Runs quick noon reviews. Notices if you\'re late or can\'t explain your design.' },
    { id: 'quinn', name: 'Aisyah', kind: 'colleague', title: 'User Researcher', startTrust: 38, home: 'openOffice',
      style: 'Won\'t praise any screen unless real users actually tried it.' },
    { id: 'avery', name: 'Jun Hao', kind: 'colleague', title: 'App Designer', startTrust: 62, home: 'openOffice',
      style: 'Generous with ready-made parts and quick to help you build.' }
  ],
  days: [
    { slots: [
      clockIn(1, 'Design review is setting up upstairs and the lobby gate is super slow. How?', [
        line('narrator', 'Day one at the design team. People are pinning designs upstairs. The gate is crawling.'),
        line('you', 'Review starts at nine sharp and this queue is not moving.')
      ], [
        { label: 'Come in early',
          reply: [line('narrator', 'You sit down at 8:55 and get your screens ready before the review.')] },
        { label: 'Message Razak: "5 minutes late"',
          reply: [line('you', 'The gate queue very slow. I\'ll be about five minutes.'),
            line('hollis', 'Okay. The designs will still be up when you reach.')] },
        { label: 'Reach 20 minutes late',
          reply: [line('narrator', 'You clock in at 9:20. The wall is already half full.')] }
      ]),
      { id: 'd1s2', type: 'meeting', room: 'meetingRoom', with: ['hollis', 'quinn', 'avery'],
        title: 'Noon design review',
        situation: 'Review starts in two minutes and Razak wants your screens shown step by step.',
        scene: [
          line('hollis', 'Two minutes to go. Show me how the user moves from screen to screen.'),
          line('quinn', 'It should match what real users told us. I got notes if you want.'),
          line('avery', 'I can bring ready-made buttons and layouts, we build it fast.'),
          line('you', 'Show it properly, or look blur in front of everyone.')
        ],
        choices: [
          { id: 'd1s2a', label: 'Present your screens on time', time: 2, energy: 2, work: 2, late: 0, trust: { hollis: 8, quinn: 4 },
            outcome: 'You explain it step by step. Razak notices you came prepared.',
            reply: [line('hollis', 'That\'s what I wanted. Clean, and you know why you did it.'),
              line('quinn', 'The user notes match your screens. Makes sense.')] },
          { id: 'd1s2b', label: '10 minutes late, one slide only', time: 1, energy: 1, work: 1, late: 10, trust: { hollis: 3 },
            outcome: 'Your one slide catches them up, but Razak looks at the clock.',
            reply: [line('you', 'Ten minutes, my fault. Here\'s the one-slide version.'),
              line('hollis', 'Go ahead. Just note that we started without you.')] },
          { id: 'd1s2c', label: '25 minutes late, no slides', time: 0, energy: 0, work: 0, late: 25, trust: { hollis: -4 },
            outcome: 'The review is ending and your turn is skipped.',
            reply: [line('narrator', 'You walk in as everyone stands up. Your turn is skipped.')] }
        ] },
      { id: 'd1s3', type: 'task', room: 'openOffice', with: ['quinn', 'avery'],
        title: 'Turn feedback into screens',
        situation: 'The review comments must become working screens by today. How do you spend the afternoon?',
        scene: [
          line('quinn', 'The comments need real screens by end of day. No empty boxes.'),
          line('avery', 'I\'ll bring the ready-made parts. Just say, we do it together.'),
          line('you', 'All the screens in one afternoon? That\'s a lot.')
        ],
        choices: [
          { id: 'd1s3a', label: 'Build every screen', time: 4, energy: 3, work: 7, late: 0, trust: { hollis: 7, avery: 4 },
            outcome: 'Every screen is done and linked before you shut your laptop.',
            reply: [line('narrator', 'You finish every screen before closing the laptop.'),
              line('avery', 'Full set. Razak will be happy.')] },
          { id: 'd1s3b', label: 'Do the main screens with Aisyah', time: 2, energy: 2, work: 4, late: 0, trust: { quinn: 13, avery: 6 },
            outcome: 'Aisyah is pleased to see real user feedback shaping your design.',
            reply: [line('quinn', 'You used the users\' own words in the design. Nice.'),
              line('avery', 'Good teamwork. The ready-made parts made it fast.')] },
          { id: 'd1s3c', label: 'Just upload empty boxes', time: 0, energy: 0, work: 0, late: 0, trust: { hollis: -5 },
            outcome: 'Empty grey boxes sit in the shared folder overnight.',
            reply: [line('narrator', 'Grey boxes in the folder overnight. Nothing to show anyone.')] }
        ] }
    ] },
    { slots: [
      clockIn(2, 'Real users are coming to test at noon and the lift queue is slow. How do you clock in?', [
        line('narrator', 'Day two. Users come to test at noon and the ground floor queue is crawling.'),
        line('you', 'If I\'m late they\'ll start without me. Better message first.')
      ], [
        { label: 'Come in early',
          reply: [line('narrator', 'You prepare your screens quietly before the users arrive at noon.')] },
        { label: 'Message Razak: "5 minutes late"',
          reply: [line('you', 'Queue damn slow. I\'ll be five minutes.'),
            line('hollis', 'Thanks for telling me. Your slot stays.')] },
        { label: 'Reach 20 minutes late',
          reply: [line('narrator', 'You clock in at 9:20. The briefing for the users started without you.')] }
      ]),
      { id: 'd2s2', type: 'meeting', room: 'meetingRoom', with: ['hollis', 'quinn', 'avery'],
        title: 'Can everyone use it?',
        situation: 'The team checks if the text is easy to read and if the app works with only a keyboard.',
        scene: [
          line('hollis', 'Today we check: can people read it easily, and use it without a mouse?'),
          line('quinn', 'If we didn\'t test it with real users, it won\'t pass.'),
          line('avery', 'My screens are up. Tell me what to change, I\'ll fix them.'),
          line('you', 'This check must pass, and everyone is watching.')
        ],
        choices: [
          { id: 'd2s2a', label: 'Show your readability check on time', time: 2, energy: 2, work: 2, late: 0, trust: { hollis: 8, quinn: 5 },
            outcome: 'Your clear chart ends three old arguments.',
            reply: [line('hollis', 'Settled. Three arguments closed in one go.'),
              line('quinn', 'Your results match the user tests. That\'s how to do it.')] },
          { id: 'd2s2b', label: '10 minutes late with a fix list', time: 1, energy: 1, work: 1, late: 10, trust: { hollis: 3 },
            outcome: 'Your fix list still makes it into the meeting.',
            reply: [line('you', 'Ten minutes, my fault. Here\'s what needs fixing.'),
              line('hollis', 'Add it to the list. Watch the time next round.')] },
          { id: 'd2s2c', label: 'Come 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { hollis: -4 },
            outcome: 'Jun Hao has already presented, working around your missing screens.',
            reply: [line('narrator', 'You walk in 25 minutes late. Jun Hao is presenting without your screens.')] }
        ] },
      { id: 'd2s3', type: 'task', room: 'openOffice', with: ['quinn', 'avery'],
        title: 'Keyboard users are stuck',
        situation: 'Two pop-ups still trap people using only a keyboard. Designs lock tomorrow.',
        scene: [
          line('avery', 'Two pop-ups trap keyboard users. Tomorrow we lock the design, cannot change.'),
          line('quinn', 'I recorded users trying it. You can see exactly where they get stuck.'),
          line('you', 'We lock it tomorrow. This must be fixed today.')
        ],
        choices: [
          { id: 'd2s3a', label: 'Fix every keyboard problem', time: 4, energy: 3, work: 8, late: 0, trust: { hollis: 8, avery: 4 },
            outcome: 'Keyboard users can now go through every pop-up without getting stuck.',
            reply: [line('narrator', 'You fix all of it. No more getting stuck.'),
              line('avery', 'Smooth through every pop-up. Ready to lock.')] },
          { id: 'd2s3b', label: 'Fix the worst ones with Aisyah', time: 2, energy: 2, work: 4, late: 0, trust: { quinn: 12, hollis: 4 },
            outcome: 'Aisyah checks your fixes against the recordings of real users.',
            reply: [line('quinn', 'Both recordings show the same two pop-ups. We fix together.'),
              line('avery', 'Good pairing. Your fixes come with proof.')] },
          { id: 'd2s3c', label: 'Just list the problems', time: 0, energy: 0, work: 0, late: 0, trust: { hollis: -6 },
            outcome: 'The problem list gets longer while the screens stay broken.',
            reply: [line('narrator', 'You write down the problems and leave the screens broken.')] }
        ] }
    ] },
    { slots: [
      clockIn(3, 'Last day before the client demo and the lobby is busy. How do you arrive?', [
        line('narrator', 'Day three. Lock day. Demo screens are turning on upstairs.'),
        line('you', 'Every change needs a reason today. Cannot come late and empty-handed.')
      ], [
        { label: 'Come in early',
          reply: [line('narrator', 'You get your screens ready before the final review starts.')] },
        { label: 'Message Razak: "5 minutes late"',
          reply: [line('you', 'Lobby is packed. Five minutes, got my list of changes.'),
            line('hollis', 'Okay. Bring the list straight to the review.')] },
        { label: 'Reach 20 minutes late',
          reply: [line('narrator', 'You clock in at 9:20, no message. The wall is already half full.')] }
      ]),
      { id: 'd3s2', type: 'meeting', room: 'meetingRoom', with: ['hollis', 'quinn', 'avery'],
        title: 'Final design review',
        situation: 'Razak is locking the screens for the client demo and wants a reason for every change.',
        scene: [
          line('hollis', 'We lock the screens today. Every change, tell me why.'),
          line('avery', 'Final screens are up. Show me what you changed and I\'ll go through.'),
          line('you', 'Lock day. No excuses.')
        ],
        choices: [
          { id: 'd3s2a', label: 'Explain your screens from the start', time: 2, energy: 2, work: 2, late: 0, trust: { hollis: 8, avery: 4 },
            outcome: 'You start on time and every screen passes.',
            reply: [line('hollis', 'On time and everything passed. This is how it should be.'),
              line('avery', 'Clean start. I\'ll keep the parts ready for the build.')] },
          { id: 'd3s2b', label: '10 minutes late with a change list', time: 1, energy: 1, work: 1, late: 10, trust: { hollis: 4 },
            rule: { ifTrust: 'quinn', below: 48, then: { hollis: -5 },
              note: 'While you were out, Aisyah questioned your guesses about users in front of Razak.' },
            outcome: 'You go through your changes once you sit down.',
            reply: [line('you', 'Ten minutes late. Here\'s the change list, nothing hidden.'),
              line('hollis', 'Go through it. And note that we started without you.')] },
          { id: 'd3s2c', label: 'Sneak in 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { hollis: -5 },
            outcome: 'Decisions were made without you and Razak is not happy.',
            reply: [line('narrator', 'You sneak in. Everything\'s decided already and Razak is not impressed.')] }
        ] },
      { id: 'd3s3', type: 'task', room: 'managerOffice', with: ['hollis', 'avery'],
        title: 'The client demo',
        situation: 'The clickable demo must be on Razak\'s laptop before the client joins the call.',
        scene: [
          line('hollis', 'I need the clickable demo on my laptop before the client joins.'),
          line('avery', 'Give me the main path, I polish it with you. I do this a lot.'),
          line('you', 'The client is waiting. This must work.')
        ],
        choices: [
          { id: 'd3s3a', label: 'Finish the whole demo', time: 4, energy: 3, work: 8, late: 0, trust: { hollis: 9 },
            outcome: 'Every button works smoothly and Razak approves it.',
            reply: [line('narrator', 'Every button works. Razak gives the okay.'),
              line('hollis', 'Approved. This is what I\'ll show them.')] },
          { id: 'd3s3b', label: 'Do the main path with Jun Hao', time: 2, energy: 2, work: 5, late: 0, trust: { avery: 8, hollis: 5 },
            outcome: 'Jun Hao polishes the main path with you and the demo goes well.',
            reply: [line('avery', 'We polished the main part together. It works nicely.'),
              line('hollis', 'The main flow works. Enough for the demo.')] },
          { id: 'd3s3c', label: 'Send screenshots only', time: 0, energy: 0, work: 0, late: 0, trust: { hollis: -7 },
            outcome: 'The client gets flat pictures instead of the clickable demo they were promised.',
            reply: [line('narrator', 'Flat pictures show up where the clickable demo should be.'),
              line('hollis', 'Screenshots? That\'s not what we promised them.')] }
        ] }
    ] }
  ]
};
