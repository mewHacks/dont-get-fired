// Level 3: Stand-Up Pressure. One boss, two colleagues, three decisions a day including one meeting.

const clockIn = (day, situation) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Lobby clock-in',
  situation,
  choices: [
    { id: `d${day}s1a`, label: 'Arrive early', time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You warm up your design canvas in a quiet studio.' },
    { id: `d${day}s1b`, label: 'Notify Hollis of a 5-minute delay', time: 0, energy: 1, work: 0, late: 5, trust: { hollis: 3 },
      outcome: 'Hollis appreciates the heads-up before pinning critique boards.' },
    { id: `d${day}s1c`, label: 'Clock in 20 minutes late', time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'Pin-up boards are already half covered when you reach your desk.' }
  ]
});

export default {
  id: 'level03',
  number: 3,
  title: 'Stand-Up Pressure',
  summary: 'A studio critique joins the timetable and eats into production hours.',
  budgets: { time: 6, energy: 5 },
  workTarget: { intern: 5, freshGraduate: 7, experienced: 9 },
  rooms: ['lobby', 'openOffice', 'managerOffice', 'meetingRoom'],
  cast: [
    { id: 'hollis', name: 'Hollis', kind: 'boss', title: 'Studio Manager', startTrust: 55, home: 'managerOffice',
      style: 'Runs crisp midday critiques and notices both late arrivals and thin rationale.' },
    { id: 'quinn', name: 'Quinn', kind: 'colleague', title: 'UX Researcher', startTrust: 38, home: 'openOffice',
      style: 'Insists on user-test evidence before praising any screen layout.' },
    { id: 'avery', name: 'Avery', kind: 'colleague', title: 'UI Prototyper', startTrust: 62, home: 'openOffice',
      style: 'Generous with component kits and quick to co-build interactive mocks.' }
  ],
  days: [
    { slots: [
      clockIn(1, 'Critique boards are going up upstairs while the lobby turnstile slows to a crawl. How do you arrive?'),
      { id: 'd1s2', type: 'meeting', room: 'meetingRoom', with: ['hollis', 'quinn', 'avery'],
        title: 'Wireframe studio critique',
        situation: 'Midday critique starts in two minutes and Hollis expects annotated user flows on the screen.',
        choices: [
          { id: 'd1s2a', label: 'Present annotated user flows on time', time: 2, energy: 2, work: 2, late: 0, trust: { hollis: 8, quinn: 4 },
            outcome: 'Your structured walkthrough anchors the session and Hollis notes your preparation.' },
          { id: 'd1s2b', label: 'Join 10 minutes late with a one-slide summary', time: 1, energy: 1, work: 1, late: 10, trust: { hollis: 3 },
            outcome: 'Your single slide catches up quickly, though Hollis glances at the wall clock.' },
          { id: 'd1s2c', label: 'Enter 25 minutes late without slides', time: 0, energy: 0, work: 0, late: 25, trust: { hollis: -4 },
            outcome: 'Critique is wrapping up and your slot gets skipped.' }
        ] },
      { id: 'd1s3', type: 'task', room: 'openOffice', with: ['quinn', 'avery'],
        title: 'Afternoon wireframe build',
        situation: 'Critique notes need turning into working screens before end of day. How do you spend the afternoon?',
        choices: [
          { id: 'd1s3a', label: 'Build the complete wireframe set', time: 4, energy: 3, work: 7, late: 0, trust: { hollis: 7, avery: 4 },
            outcome: 'Every flow screen is wired cleanly before you shut your laptop.' },
          { id: 'd1s3b', label: 'Fold Quinn\'s research into core screens', time: 2, energy: 2, work: 4, late: 0, trust: { quinn: 13, avery: 6 },
            outcome: 'Quinn warms to seeing real interview findings shape the layout.' },
          { id: 'd1s3c', label: 'Export blank placeholder frames', time: 0, energy: 0, work: 0, late: 0, trust: { hollis: -5 },
            outcome: 'Empty grey boxes sit in the shared folder overnight.' }
        ] }
    ] },
    { slots: [
      clockIn(2, 'Usability participants arrive at noon and the ground-floor queue is sluggish. How do you clock in?'),
      { id: 'd2s2', type: 'meeting', room: 'meetingRoom', with: ['hollis', 'quinn', 'avery'],
        title: 'Accessibility critique',
        situation: 'The studio gathers to review contrast ratios and keyboard focus order across yesterday\'s mocks.',
        choices: [
          { id: 'd2s2a', label: 'Walk through contrast audit on time', time: 2, energy: 2, work: 2, late: 0, trust: { hollis: 8, quinn: 5 },
            outcome: 'Your clear contrast matrix settles three open layout debates.' },
          { id: 'd2s2b', label: 'Join 10 minutes late with key fixes listed', time: 1, energy: 1, work: 1, late: 10, trust: { hollis: 3 },
            outcome: 'You slot your fix list into the agenda despite the late entrance.' },
          { id: 'd2s2c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { hollis: -4 },
            outcome: 'Avery has already presented around your missing screens.' }
        ] },
      { id: 'd2s3', type: 'task', room: 'openOffice', with: ['quinn', 'avery'],
        title: 'Keyboard focus remediation',
        situation: 'Two modal dialogs still trap keyboard users ahead of tomorrow\'s prototype freeze.',
        choices: [
          { id: 'd2s3a', label: 'Ship full keyboard-nav remediation', time: 4, energy: 3, work: 8, late: 0, trust: { hollis: 8, avery: 4 },
            outcome: 'Tab order glides across every modal without a single focus trap.' },
          { id: 'd2s3b', label: 'Pair with Quinn on focus-trap evidence', time: 2, energy: 2, work: 4, late: 0, trust: { quinn: 12, hollis: 4 },
            outcome: 'Quinn validates your priority fixes against real assistive-tech transcripts.' },
          { id: 'd2s3c', label: 'Log known issues without patching mocks', time: 0, energy: 0, work: 0, late: 0, trust: { hollis: -6 },
            outcome: 'The issue tracker grows longer while the prototype stays broken.' }
        ] }
    ] },
    { slots: [
      clockIn(3, 'Prototype freeze day dawns busy in the lobby as demo screens warm up upstairs. How do you arrive?'),
      { id: 'd3s2', type: 'meeting', room: 'meetingRoom', with: ['hollis', 'quinn', 'avery'],
        title: 'Prototype freeze review',
        situation: 'Hollis is locking screens for the stakeholder demo and wants every change justified.',
        choices: [
          { id: 'd3s2a', label: 'Defend freeze screens from the start', time: 2, energy: 2, work: 2, late: 0, trust: { hollis: 8, avery: 4 },
            outcome: 'You open on time and every screen passes freeze review cleanly.' },
          { id: 'd3s2b', label: 'Join 10 minutes late with a delta note', time: 1, energy: 1, work: 1, late: 10, trust: { hollis: 4 },
            rule: { ifTrust: 'quinn', below: 48, then: { hollis: -5 },
              note: 'While you were out, Quinn questioned your unbacked user assumptions in front of Hollis.' },
            outcome: 'You summarize the final screen deltas once you take your seat.' },
          { id: 'd3s2c', label: 'Slip in 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { hollis: -5 },
            outcome: 'Freeze decisions were made without your input and Hollis looks unimpressed.' }
        ] },
      { id: 'd3s3', type: 'task', room: 'managerOffice', with: ['hollis', 'avery'],
        title: 'Stakeholder demo package',
        situation: 'The final interactive build is due on Hollis\'s laptop before stakeholders dial in.',
        choices: [
          { id: 'd3s3a', label: 'Package the complete interactive demo', time: 4, energy: 3, work: 8, late: 0, trust: { hollis: 9 },
            outcome: 'Every transition clicks smoothly and Hollis approves the demo build.' },
          { id: 'd3s3b', label: 'Ship the core user flow with Avery', time: 2, energy: 2, work: 5, late: 0, trust: { avery: 8, hollis: 5 },
            outcome: 'Avery polishes the primary path with you and the demo lands solidly.' },
          { id: 'd3s3c', label: 'Hand over static screenshots only', time: 0, energy: 0, work: 0, late: 0, trust: { hollis: -7 },
            outcome: 'Flat images replace the promised clickable prototype during review.' }
        ] }
    ] }
  ]
};
