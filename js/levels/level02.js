// Level 2: Two Queues. One boss, two colleagues, three decisions a day, no meetings.

const clockIn = (day, situation) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Lobby clock-in',
  situation,
  choices: [
    { id: `d${day}s1a`, label: 'Arrive early', time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You open the ticket dashboard before the phone lines light up.' },
    { id: `d${day}s1b`, label: 'Notify Baylor of a 5-minute delay', time: 0, energy: 1, work: 0, late: 5, trust: { baylor: 3 },
      outcome: 'Baylor acknowledges your message and holds queue assignment for five minutes.' },
    { id: `d${day}s1c`, label: 'Clock in 20 minutes late', time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'Unclaimed alerts are already flashing on your screen when you sit down.' }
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
      clockIn(1, 'A weekend billing glitch has filled the support board overnight. How do you arrive?'),
      { id: 'd1s2', type: 'task', room: 'openOffice', with: ['devon', 'linden'],
        title: 'Morning ticket surge',
        situation: 'Refund requests are pouring in faster than standard replies can clear them. Who do you work with first?',
        choices: [
          { id: 'd1s2a', label: 'Blitz live chats beside Devon', time: 3, energy: 2, work: 4, late: 0, trust: { devon: 10, baylor: 3 },
            outcome: 'You and Devon burn down dozens of live chats before noon.' },
          { id: 'd1s2b', label: 'Draft verified reply templates with Linden', time: 2, energy: 1, work: 3, late: 0, trust: { linden: 15, baylor: 3 },
            outcome: 'Linden approves two clean templates that prevent repeat replies.' },
          { id: 'd1s2c', label: 'Skim the backlog without claiming tickets', time: 0, energy: 0, work: 0, late: 0, trust: { devon: -3 },
            outcome: 'You read old threads while Devon absorbs the morning rush alone.' }
        ] },
      { id: 'd1s3', type: 'task', room: 'managerOffice', with: ['baylor'],
        title: 'Afternoon refund batch',
        situation: 'Baylor needs the priority refund queue closed before finance locks the daily run.',
        choices: [
          { id: 'd1s3a', label: 'Close the full priority batch', time: 4, energy: 4, work: 8, late: 0, trust: { baylor: 9 },
            outcome: 'Every priority refund makes the cutoff and Baylor posts clean numbers.' },
          { id: 'd1s3b', label: 'Close top accounts and hand over notes', time: 2, energy: 2, work: 4, late: 0, trust: { baylor: 7, devon: 7 },
            outcome: 'Top accounts clear on time and Devon picks up your tidy notes.' },
          { id: 'd1s3c', label: 'Leave open refunds for the night queue', time: 0, energy: 0, work: 0, late: 0, trust: { baylor: -6 },
            outcome: 'Finance locks the run with your batch still sitting in pending.' }
        ] }
    ] },
    { slots: [
      clockIn(2, 'Repeat complaints are bouncing back into the inbox as lifts fill up downstairs. How do you clock in?'),
      { id: 'd2s2', type: 'task', room: 'openOffice', with: ['linden'],
        title: 'Knowledge base rewrite',
        situation: 'Outdated help macros are giving customers obsolete billing steps. Linden asks for a careful pass.',
        choices: [
          { id: 'd2s2a', label: 'Audit and rewrite the full macro set', time: 3, energy: 2, work: 5, late: 0, trust: { linden: 14, baylor: 4 },
            outcome: 'Linden signs off on the refreshed guide and bounce rates drop at once.' },
          { id: 'd2s2b', label: 'Patch the top two broken macros', time: 2, energy: 1, work: 3, late: 0, trust: { linden: 9 },
            outcome: 'The worst errors stop repeating and Linden appreciates the quick check.' },
          { id: 'd2s2c', label: 'Bookmark broken articles for later', time: 0, energy: 0, work: 0, late: 0, trust: { linden: -4 },
            outcome: 'Agents keep sending stale instructions all morning.' }
        ] },
      { id: 'd2s3', type: 'task', room: 'openOffice', with: ['devon', 'baylor'],
        title: 'Rebound queue sweep',
        situation: 'Customers who got bad instructions yesterday are replying angrily this afternoon.',
        choices: [
          { id: 'd2s3a', label: 'Resolve the entire rebound queue', time: 4, energy: 4, work: 8, late: 0, trust: { baylor: 9 },
            outcome: 'You calm every reopened thread and Baylor clears the warning flag.' },
          { id: 'd2s3b', label: 'Pair with Devon on urgent threads', time: 2, energy: 2, work: 4, late: 0, trust: { devon: 11, baylor: 6 },
            outcome: 'Devon shares calm phrasing and the sharpest complaints settle down.' },
          { id: 'd2s3c', label: 'Defer reopened threads to tomorrow', time: 0, energy: 0, work: 0, late: 0, trust: { baylor: -6 },
            outcome: 'Unanswered follow-ups turn red on Baylor\'s wall monitor.' }
        ] }
    ] },
    { slots: [
      clockIn(3, 'Weekly queue close day begins with steady rain slowing commuters at the door. How do you start?'),
      { id: 'd3s2', type: 'task', room: 'openOffice', with: ['devon', 'linden'],
        title: 'Aged VIP triage',
        situation: 'Twelve aged VIP tickets need root-cause tags before final closure. How do you prep them?',
        choices: [
          { id: 'd3s2a', label: 'Verify root causes with Linden', time: 3, energy: 2, work: 5, late: 0, trust: { linden: 12, baylor: 4 },
            outcome: 'Each VIP ticket gets a verified root cause that holds up under review.' },
          { id: 'd3s2b', label: 'Fast-tag VIP threads with Devon', time: 2, energy: 1, work: 3, late: 0, trust: { devon: 9 },
            outcome: 'Devon helps you sort all twelve tickets into clear action buckets.' },
          { id: 'd3s2c', label: 'Mute queue alerts until afternoon', time: 0, energy: 0, work: 0, late: 0, trust: { baylor: -4 },
            outcome: 'The VIP counter ticks upward untouched through lunch.' }
        ] },
      { id: 'd3s3', type: 'task', room: 'managerOffice', with: ['baylor', 'linden'],
        title: 'Weekly VIP closure',
        situation: 'Baylor wants the aged VIP queue cleared before the weekly support summary goes out.',
        choices: [
          { id: 'd3s3a', label: 'Deliver a full custom-resolved VIP ledger', time: 4, energy: 4, work: 8, late: 0, trust: { baylor: 10 },
            outcome: 'Every VIP account receives a tailored fix and Baylor commends your thoroughness.' },
          { id: 'd3s3b', label: 'Pitch a fast macro-based closure summary', time: 2, energy: 2, work: 5, late: 0, trust: { baylor: 8, linden: 4 },
            rule: { ifTrust: 'linden', below: 50, then: { baylor: -5 },
              note: 'Linden spots unverified macro shortcuts in your summary and flags them to Baylor.' },
            outcome: 'You close the VIP list quickly using condensed macro responses.' },
          { id: 'd3s3c', label: 'Roll open VIP tickets into next week', time: 0, energy: 0, work: 0, late: 0, trust: { baylor: -7 },
            outcome: 'Carry-over VIP tickets blemish Baylor\'s weekly closure report.' }
        ] }
    ] }
  ]
};
