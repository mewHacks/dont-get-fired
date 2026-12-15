// Level 1: First Desk. One boss, one colleague, two decisions a day, no meetings.

const clockIn = (day, situation) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Lobby clock-in',
  situation,
  choices: [
    { id: `d${day}s1a`, label: 'Take the stairs early', time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You reach your desk ahead of the morning rush.' },
    { id: `d${day}s1b`, label: 'Message Rowan about a 5-minute delay', time: 0, energy: 1, work: 0, late: 5, trust: { rowan: 4 },
      outcome: 'Rowan replies with a quick nod and holds the morning tray for you.' },
    { id: `d${day}s1c`, label: 'Clock in 20 minutes late', time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'You slip past reception after the bell while the badge reader records the gap.' }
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
      clockIn(1, 'It is your first morning and the badge desk queue stretches across the lobby. How do you get upstairs?'),
      { id: 'd1s2', type: 'task', room: 'openOffice', with: ['rowan', 'kiran'],
        title: 'Onboarding intake tray',
        situation: 'A tall stack of unlogged forms sits beside your monitor while your login finishes loading. How do you handle the tray?',
        choices: [
          { id: 'd1s2a', label: 'Clear the entire tray solo', time: 4, energy: 3, work: 6, late: 0, trust: { rowan: 11, kiran: 4 },
            outcome: 'Every form is stamped before dusk, and Rowan marks your first day as productive.' },
          { id: 'd1s2b', label: 'Pair with Kiran on priority forms', time: 2, energy: 2, work: 4, late: 0, trust: { kiran: 17, rowan: 9 },
            outcome: 'Kiran shows you three cabinet shortcuts and you clear the urgent half cleanly.' },
          { id: 'd1s2c', label: 'Read the binder and leave the tray', time: 0, energy: 0, work: 0, late: 0, trust: { rowan: -6 },
            outcome: 'You memorise the folder codes, while the untouched stack grows taller.' }
        ] }
    ] },
    { slots: [
      clockIn(2, 'Courier vans block the front kerb and the lift lobby is packed. How do you start day two?'),
      { id: 'd2s2', type: 'task', room: 'openOffice', with: ['rowan', 'kiran'],
        title: 'Archive box migration',
        situation: 'A crate of mislabelled paper files needs digitising before the afternoon courier pickup. What is your plan?',
        choices: [
          { id: 'd2s2a', label: 'Digitise the whole crate end to end', time: 4, energy: 3, work: 7, late: 0, trust: { rowan: 11, kiran: 4 },
            outcome: 'The full crate leaves with the courier and Rowan ticks off the migration list.' },
          { id: 'd2s2b', label: 'Co-index active folders with Kiran', time: 2, energy: 2, work: 4, late: 0, trust: { kiran: 17, rowan: 9 },
            outcome: 'You and Kiran sort the live files fast and label the rest for easy filing.' },
          { id: 'd2s2c', label: 'Stack the folders for tomorrow', time: 0, energy: 0, work: 0, late: 0, trust: { rowan: -6 },
            outcome: 'The courier leaves empty-handed and Rowan frowns at the sealed crate.' }
        ] }
    ] },
    { slots: [
      clockIn(3, 'Probation check-out morning arrives with rain slowing the street outside. How do you clock in?'),
      { id: 'd3s2', type: 'task', room: 'openOffice', with: ['rowan', 'kiran'],
        title: 'Probation docket check-out',
        situation: 'One numbered docket does not match the weekly ledger ahead of Rowan\'s afternoon review. How far do you dig?',
        choices: [
          { id: 'd3s2a', label: 'Reconcile the full ledger line by line', time: 4, energy: 3, work: 7, late: 0, trust: { rowan: 12, kiran: 5 },
            outcome: 'You trace the stray docket to an old batch and close the ledger without errors.' },
          { id: 'd3s2b', label: 'Verify core entries with Kiran', time: 2, energy: 2, work: 5, late: 0, trust: { kiran: 16, rowan: 10 },
            outcome: 'Kiran spots the transposed digit in minutes and Rowan accepts the joint note.' },
          { id: 'd3s2c', label: 'Log the mismatch without fixing it', time: 0, energy: 0, work: 0, late: 0, trust: { rowan: -7 },
            outcome: 'The discrepancy stays open on Rowan\'s review sheet at the end of the week.' }
        ] }
    ] }
  ]
};
