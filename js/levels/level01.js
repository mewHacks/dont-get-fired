// Level 1: First Desk. One boss, one colleague, two decisions a day, no meetings.
// Each slot has a `scene` (dialogue before the choice) and each choice a `reply` (dialogue after it).

const line = (who, text) => ({ who, text });

// Same costs every morning; the story and the wording change per day.
const clockIn = (day, situation, scene, options) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Morning clock-in',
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
  title: 'First Day',
  summary: 'One boss, one friendly desk neighbour and one big job every morning.',
  budgets: { time: 4, energy: 4 },
  workTarget: { intern: 4, freshGraduate: 5, experienced: 7 },
  rooms: ['lobby', 'openOffice'],
  cast: [
    { id: 'rowan', name: 'Farah', kind: 'boss', title: 'Team Lead', startTrust: 55, home: 'openOffice',
      style: 'Checks your work at 5pm. Likes it when you say early that you\'re running late.' },
    { id: 'kiran', name: 'Wei Jie', kind: 'colleague', title: 'Admin Clerk', startTrust: 50, home: 'openOffice',
      style: 'Knows every shortcut in the filing cabinet. Very happy if you ask for help.' }
  ],
  days: [
    { slots: [
      clockIn(1, 'First day and the queue for visitor passes is damn long. How do you get upstairs?', [
        line('narrator', 'First day. 8:52am and the queue at the lobby counter goes all the way to the door.'),
        line('rowan', 'Morning! I\'m Farah, your team lead. Get your pass at the counter. We start at nine.'),
        line('you', 'Nine? With this queue the lift confirm cannot make it.')
      ], [
        { label: 'Take the stairs, skip the queue',
          outcome: 'You beat the crowd up the stairs. Nice clean start.',
          reply: [line('narrator', 'Four floors. You reach your desk at 8:59, panting but on time.')] },
        { label: 'WhatsApp Farah: "5 minutes late"',
          outcome: 'Farah sends a thumbs-up and keeps your morning work for you.',
          reply: [line('you', 'Hi Farah, the queue here is very long. I\'ll be about five minutes late.'),
            line('rowan', 'Okay, thanks for telling me. Your work will wait.')] },
        { label: 'Just queue, reach 20 minutes late',
          outcome: 'You sneak past the counter late. The door scanner records it.',
          reply: [line('narrator', 'You queue and queue. Scanner says 9:20. Nobody upstairs knows where you were.')] }
      ]),
      { id: 'd1s2', type: 'task', room: 'openOffice', with: ['rowan', 'kiran'],
        title: 'Your first pile of forms',
        situation: 'A tall pile of forms is sitting on your desk. Your computer is still loading. What now?',
        scene: [
          line('rowan', 'These forms all need to be keyed in. I\'ll check at five.'),
          line('kiran', 'Hi, I\'m Wei Jie, next desk. The cabinet got shortcuts. Want me to show you?'),
          line('you', 'Wah, first day already this much?')
        ],
        choices: [
          { id: 'd1s2a', label: 'Finish the whole pile yourself', time: 4, energy: 3, work: 6, late: 0, trust: { rowan: 11, kiran: 4 },
            outcome: 'Every form done before home time. Farah is impressed.',
            reply: [line('narrator', 'Head down, no lunch gossip. You finish the pile, but it takes the whole day.'),
              line('rowan', 'All of it, on day one? Not bad. I\'m writing that down.')] },
          { id: 'd1s2b', label: 'Do the urgent ones with Wei Jie', time: 2, energy: 2, work: 4, late: 0, trust: { kiran: 17, rowan: 9 },
            outcome: 'Wei Jie shows you three shortcuts and you clear the urgent half properly.',
            reply: [line('kiran', 'Red tags first, those are urgent. See? Save half the walking.'),
              line('rowan', 'Urgent ones done, and done properly. Good.')] },
          { id: 'd1s2c', label: 'Read the manual, leave the pile', time: 0, energy: 0, work: 0, late: 0, trust: { rowan: -6 },
            outcome: 'You learn the filing codes. The pile just sits there.',
            reply: [line('narrator', 'You memorise the codes. The pile doesn\'t get any smaller.'),
              line('rowan', 'The forms are exactly where I left them this morning.')] }
        ] }
    ] },
    { slots: [
      clockIn(2, 'Delivery vans are blocking the entrance and the lift lobby is packed. Day two, how?', [
        line('narrator', 'Day two. Vans block the entrance and the lift lobby is full like Raya sale.'),
        line('kiran', 'Got back stairs behind the mail room, if you don\'t mind climbing.'),
        line('you', 'And today there\'s a box of files the courier must collect.')
      ], [
        { label: 'Use the back stairs',
          outcome: 'You dodge the vans and reach your desk before the lift queue even moves.',
          reply: [line('narrator', 'Past the mail room and up. You\'re seated before the queue has moved.')] },
        { label: 'Message Farah: "Lift jam, 5 minutes"',
          outcome: 'Farah replies okay and saves your morning job for you.',
          reply: [line('you', 'Lift queue until outside already. Five minutes only.'),
            line('rowan', 'Okay. I\'ll keep the box for you.')] },
        { label: 'Wait for the lift, 20 minutes late',
          outcome: 'You arrive with the late crowd and the scanner records it.',
          reply: [line('narrator', 'Three full lifts go without you. You walk in at 9:20 with the late gang.')] }
      ]),
      { id: 'd2s2', type: 'task', room: 'openOffice', with: ['rowan', 'kiran'],
        title: 'The box of old files',
        situation: 'A box of messy, wrongly labelled files must be scanned before the courier comes. Plan?',
        scene: [
          line('rowan', 'Courier comes at four. Whatever isn\'t scanned by then stays behind.'),
          line('kiran', 'Half the labels are wrong. I filed some, so I know which ones.'),
          line('you', 'So scan everything, or just the ones people really use?')
        ],
        choices: [
          { id: 'd2s2a', label: 'Scan the whole box', time: 4, energy: 3, work: 7, late: 0, trust: { rowan: 11, kiran: 4 },
            outcome: 'The whole box goes with the courier. Farah ticks it off.',
            reply: [line('narrator', 'You scan through lunch. Last file goes in as the courier signs.'),
              line('rowan', 'The whole box! Okay, that one is settled.')] },
          { id: 'd2s2b', label: 'Sort the important ones with Wei Jie', time: 2, energy: 2, work: 4, late: 0, trust: { kiran: 17, rowan: 9 },
            outcome: 'You two sort the important files fast and label the rest for later.',
            reply: [line('kiran', 'You pass me the important ones, the rest just label. Can finish by two.'),
              line('rowan', 'The important ones are in. The rest can go next week.')] },
          { id: 'd2s2c', label: 'Leave it for tomorrow', time: 0, energy: 0, work: 0, late: 0, trust: { rowan: -6 },
            outcome: 'The courier leaves with nothing. Farah stares at the unopened box.',
            reply: [line('narrator', 'Four o\'clock. The courier sees the sealed box, shrugs and goes.'),
              line('rowan', 'I booked that courier one week ago, you know.')] }
        ] }
    ] },
    { slots: [
      clockIn(3, 'It\'s your probation review day and it\'s raining heavily. How do you get in?', [
        line('narrator', 'Day three, heavy rain. Today Farah signs your probation form... or not.'),
        line('rowan', 'Your review is this afternoon. I\'ll check this week\'s records, line by line.'),
        line('you', 'The road is flooded and the lift is slow again.')
      ], [
        { label: 'Run through the rain, take the stairs',
          outcome: 'You reach on time, a bit wet and very tired.',
          reply: [line('narrator', 'Wet shoes, four floors, 8:58. You\'re at your desk when Farah looks up.')] },
        { label: 'Message Farah: "Rain, 5 minutes late"',
          outcome: 'Farah likes that you told her early. Your review slot stays.',
          reply: [line('you', 'Heavy rain, road jam. I\'m five minutes away.'),
            line('rowan', 'Noted, thanks. Your review time stays the same.')] },
        { label: 'Wait for rain to stop, 20 minutes late',
          outcome: 'You walk in wet, twenty minutes late, without a single message.',
          reply: [line('narrator', 'You wait for the rain to slow down and walk in at 9:20. No message sent.')] }
      ]),
      { id: 'd3s2', type: 'task', room: 'openOffice', with: ['rowan', 'kiran'],
        title: 'The number that doesn\'t match',
        situation: 'One form number doesn\'t match the records, just before Farah checks. How far do you dig?',
        scene: [
          line('kiran', 'Before Farah sees: form 4417 isn\'t in the records. It\'s one of yours.'),
          line('rowan', 'I check at three. Better you tell me the problem than I find it myself.'),
          line('you', 'One wrong number, somewhere in a whole week of work.')
        ],
        choices: [
          { id: 'd3s2a', label: 'Check the whole week yourself', time: 4, energy: 3, work: 7, late: 0, trust: { rowan: 12, kiran: 5 },
            outcome: 'You find the stray form in an old pile. Records all correct now.',
            reply: [line('narrator', 'Line by line, the whole week. It was in a pile from before you even joined.'),
              line('rowan', 'All correct, and you found someone\'s old mistake. Sit, let\'s do your review.')] },
          { id: 'd3s2b', label: 'Check the main ones with Wei Jie', time: 2, energy: 2, work: 5, late: 0, trust: { kiran: 16, rowan: 10 },
            outcome: 'Wei Jie spots the swapped digits fast. Farah accepts your joint note.',
            reply: [line('kiran', 'There! It\'s 4471, not 4417. Two numbers swapped only lah.'),
              line('rowan', 'Both of you signed the note? Okay, that will do.')] },
          { id: 'd3s2c', label: 'Just write it down, don\'t fix', time: 0, energy: 0, work: 0, late: 0, trust: { rowan: -7 },
            outcome: 'The mistake is still there on Farah\'s review sheet.',
            reply: [line('narrator', 'You write "number wrong, don\'t know why" and leave it.'),
              line('rowan', 'So it\'s still not fixed, on the day I sign your form?')] }
        ] }
    ] }
  ]
};
