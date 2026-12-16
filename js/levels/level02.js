// Level 2: Two Queues. One boss, two colleagues, three decisions a day, no meetings.
// Each slot has a `scene` (dialogue before the choice) and each choice a `reply` (dialogue after it).

const line = (who, text) => ({ who, text });

// Same costs every morning; the story and the wording change per day.
const clockIn = (day, situation, scene, options) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Lobby clock-in',
  situation,
  scene,
  choices: [
    { id: `d${day}s1a`, label: options[0].label, time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: options[0].outcome, reply: options[0].reply },
    { id: `d${day}s1b`, label: options[1].label, time: 0, energy: 1, work: 0, late: 5, trust: { baylor: 3 },
      outcome: options[1].outcome, reply: options[1].reply },
    { id: `d${day}s1c`, label: options[2].label, time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: options[2].outcome, reply: options[2].reply }
  ]
});

export default {
  id: 'level02',
  number: 2,
  title: 'Two Queues',
  summary: 'A support manager, two competing ticket queues and no meetings to hide behind.',
  budgets: { time: 6, energy: 5 },
  workTarget: { intern: 6, freshGraduate: 10, experienced: 11 },
  rooms: ['lobby', 'openOffice', 'managerOffice'],
  cast: [
    { id: 'baylor', name: 'Baylor', kind: 'boss', title: 'Support Manager', startTrust: 55, home: 'managerOffice',
      style: 'Tracks daily ticket closure totals and dislikes unverified shortcuts.' },
    { id: 'devon', name: 'Devon', kind: 'colleague', title: 'Queue Responder', startTrust: 60, home: 'openOffice',
      style: 'Moves fast through live customer chats and shares quick triage tricks.' },
    { id: 'linden', name: 'Linden', kind: 'colleague', title: 'Macro Writer', startTrust: 40, home: 'openOffice',
      style: 'Guards internal help articles carefully and distrusts hasty copy-paste fixes.' }
  ],
  days: [
    { slots: [
      clockIn(1, 'A weekend billing glitch has filled the support board overnight. How do you arrive?', [
        line('narrator', 'Your first morning here. It is 8:54 and a weekend billing glitch has filled the board overnight.'),
        line('devon', 'The chat queue never sleeps. Refunds are already piling up on the board.'),
        line('you', 'Red board before nine. The morning is not going to be gentle.')
      ], [
        { label: 'Arrive early',
          outcome: 'You open the ticket dashboard before the phone lines light up.',
          reply: [line('narrator', 'You open the ticket dashboard before the phone lines light up.')] },
        { label: 'Notify Baylor of a 5-minute delay',
          outcome: 'Baylor acknowledges your message and holds queue assignment for five minutes.',
          reply: [line('you', 'The lift is slow. I will be with you in five.'),
            line('baylor', 'Message received. I will hold your queue assignment.')] },
        { label: 'Clock in 20 minutes late',
          outcome: 'Unclaimed alerts are already flashing on your screen when you sit down.',
          reply: [line('narrator', 'You sit down at 9:20 to alerts already flashing, and nobody was told.')] }
      ]),
      { id: 'd1s2', type: 'task', room: 'openOffice', with: ['devon', 'linden'],
        title: 'Morning ticket surge',
        situation: 'Refund requests are pouring in faster than standard replies can clear them. Who do you work with first?',
        scene: [
          line('devon', 'Refunds are pouring in. The live chats are the ones burning.'),
          line('linden', 'Whatever we send, make it right. Wrong answers come back twice.'),
          line('you', 'The board is red and the afternoon will not wait.')
        ],
        choices: [
          { id: 'd1s2a', label: 'Blitz live chats beside Devon', time: 3, energy: 2, work: 4, late: 0, trust: { devon: 10, baylor: 3 },
            outcome: 'You and Devon burn down dozens of live chats before noon.',
            reply: [line('devon', 'That is the whole wave. Good pace.'),
              line('baylor', 'Dozens cleared before noon. That shows in the totals.')] },
          { id: 'd1s2b', label: 'Draft verified reply templates with Linden', time: 2, energy: 1, work: 3, late: 0, trust: { linden: 15, baylor: 3 },
            outcome: 'Linden approves two clean templates that prevent repeat replies.',
            reply: [line('linden', 'These two templates are clean. They will stop the repeat replies.'),
              line('baylor', 'Verified wording. That is what belongs on the board.')] },
          { id: 'd1s2c', label: 'Skim the backlog without claiming tickets', time: 0, energy: 0, work: 0, late: 0, trust: { devon: -3 },
            outcome: 'You read old threads while Devon absorbs the morning rush alone.',
            reply: [line('devon', 'Fine. I have the chats.'),
              line('narrator', 'Devon takes the rush alone while you skim old threads.')] }
        ] },
      { id: 'd1s3', type: 'task', room: 'managerOffice', with: ['baylor'],
        title: 'Afternoon refund batch',
        situation: 'Baylor needs the priority refund queue closed before finance locks the daily run.',
        scene: [
          line('baylor', 'Finance locks the daily run at five. The priority refunds must close before that.'),
          line('you', 'If we miss the lock, the batch sits in pending all night.')
        ],
        choices: [
          { id: 'd1s3a', label: 'Close the full priority batch', time: 4, energy: 4, work: 8, late: 0, trust: { baylor: 9 },
            outcome: 'Every priority refund makes the cutoff and Baylor posts clean numbers.',
            reply: [line('baylor', 'All of it closed before the lock. Clean numbers.')] },
          { id: 'd1s3b', label: 'Close top accounts and hand over notes', time: 2, energy: 2, work: 4, late: 0, trust: { baylor: 7, devon: 7 },
            outcome: 'Top accounts clear on time and Devon picks up your tidy notes.',
            reply: [line('baylor', 'Top accounts are through. Devon, the notes are yours.'),
              line('devon', 'Thanks. I will pick them up.')] },
          { id: 'd1s3c', label: 'Leave open refunds for the night queue', time: 0, energy: 0, work: 0, late: 0, trust: { baylor: -6 },
            outcome: 'Finance locks the run with your batch still sitting in pending.',
            reply: [line('narrator', 'Finance locks the run with your batch still sitting in pending.'),
              line('baylor', 'It stays open tonight. That goes on my board.')] }
        ] }
    ] },
    { slots: [
      clockIn(2, 'Repeat complaints are bouncing back into the inbox as lifts fill up downstairs. How do you clock in?', [
        line('narrator', 'It is 8:58. The lift crawls and repeat complaints bounce back into the inbox overnight.'),
        line('you', 'Same glitch, second morning. The queue is not shrinking.')
      ], [
        { label: 'Arrive early',
          outcome: 'You open the ticket dashboard before the phone lines light up.',
          reply: [line('narrator', 'You are at the dashboard before the phones start ringing.')] },
        { label: 'Notify Baylor of a 5-minute delay',
          outcome: 'Baylor acknowledges your message and holds queue assignment for five minutes.',
          reply: [line('you', 'The lift is slow. Five minutes, no more.'),
            line('baylor', 'Fine. I will hold the assignment.')] },
        { label: 'Clock in 20 minutes late',
          outcome: 'Unclaimed alerts are already flashing on your screen when you sit down.',
          reply: [line('narrator', 'You sit down at 9:20 to alerts already piling up, with no warning sent.')] }
      ]),
      { id: 'd2s2', type: 'task', room: 'openOffice', with: ['linden'],
        title: 'Knowledge base rewrite',
        situation: 'Outdated help macros are giving customers obsolete billing steps. Linden asks for a careful pass.',
        scene: [
          line('linden', 'The help macros still show the old billing steps. Customers are getting burned by them.'),
          line('you', 'How careful can we be before the agents lean on them again?')
        ],
        choices: [
          { id: 'd2s2a', label: 'Audit and rewrite the full macro set', time: 3, energy: 2, work: 5, late: 0, trust: { linden: 14, baylor: 4 },
            outcome: 'Linden signs off on the refreshed guide and bounce rates drop at once.',
            reply: [line('linden', 'Every macro checked. This guide will hold.'),
              line('baylor', 'Bounce rate is already down. Good.')] },
          { id: 'd2s2b', label: 'Patch the top two broken macros', time: 2, energy: 1, work: 3, late: 0, trust: { linden: 9 },
            outcome: 'The worst errors stop repeating and Linden appreciates the quick check.',
            reply: [line('linden', 'The worst two are fixed. The repeat errors should stop.')] },
          { id: 'd2s2c', label: 'Bookmark broken articles for later', time: 0, energy: 0, work: 0, late: 0, trust: { linden: -4 },
            outcome: 'Agents keep sending stale instructions all morning.',
            reply: [line('linden', 'Bookmarked, then. The agents keep sending stale steps.')] }
        ] },
      { id: 'd2s3', type: 'task', room: 'openOffice', with: ['devon', 'baylor'],
        title: 'Rebound queue sweep',
        situation: 'Customers who got bad instructions yesterday are replying angrily this afternoon.',
        scene: [
          line('baylor', 'Customers who got bad instructions yesterday are replying angrily. This queue settles today.'),
          line('devon', 'I have calm phrasing that defuses most of them.'),
          line('you', 'The red flags are already climbing on the wall monitor.')
        ],
        choices: [
          { id: 'd2s3a', label: 'Resolve the entire rebound queue', time: 4, energy: 4, work: 8, late: 0, trust: { baylor: 9 },
            outcome: 'You calm every reopened thread and Baylor clears the warning flag.',
            reply: [line('baylor', 'Every thread calm, warning flag cleared. That is the day done.')] },
          { id: 'd2s3b', label: 'Pair with Devon on urgent threads', time: 2, energy: 2, work: 4, late: 0, trust: { devon: 11, baylor: 6 },
            outcome: 'Devon shares calm phrasing and the sharpest complaints settle down.',
            reply: [line('devon', 'See? Calm phrasing. The sharp ones settle fast.'),
              line('baylor', 'Urgent threads handled. Good.')] },
          { id: 'd2s3c', label: 'Defer reopened threads to tomorrow', time: 0, energy: 0, work: 0, late: 0, trust: { baylor: -6 },
            outcome: 'Unanswered follow-ups turn red on Baylor\'s wall monitor.',
            reply: [line('baylor', 'Deferred. The follow-ups sit red on my monitor.')] }
        ] }
    ] },
    { slots: [
      clockIn(3, 'Weekly queue close day begins with steady rain slowing commuters at the door. How do you start?', [
        line('narrator', 'Rain slows the door at 8:57. Today is the weekly queue close, and open tickets get tagged.'),
        line('you', 'Close day. Whatever is left open rolls into next week.')
      ], [
        { label: 'Arrive early',
          outcome: 'You open the ticket dashboard before the phone lines light up.',
          reply: [line('narrator', 'You open the dashboard before the phone lines light up.')] },
        { label: 'Notify Baylor of a 5-minute delay',
          outcome: 'Baylor acknowledges your message and holds queue assignment for five minutes.',
          reply: [line('you', 'The rain is holding me. Five minutes.'),
            line('baylor', 'Received. I will hold the queue.')] },
        { label: 'Clock in 20 minutes late',
          outcome: 'Unclaimed alerts are already flashing on your screen when you sit down.',
          reply: [line('narrator', 'You clock in at 9:20 to unclaimed alerts already flashing.')] }
      ]),
      { id: 'd3s2', type: 'task', room: 'openOffice', with: ['devon', 'linden'],
        title: 'Aged VIP triage',
        situation: 'Twelve aged VIP tickets need root-cause tags before final closure. How do you prep them?',
        scene: [
          line('devon', 'Twelve aged VIP tickets. They need root-cause tags before final closure.'),
          line('linden', 'Tag them right, not fast. VIPs notice sloppy answers.'),
          line('you', 'Twelve tickets, one morning. How do we split it?')
        ],
        choices: [
          { id: 'd3s2a', label: 'Verify root causes with Linden', time: 3, energy: 2, work: 5, late: 0, trust: { linden: 12, baylor: 4 },
            outcome: 'Each VIP ticket gets a verified root cause that holds up under review.',
            reply: [line('linden', 'Each root cause checked. These tags will hold under review.'),
              line('baylor', 'Verified work. That is what I want.')] },
          { id: 'd3s2b', label: 'Fast-tag VIP threads with Devon', time: 2, energy: 1, work: 3, late: 0, trust: { devon: 9 },
            outcome: 'Devon helps you sort all twelve tickets into clear action buckets.',
            reply: [line('devon', 'Twelve tickets sorted into buckets. Fast and clear.')] },
          { id: 'd3s2c', label: 'Mute queue alerts until afternoon', time: 0, energy: 0, work: 0, late: 0, trust: { baylor: -4 },
            outcome: 'The VIP counter ticks upward untouched through lunch.',
            reply: [line('narrator', 'The VIP counter ticks upward untouched through lunch.'),
              line('baylor', 'Muted alerts, open tickets. That is on today\'s close.')] }
        ] },
      { id: 'd3s3', type: 'task', room: 'managerOffice', with: ['baylor', 'linden'],
        title: 'Weekly VIP closure',
        situation: 'Baylor wants the aged VIP queue cleared before the weekly support summary goes out.',
        scene: [
          line('baylor', 'The weekly summary goes out at four. The aged VIP queue must clear before it.'),
          line('linden', 'No hasty copy this time. The summary gets read outside this room.'),
          line('you', 'Four o\'clock. The queue is still open.')
        ],
        choices: [
          { id: 'd3s3a', label: 'Deliver a full custom-resolved VIP ledger', time: 4, energy: 4, work: 8, late: 0, trust: { baylor: 10 },
            outcome: 'Every VIP account receives a tailored fix and Baylor commends your thoroughness.',
            reply: [line('baylor', 'Every account tailored and closed. The summary is clean.')] },
          { id: 'd3s3b', label: 'Pitch a fast macro-based closure summary', time: 2, energy: 2, work: 5, late: 0, trust: { baylor: 8, linden: 4 },
            rule: { ifTrust: 'linden', below: 50, then: { baylor: -5 },
              note: 'Linden spots unverified macro shortcuts in your summary and flags them to Baylor.' },
            outcome: 'You close the VIP list quickly using condensed macro responses.',
            reply: [line('baylor', 'Closed fast. The macros carried the weight.'),
              line('you', 'Condensed replies. The list is clear.')] },
          { id: 'd3s3c', label: 'Roll open VIP tickets into next week', time: 0, energy: 0, work: 0, late: 0, trust: { baylor: -7 },
            outcome: 'Carry-over VIP tickets blemish Baylor\'s weekly closure report.',
            reply: [line('baylor', 'They roll into next week. The report carries the blemish.')] }
        ] }
    ] }
  ]
};
