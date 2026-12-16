// Level 2: Two Queues. One boss, two colleagues, three decisions a day, no meetings.
// Each slot has a `scene` (dialogue before the choice) and each choice a `reply` (dialogue after it).

const line = (who, text) => ({ who, text });

// Same costs every morning; the story and the wording change per day.
const clockIn = (day, situation, scene, options) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Morning clock-in',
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
  title: 'Angry Customers',
  summary: 'One manager, two piles of customer complaints and no meetings to hide in.',
  budgets: { time: 6, energy: 5 },
  workTarget: { intern: 6, freshGraduate: 10, experienced: 11 },
  rooms: ['lobby', 'openOffice', 'managerOffice'],
  cast: [
    { id: 'baylor', name: 'Priya', kind: 'boss', title: 'Customer Service Manager', startTrust: 55, home: 'managerOffice',
      style: 'Counts how many cases you close. Hates shortcuts nobody has checked.' },
    { id: 'devon', name: 'Hafiz', kind: 'colleague', title: 'Chat Support', startTrust: 60, home: 'openOffice',
      style: 'Very fast at live chats and happy to share tricks.' },
    { id: 'linden', name: 'Mei Ling', kind: 'colleague', title: 'Reply Writer', startTrust: 40, home: 'openOffice',
      style: 'Looks after the saved replies. Cannot stand careless copy-paste.' }
  ],
  days: [
    { slots: [
      clockIn(1, 'A billing bug charged people twice over the weekend. How do you arrive?', [
        line('narrator', 'First morning. 8:54 and the complaint board is already full of double charges.'),
        line('devon', 'Chats never stop one. Refund requests are piling up already.'),
        line('you', 'Whole board red before nine. Today going to be tough.')
      ], [
        { label: 'Come in early',
          outcome: 'You open the complaint system before the phones start ringing.',
          reply: [line('narrator', 'You open the complaint system before the phones start ringing.')] },
        { label: 'Message Priya: "5 minutes late"',
          outcome: 'Priya holds your share of cases for five minutes.',
          reply: [line('you', 'The lift very slow. I\'ll reach in five minutes.'),
            line('baylor', 'Okay, got it. I\'ll hold your cases for you.')] },
        { label: 'Reach 20 minutes late',
          outcome: 'Urgent alerts are already blinking when you sit down.',
          reply: [line('narrator', 'You sit down at 9:20 to blinking alerts. You didn\'t tell anyone.')] }
      ]),
      { id: 'd1s2', type: 'task', room: 'openOffice', with: ['devon', 'linden'],
        title: 'The morning rush',
        situation: 'Refund requests are coming faster than anyone can reply. Who do you help first?',
        scene: [
          line('devon', 'So many refunds. The live chats are the ones on fire.'),
          line('linden', 'Whatever we send, make sure it\'s correct. Wrong answer, they come back twice.'),
          line('you', 'Board is red and the afternoon won\'t wait.')
        ],
        choices: [
          { id: 'd1s2a', label: 'Attack the live chats with Hafiz', time: 3, energy: 2, work: 4, late: 0, trust: { devon: 10, baylor: 3 },
            outcome: 'You and Hafiz clear dozens of chats before lunch.',
            reply: [line('devon', 'Whole wave cleared! Steady lah.'),
              line('baylor', 'So many closed before noon. The numbers look good.')] },
          { id: 'd1s2b', label: 'Write proper replies with Mei Ling', time: 2, energy: 1, work: 3, late: 0, trust: { linden: 15, baylor: 3 },
            outcome: 'Mei Ling approves two good replies that stop people asking again.',
            reply: [line('linden', 'These two replies are solid. No more repeat questions.'),
              line('baylor', 'Correct wording. That\'s what I want going out.')] },
          { id: 'd1s2c', label: 'Just scroll the old cases', time: 0, energy: 0, work: 0, late: 0, trust: { devon: -3 },
            outcome: 'You read old cases while Hafiz handles the whole rush alone.',
            reply: [line('devon', 'Fine lah. I handle the chats.'),
              line('narrator', 'Hafiz faces the rush alone while you scroll.')] }
        ] },
      { id: 'd1s3', type: 'task', room: 'managerOffice', with: ['baylor'],
        title: 'Refunds before 5pm',
        situation: 'Priya needs the urgent refunds done before the bank cut-off.',
        scene: [
          line('baylor', 'The bank cuts off at five. All urgent refunds must go before that.'),
          line('you', 'If we miss it, customers wait one more day.')
        ],
        choices: [
          { id: 'd1s3a', label: 'Finish every urgent refund', time: 4, energy: 4, work: 8, late: 0, trust: { baylor: 9 },
            outcome: 'All refunds go through in time. Priya is very happy.',
            reply: [line('baylor', 'All done before cut-off. Beautiful.')] },
          { id: 'd1s3b', label: 'Do the big ones, pass the rest', time: 2, energy: 2, work: 4, late: 0, trust: { baylor: 7, devon: 7 },
            outcome: 'The big refunds go on time and Hafiz takes over using your neat notes.',
            reply: [line('baylor', 'The big ones are done. Hafiz, my notes are for you.'),
              line('devon', 'Thanks, I\'ll take it from here.')] },
          { id: 'd1s3c', label: 'Leave them for night shift', time: 0, energy: 0, work: 0, late: 0, trust: { baylor: -6 },
            outcome: 'The bank closes and your refunds are still stuck.',
            reply: [line('narrator', 'The bank closes and your refunds are still stuck.'),
              line('baylor', 'Still open tonight? That one goes on my record also.')] }
        ] }
    ] },
    { slots: [
      clockIn(2, 'Same customers complaining again, and the lifts are full. How do you clock in?', [
        line('narrator', '8:58. The lift is crawling and the same complaints are back in the inbox.'),
        line('you', 'Same bug, day two. The queue is not getting shorter.')
      ], [
        { label: 'Come in early',
          outcome: 'You open the complaint system before the phones start ringing.',
          reply: [line('narrator', 'You\'re at your screen before the phones even ring.')] },
        { label: 'Message Priya: "5 minutes late"',
          outcome: 'Priya holds your share of cases for five minutes.',
          reply: [line('you', 'Lift slow again. Five minutes only.'),
            line('baylor', 'Okay. I\'ll hold for you.')] },
        { label: 'Reach 20 minutes late',
          outcome: 'Urgent alerts are already blinking when you sit down.',
          reply: [line('narrator', 'You sit down at 9:20, alerts piling up, no warning given.')] }
      ]),
      { id: 'd2s2', type: 'task', room: 'openOffice', with: ['linden'],
        title: 'The outdated replies',
        situation: 'The saved replies still give the old payment steps. Mei Ling asks for a careful fix.',
        scene: [
          line('linden', 'The saved replies still show the old steps. Customers are kena because of it.'),
          line('you', 'How carefully should we check before people use them again?')
        ],
        choices: [
          { id: 'd2s2a', label: 'Check and rewrite all of them', time: 3, energy: 2, work: 5, late: 0, trust: { linden: 14, baylor: 4 },
            outcome: 'Mei Ling approves the new guide and repeat cases drop straight away.',
            reply: [line('linden', 'Every reply checked. This one can last.'),
              line('baylor', 'Fewer customers coming back already. Good.')] },
          { id: 'd2s2b', label: 'Fix the two worst ones', time: 2, energy: 1, work: 3, late: 0, trust: { linden: 9 },
            outcome: 'The worst mistakes stop. Mei Ling appreciates the quick check.',
            reply: [line('linden', 'The two worst are fixed. Those complaints should stop.')] },
          { id: 'd2s2c', label: 'Save them to fix later', time: 0, energy: 0, work: 0, late: 0, trust: { linden: -4 },
            outcome: 'Everyone keeps sending the old, wrong steps all morning.',
            reply: [line('linden', 'Saved for later, is it? Meanwhile people are still sending wrong steps.')] }
        ] },
      { id: 'd2s3', type: 'task', room: 'openOffice', with: ['devon', 'baylor'],
        title: 'The angry comebacks',
        situation: 'Customers who got wrong steps yesterday are now very angry.',
        scene: [
          line('baylor', 'The ones who got wrong steps are back, and angry. We settle it today.'),
          line('devon', 'I know some calm words that usually cool them down.'),
          line('you', 'The warning lights on the wall screen are going up.')
        ],
        choices: [
          { id: 'd2s3a', label: 'Settle every angry case', time: 4, energy: 4, work: 8, late: 0, trust: { baylor: 9 },
            outcome: 'You calm every customer and Priya removes the warning.',
            reply: [line('baylor', 'Everyone calm, warning gone. Okay, today is settled.')] },
          { id: 'd2s3b', label: 'Handle the worst ones with Hafiz', time: 2, energy: 2, work: 4, late: 0, trust: { devon: 11, baylor: 6 },
            outcome: 'Hafiz shares what to say and the angriest ones cool down.',
            reply: [line('devon', 'See? Say sorry nicely first. The fierce ones also cool down.'),
              line('baylor', 'Urgent ones handled. Good.')] },
          { id: 'd2s3c', label: 'Reply them tomorrow', time: 0, energy: 0, work: 0, late: 0, trust: { baylor: -6 },
            outcome: 'Unanswered customers turn red on Priya\'s screen.',
            reply: [line('baylor', 'Tomorrow? They\'re all red on my screen now.')] }
        ] }
    ] },
    { slots: [
      clockIn(3, 'Last day of the week and it\'s raining. All cases get counted today. How do you start?', [
        line('narrator', '8:57, everyone\'s stuck in the rain. Today is weekly closing for all open cases.'),
        line('you', 'Closing day. Whatever is still open drags into next week.')
      ], [
        { label: 'Come in early',
          outcome: 'You open the complaint system before the phones start ringing.',
          reply: [line('narrator', 'You open the system before the phones start ringing.')] },
        { label: 'Message Priya: "Rain, 5 minutes late"',
          outcome: 'Priya holds your share of cases for five minutes.',
          reply: [line('you', 'Stuck in the rain. Five minutes.'),
            line('baylor', 'Okay. I\'ll hold your queue.')] },
        { label: 'Reach 20 minutes late',
          outcome: 'Urgent alerts are already blinking when you sit down.',
          reply: [line('narrator', 'You clock in at 9:20 with alerts already blinking.')] }
      ]),
      { id: 'd3s2', type: 'task', room: 'openOffice', with: ['devon', 'linden'],
        title: 'The VIP customers',
        situation: 'Twelve VIP customers have waited too long. Each case needs a reason written down.',
        scene: [
          line('devon', 'Twelve VIPs, waited very long. Write what went wrong before we close them.'),
          line('linden', 'Do it properly, don\'t rush. VIPs can smell a lazy answer.'),
          line('you', 'Twelve cases, one morning. How to split?')
        ],
        choices: [
          { id: 'd3s2a', label: 'Check the reasons with Mei Ling', time: 3, energy: 2, work: 5, late: 0, trust: { linden: 12, baylor: 4 },
            outcome: 'Every VIP case gets a proper, checked reason.',
            reply: [line('linden', 'All checked. Nobody can argue with these.'),
              line('baylor', 'Proper work. That\'s what I like.')] },
          { id: 'd3s2b', label: 'Sort them quickly with Hafiz', time: 2, energy: 1, work: 3, late: 0, trust: { devon: 9 },
            outcome: 'Hafiz helps you group all twelve so they\'re easy to handle.',
            reply: [line('devon', 'Twelve cases sorted into groups. Fast and clear.')] },
          { id: 'd3s2c', label: 'Mute the alerts until afternoon', time: 0, energy: 0, work: 0, late: 0, trust: { baylor: -4 },
            outcome: 'The VIP count keeps climbing while you\'re not looking.',
            reply: [line('narrator', 'The VIP count keeps climbing while you\'re not looking.'),
              line('baylor', 'You muted it? Those are due today.')] }
        ] },
      { id: 'd3s3', type: 'task', room: 'managerOffice', with: ['baylor', 'linden'],
        title: 'Weekly VIP closing',
        situation: 'Priya wants all the old VIP cases done before the weekly report goes out.',
        scene: [
          line('baylor', 'Report goes out at four. VIP cases must be cleared before that.'),
          line('linden', 'No lazy copy-paste. The big bosses read this report.'),
          line('you', 'Four o\'clock. Cases still open.')
        ],
        choices: [
          { id: 'd3s3a', label: 'Give every VIP a proper answer', time: 4, energy: 4, work: 8, late: 0, trust: { baylor: 10 },
            outcome: 'Every VIP gets their own fix. Priya praises your effort.',
            reply: [line('baylor', 'Every case settled properly. The report looks clean.')] },
          { id: 'd3s3b', label: 'Close them with copy-paste replies', time: 2, energy: 2, work: 5, late: 0, trust: { baylor: 8, linden: 4 },
            rule: { ifTrust: 'linden', below: 50, then: { baylor: -5 },
              note: 'Mei Ling spots replies nobody checked and tells Priya.' },
            outcome: 'You close the VIP list fast using short saved replies.',
            reply: [line('baylor', 'Closed very fast, all thanks to copy-paste.'),
              line('you', 'Short replies, but the list is clear.')] },
          { id: 'd3s3c', label: 'Push them to next week', time: 0, energy: 0, work: 0, late: 0, trust: { baylor: -7 },
            outcome: 'The leftover VIP cases spoil Priya\'s weekly report.',
            reply: [line('baylor', 'Next week? My report looks bad because of this.')] }
        ] }
    ] }
  ]
};
