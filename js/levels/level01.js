// Level 1: First Desk. One boss, one colleague, two decisions a day, no meetings.
// Each slot has a `scene` (dialogue before the choice) and each choice a `reply` (dialogue after it).

const line = (who, text) => ({ who, text });

// Same costs every morning; the story and the wording change per day.
const clockIn = (day, situation, scene, options) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Lobby clock-in',
  situation, scene,
  choices: [
    { id: `d${day}s1a`, label: options[0].label, time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: options[0].outcome, reply: options[0].reply },
    { id: `d${day}s1b`, label: options[1].label, time: 0, energy: 1, work: 0, late: 5, trust: { rowan: 4 },
      outcome: options[1].outcome, reply: options[1].reply },
    { id: `d${day}s1c`, label: options[2].label, time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: options[2].outcome, reply: options[2].reply }
  ]
});

export default {
  id: 'level01',
  number: 1,
  title: 'First Desk',
  summary: 'One floor lead, one deskmate and one big task after clock-in.',
  budgets: { time: 4, energy: 4 },
  workTarget: { intern: 4, freshGraduate: 5, experienced: 7 },
  rooms: ['lobby', 'openOffice'],
  cast: [
    { id: 'rowan', name: 'Rowan', kind: 'boss', title: 'Intake Lead', startTrust: 55, home: 'openOffice',
      style: 'Checks the afternoon tray at closing time and appreciates early notice when transit runs slow.' },
    { id: 'kiran', name: 'Kiran', kind: 'colleague', title: 'Records Clerk', startTrust: 50, home: 'openOffice',
      style: 'Knows every folder shortcut in the cabinet and warms up fast when asked to pair.' }
  ],
  days: [
    { slots: [
      clockIn(1, 'It is your first morning and the badge desk queue stretches across the lobby. How do you get upstairs?', [
        line('narrator', 'Your first morning. It is 8:52 and the badge desk queue runs the length of the lobby.'),
        line('rowan', 'Morning. I am Rowan, I run intake. Your badge is at the front desk. We start at nine.'),
        line('you', 'Nine. With that queue, the lift is not going to make it.')
      ], [
        { label: 'Take the stairs ahead of the queue',
          outcome: 'You beat the rush up the stairs and claim a clean first morning.',
          reply: [line('narrator', 'Four flights. You reach your desk at 8:59, out of breath and on time.')] },
        { label: 'Message Rowan about a five-minute delay',
          outcome: 'Rowan gives a quick nod and holds the morning tray for you.',
          reply: [line('you', 'Badge queue is slow. I will be about five minutes.'),
            line('rowan', 'Thanks for saying so. The tray will keep until you are up.')] },
        { label: 'Join the badge queue twenty minutes late',
          outcome: 'You slip past reception after the bell while the reader logs the gap.',
          reply: [line('narrator', 'You wait your turn. The reader stamps 9:20 and nobody upstairs was told.')] }
      ]),
      { id: 'd1s2', type: 'task', room: 'openOffice', with: ['rowan', 'kiran'],
        title: 'Onboarding intake tray',
        situation: 'A tall stack of unlogged forms sits beside your monitor while your login finishes loading. How do you handle the tray?',
        scene: [
          line('rowan', 'This is the intake tray. Every form in it gets logged before I check it at five.'),
          line('kiran', 'I am Kiran, next desk. The cabinet has shortcuts, if you want a hand with it.'),
          line('you', 'That is a tall stack for a first day.')
        ],
        choices: [
          { id: 'd1s2a', label: 'Clear the entire tray solo', time: 4, energy: 3, work: 6, late: 0, trust: { rowan: 11, kiran: 4 },
            outcome: 'Every form is stamped before dusk, and Rowan marks your first day as productive.',
            reply: [line('narrator', 'You keep your head down until the tray is empty. It takes the whole day.'),
              line('rowan', 'All of it, on day one. That goes in my notes.')] },
          { id: 'd1s2b', label: 'Pair with Kiran on priority forms', time: 2, energy: 2, work: 4, late: 0, trust: { kiran: 17, rowan: 9 },
            outcome: 'Kiran shows you three cabinet shortcuts and you clear the urgent half cleanly.',
            reply: [line('kiran', 'Red tabs first, they are the urgent ones. See? Half the walking.'),
              line('rowan', 'The urgent half is done, and done right. Good.')] },
          { id: 'd1s2c', label: 'Read the binder and leave the tray', time: 0, energy: 0, work: 0, late: 0, trust: { rowan: -6 },
            outcome: 'You memorise the folder codes, while the untouched stack grows taller.',
            reply: [line('narrator', 'You learn the folder codes by heart. The stack does not get any shorter.'),
              line('rowan', 'The tray is exactly where I left it this morning.')] }
        ] }
    ] },
    { slots: [
      clockIn(2, 'Courier vans block the front kerb and the lift lobby is packed. How do you start day two?', [
        line('narrator', 'Day two. Courier vans block the kerb and the lift lobby is packed to the doors.'),
        line('kiran', 'Back stairs are behind the post room, if you do not mind the climb.'),
        line('you', 'And today there is a crate that has to leave with the courier.')
      ], [
        { label: 'Squeeze up the back stairs',
          outcome: 'You dodge the kerb vans and reach your desk before the lift queue moves.',
          reply: [line('narrator', 'Past the post room and up. You are at your desk before the lift queue has moved.')] },
        { label: 'Text Rowan about the five-minute lift queue',
          outcome: 'Rowan replies with a quick nod and keeps your morning slot clear.',
          reply: [line('you', 'Lift queue is out the door. Five minutes, no more.'),
            line('rowan', 'Understood. I will keep the crate for you.')] },
        { label: 'Ride the crowded lift twenty minutes late',
          outcome: 'You arrive with the late wave and the badge reader stamps the delay.',
          reply: [line('narrator', 'Three full lifts go up without you. You walk in at 9:20 with the late wave.')] }
      ]),
      { id: 'd2s2', type: 'task', room: 'openOffice', with: ['rowan', 'kiran'],
        title: 'Archive box migration',
        situation: 'A crate of mislabelled paper files needs digitising before the afternoon courier pickup. What is your plan?',
        scene: [
          line('rowan', 'This crate goes with the courier at four. Whatever is not digitised by then stays behind.'),
          line('kiran', 'Half those labels are wrong. I filed some of them, so I know which.'),
          line('you', 'So it is the whole crate, or the part people actually use.')
        ],
        choices: [
          { id: 'd2s2a', label: 'Digitise the whole crate end to end', time: 4, energy: 3, work: 7, late: 0, trust: { rowan: 11, kiran: 4 },
            outcome: 'The full crate leaves with the courier and Rowan ticks off the migration list.',
            reply: [line('narrator', 'You scan through lunch. The last folder goes in as the courier signs for the crate.'),
              line('rowan', 'The whole crate. That is the migration list closed.')] },
          { id: 'd2s2b', label: 'Co-index active folders with Kiran', time: 2, energy: 2, work: 4, late: 0, trust: { kiran: 17, rowan: 9 },
            outcome: 'You and Kiran sort the live files fast and label the rest for easy filing.',
            reply: [line('kiran', 'Live files to me, the rest gets a label. We will be done by two.'),
              line('rowan', 'The active folders are in. The rest can follow next week.')] },
          { id: 'd2s2c', label: 'Stack the folders for tomorrow', time: 0, energy: 0, work: 0, late: 0, trust: { rowan: -6 },
            outcome: 'The courier leaves empty-handed and Rowan frowns at the sealed crate.',
            reply: [line('narrator', 'Four o\'clock. The courier looks at the sealed crate, shrugs and leaves without it.'),
              line('rowan', 'That pickup was booked a week ago.')] }
        ] }
    ] },
    { slots: [
      clockIn(3, 'Probation check-out morning arrives with rain slowing the street outside. How do you clock in?', [
        line('narrator', 'Day three, and it is raining hard. Today Rowan signs your probation sheet, or does not.'),
        line('rowan', 'Review is this afternoon. I go through the week\'s ledger first, line by line.'),
        line('you', 'The street is flooded and the lift is slow again.')
      ], [
        { label: 'Take the stairs through the rain',
          outcome: 'You climb past the drizzle and clock in on time with tired legs.',
          reply: [line('narrator', 'Wet shoes, four flights, 8:58. You are at your desk when Rowan looks up.')] },
        { label: 'Message Rowan about the five-minute rain delay',
          outcome: 'Rowan appreciates the early notice and keeps your check-out slot open.',
          reply: [line('you', 'Rain has the street backed up. I am five minutes out.'),
            line('rowan', 'Noted, and thank you. Your slot this afternoon stays as it is.')] },
        { label: 'Arrive twenty minutes late in the rain',
          outcome: 'You walk in soaked twenty minutes after the bell with no word sent.',
          reply: [line('narrator', 'You wait out the worst of the rain and walk in at 9:20. No message was sent.')] }
      ]),
      { id: 'd3s2', type: 'task', room: 'openOffice', with: ['rowan', 'kiran'],
        title: 'Probation docket check-out',
        situation: 'One numbered docket does not match the weekly ledger ahead of Rowan\'s afternoon review. How far do you dig?',
        scene: [
          line('kiran', 'Before Rowan sees it: docket 4417 does not match the ledger. It is one of yours.'),
          line('rowan', 'I review at three. I would rather hear about a problem than find one.'),
          line('you', 'One docket, somewhere in a week of entries.')
        ],
        choices: [
          { id: 'd3s2a', label: 'Reconcile the full ledger line by line', time: 4, energy: 3, work: 7, late: 0, trust: { rowan: 12, kiran: 5 },
            outcome: 'You trace the stray docket to an old batch and close the ledger without errors.',
            reply: [line('narrator', 'Line by line, all week. The stray docket turns up in a batch from before you started.'),
              line('rowan', 'A clean ledger, and you found an old error on the way. Sit down, let us do this review.')] },
          { id: 'd3s2b', label: 'Verify core entries with Kiran', time: 2, energy: 2, work: 5, late: 0, trust: { kiran: 16, rowan: 10 },
            outcome: 'Kiran spots the transposed digit in minutes and Rowan accepts the joint note.',
            reply: [line('kiran', 'There. 4471, not 4417. Two digits swapped, that is all it was.'),
              line('rowan', 'A joint note, signed by both of you. That will do nicely.')] },
          { id: 'd3s2c', label: 'Log the mismatch without fixing it', time: 0, energy: 0, work: 0, late: 0, trust: { rowan: -7 },
            outcome: 'The discrepancy stays open on Rowan\'s review sheet at the end of the week.',
            reply: [line('narrator', 'You write "mismatch, cause unknown" in the log and leave it there.'),
              line('rowan', 'So it is still open, on the day I sign your sheet.')] }
        ] }
    ] }
  ]
};
