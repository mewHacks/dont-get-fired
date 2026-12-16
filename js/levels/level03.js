// Level 3: Stand-Up Pressure. One boss, two colleagues, three decisions a day including one meeting.
// Each slot has a `scene` (dialogue before the choice) and each choice a `reply` (dialogue after it).

const line = (who, text) => ({ who, text });

// Same costs every morning; the story and the wording change per day.
const clockIn = (day, situation, scene, options) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Lobby clock-in',
  situation, scene,
  choices: [
    { id: `d${day}s1a`, label: options[0].label, time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You warm up your design canvas in a quiet studio.', reply: options[0].reply },
    { id: `d${day}s1b`, label: options[1].label, time: 0, energy: 1, work: 0, late: 5, trust: { hollis: 3 },
      outcome: 'Hollis appreciates the heads-up before pinning critique boards.', reply: options[1].reply },
    { id: `d${day}s1c`, label: options[2].label, time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'Pin-up boards are already half covered when you reach your desk.', reply: options[2].reply }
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
      clockIn(1, 'Critique boards are going up upstairs while the lobby turnstile slows to a crawl. How do you arrive?', [
        line('narrator', 'Day one in the studio. Critique boards go up upstairs and the lobby turnstile crawls.'),
        line('you', 'The pin-up starts at nine sharp, and this queue is not moving.')
      ], [
        { label: 'Arrive early',
          reply: [line('narrator', 'You take a quiet studio desk at 8:55 and warm up your canvas before the pin-up.')] },
        { label: 'Notify Hollis of a 5-minute delay',
          reply: [line('you', 'The turnstile queue is slow. I will be about five minutes.'),
            line('hollis', 'Noted. The boards will still be up when you get here.')] },
        { label: 'Clock in 20 minutes late',
          reply: [line('narrator', 'You clock in at 9:20. The pin-up boards are already half covered.')] }
      ]),
      { id: 'd1s2', type: 'meeting', room: 'meetingRoom', with: ['hollis', 'quinn', 'avery'],
        title: 'Wireframe studio critique',
        situation: 'Midday critique starts in two minutes and Hollis expects annotated user flows on the screen.',
        scene: [
          line('hollis', 'Critique starts in two minutes. I expect annotated user flows on the screen.'),
          line('quinn', 'The flows must show what users actually said. I have the notes if you want them.'),
          line('avery', 'I can bring the component kit and help you mock it up fast.'),
          line('you', 'Annotated flows, on time, or a mess in front of everyone.')
        ],
        choices: [
          { id: 'd1s2a', label: 'Present annotated user flows on time', time: 2, energy: 2, work: 2, late: 0, trust: { hollis: 8, quinn: 4 },
            outcome: 'Your structured walkthrough anchors the session and Hollis notes your preparation.',
            reply: [line('hollis', 'That is the walkthrough I wanted. Clean flows, clear rationale.'),
              line('quinn', 'The interview notes match your screens. That tracks.')] },
          { id: 'd1s2b', label: 'Join 10 minutes late with a one-slide summary', time: 1, energy: 1, work: 1, late: 10, trust: { hollis: 3 },
            outcome: 'Your single slide catches up quickly, though Hollis glances at the wall clock.',
            reply: [line('you', 'Ten minutes, my fault. Here is the one-slide summary.'),
              line('hollis', 'You may present it. Mind the clock, we started without you.')] },
          { id: 'd1s2c', label: 'Enter 25 minutes late without slides', time: 0, energy: 0, work: 0, late: 25, trust: { hollis: -4 },
            outcome: 'Critique is wrapping up and your slot gets skipped.',
            reply: [line('narrator', 'You walk in as the critique wraps. Your slot is skipped.')] }
        ] },
      { id: 'd1s3', type: 'task', room: 'openOffice', with: ['quinn', 'avery'],
        title: 'Afternoon wireframe build',
        situation: 'Critique notes need turning into working screens before end of day. How do you spend the afternoon?',
        scene: [
          line('quinn', 'The critique notes need working screens by close. No placeholders.'),
          line('avery', 'I will bring the component kit. Say the word and we build it together.'),
          line('you', 'A full set is a lot for one afternoon.')
        ],
        choices: [
          { id: 'd1s3a', label: 'Build the complete wireframe set', time: 4, energy: 3, work: 7, late: 0, trust: { hollis: 7, avery: 4 },
            outcome: 'Every flow screen is wired cleanly before you shut your laptop.',
            reply: [line('narrator', 'You wire every flow before you shut the laptop.'),
              line('avery', 'A clean set. Hollis will be pleased.')] },
          { id: 'd1s3b', label: 'Fold Quinn\'s research into core screens', time: 2, energy: 2, work: 4, late: 0, trust: { quinn: 13, avery: 6 },
            outcome: 'Quinn warms to seeing real interview findings shape the layout.',
            reply: [line('quinn', 'You took the interview quotes straight into the layout. That helps.'),
              line('avery', 'Good pairing. The kit made it quick.')] },
          { id: 'd1s3c', label: 'Export blank placeholder frames', time: 0, energy: 0, work: 0, late: 0, trust: { hollis: -5 },
            outcome: 'Empty grey boxes sit in the shared folder overnight.',
            reply: [line('narrator', 'Grey boxes sit in the shared folder overnight. Nothing to demo.')] }
        ] }
    ] },
    { slots: [
      clockIn(2, 'Usability participants arrive at noon and the ground-floor queue is sluggish. How do you clock in?', [
        line('narrator', 'Day two. Usability participants arrive at noon and the ground-floor queue crawls.'),
        line('you', 'If I am late the critique starts without me. A message first would help.')
      ], [
        { label: 'Arrive early',
          reply: [line('narrator', 'You warm up your canvas in a quiet studio before the participants land at noon.')] },
        { label: 'Notify Hollis of a 5-minute delay',
          reply: [line('you', 'The queue is crawling. I will be five minutes.'),
            line('hollis', 'Thanks for the heads-up. Your slot stands.')] },
        { label: 'Clock in 20 minutes late',
          reply: [line('narrator', 'You clock in at 9:20. The participant briefing started without you.')] }
      ]),
      { id: 'd2s2', type: 'meeting', room: 'meetingRoom', with: ['hollis', 'quinn', 'avery'],
        title: 'Accessibility critique',
        situation: 'The studio gathers to review contrast ratios and keyboard focus order across yesterday\'s mocks.',
        scene: [
          line('hollis', 'Today is accessibility. Contrast ratios and focus order, across yesterday\'s mocks.'),
          line('quinn', 'If the numbers are not backed by test transcripts, it will not pass.'),
          line('avery', 'My mocks are up. Tell me what to change and I will patch them.'),
          line('you', 'The audit has to land clean, in front of everyone.')
        ],
        choices: [
          { id: 'd2s2a', label: 'Walk through contrast audit on time', time: 2, energy: 2, work: 2, late: 0, trust: { hollis: 8, quinn: 5 },
            outcome: 'Your clear contrast matrix settles three open layout debates.',
            reply: [line('hollis', 'The matrix settles it. Three debates closed in one pass.'),
              line('quinn', 'The ratios match the transcripts. That is how it should be done.')] },
          { id: 'd2s2b', label: 'Join 10 minutes late with key fixes listed', time: 1, energy: 1, work: 1, late: 10, trust: { hollis: 3 },
            outcome: 'You slot your fix list into the agenda despite the late entrance.',
            reply: [line('you', 'Ten minutes, my fault. Here is the key fix list.'),
              line('hollis', 'Put it in the agenda. Mind the clock next time.')] },
          { id: 'd2s2c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { hollis: -4 },
            outcome: 'Avery has already presented around your missing screens.',
            reply: [line('narrator', 'You walk in twenty-five minutes late. Avery is presenting around your missing screens.')] }
        ] },
      { id: 'd2s3', type: 'task', room: 'openOffice', with: ['quinn', 'avery'],
        title: 'Keyboard focus remediation',
        situation: 'Two modal dialogs still trap keyboard users ahead of tomorrow\'s prototype freeze.',
        scene: [
          line('avery', 'Two modals still trap keyboard users. Tomorrow the prototype freezes.'),
          line('quinn', 'I have the assistive-tech transcripts. They show exactly where it breaks.'),
          line('you', 'The freeze is tomorrow. This has to be patched today.')
        ],
        choices: [
          { id: 'd2s3a', label: 'Ship full keyboard-nav remediation', time: 4, energy: 3, work: 8, late: 0, trust: { hollis: 8, avery: 4 },
            outcome: 'Tab order glides across every modal without a single focus trap.',
            reply: [line('narrator', 'You fix every tab order. Not a single focus trap left.'),
              line('avery', 'It glides through every modal. That is freeze-ready.')] },
          { id: 'd2s3b', label: 'Pair with Quinn on focus-trap evidence', time: 2, energy: 2, work: 4, late: 0, trust: { quinn: 12, hollis: 4 },
            outcome: 'Quinn validates your priority fixes against real assistive-tech transcripts.',
            reply: [line('quinn', 'The transcripts point at the same two modals. We patch them together.'),
              line('avery', 'Good pairing. Your fixes land with the evidence behind them.')] },
          { id: 'd2s3c', label: 'Log known issues without patching mocks', time: 0, energy: 0, work: 0, late: 0, trust: { hollis: -6 },
            outcome: 'The issue tracker grows longer while the prototype stays broken.',
            reply: [line('narrator', 'You log the known issues and leave the mocks broken.')] }
        ] }
    ] },
    { slots: [
      clockIn(3, 'Prototype freeze day dawns busy in the lobby as demo screens warm up upstairs. How do you arrive?', [
        line('narrator', 'Day three. Freeze day. Demo screens warm up upstairs and the lobby is busy.'),
        line('you', 'Every change needs a rationale today. I cannot arrive late and empty-handed.')
      ], [
        { label: 'Arrive early',
          reply: [line('narrator', 'You warm up your canvas in a quiet studio before the freeze review begins.')] },
        { label: 'Notify Hollis of a 5-minute delay',
          reply: [line('you', 'Lobby is packed. I am five minutes out, delta note in hand.'),
            line('hollis', 'Understood. Bring the note straight to the review.')] },
        { label: 'Clock in 20 minutes late',
          reply: [line('narrator', 'You clock in at 9:20 with no word sent. The boards are half covered.')] }
      ]),
      { id: 'd3s2', type: 'meeting', room: 'meetingRoom', with: ['hollis', 'quinn', 'avery'],
        title: 'Prototype freeze review',
        situation: 'Hollis is locking screens for the stakeholder demo and wants every change justified.',
        scene: [
          line('hollis', 'We lock the screens today. Every change needs a rationale.'),
          line('avery', 'I have the final mocks up. Show me your deltas and I will walk them.'),
          line('you', 'Freeze day. No slack, no excuses.')
        ],
        choices: [
          { id: 'd3s2a', label: 'Defend freeze screens from the start', time: 2, energy: 2, work: 2, late: 0, trust: { hollis: 8, avery: 4 },
            outcome: 'You open on time and every screen passes freeze review cleanly.',
            reply: [line('hollis', 'You opened on time and every screen passed. That is how freeze goes.'),
              line('avery', 'A clean start. I will keep the kit close for the build.')] },
          { id: 'd3s2b', label: 'Join 10 minutes late with a delta note', time: 1, energy: 1, work: 1, late: 10, trust: { hollis: 4 },
            rule: { ifTrust: 'quinn', below: 48, then: { hollis: -5 },
              note: 'While you were out, Quinn questioned your unbacked user assumptions in front of Hollis.' },
            outcome: 'You summarize the final screen deltas once you take your seat.',
            reply: [line('you', 'Ten minutes. Here is the delta note, nothing hidden.'),
              line('hollis', 'Summarise it. And mind the clock, we started without you.')] },
          { id: 'd3s2c', label: 'Slip in 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { hollis: -5 },
            outcome: 'Freeze decisions were made without your input and Hollis looks unimpressed.',
            reply: [line('narrator', 'You slip in late. Freeze decisions were made without you and Hollis looks unimpressed.')] }
        ] },
      { id: 'd3s3', type: 'task', room: 'managerOffice', with: ['hollis', 'avery'],
        title: 'Stakeholder demo package',
        situation: 'The final interactive build is due on Hollis\'s laptop before stakeholders dial in.',
        scene: [
          line('hollis', 'The interactive build is due on my laptop before stakeholders dial in.'),
          line('avery', 'Give me the core path and I will polish it with you. I do this often.'),
          line('you', 'Stakeholders are waiting. The package has to land.')
        ],
        choices: [
          { id: 'd3s3a', label: 'Package the complete interactive demo', time: 4, energy: 3, work: 8, late: 0, trust: { hollis: 9 },
            outcome: 'Every transition clicks smoothly and Hollis approves the demo build.',
            reply: [line('narrator', 'Every transition clicks. Hollis approves the demo build.'),
              line('hollis', 'Approved. This is what I will show them.')] },
          { id: 'd3s3b', label: 'Ship the core user flow with Avery', time: 2, energy: 2, work: 5, late: 0, trust: { avery: 8, hollis: 5 },
            outcome: 'Avery polishes the primary path with you and the demo lands solidly.',
            reply: [line('avery', 'We polished the main path together. It lands solid.'),
              line('hollis', 'The core flow works. That is enough for the demo.')] },
          { id: 'd3s3c', label: 'Hand over static screenshots only', time: 0, energy: 0, work: 0, late: 0, trust: { hollis: -7 },
            outcome: 'Flat images replace the promised clickable prototype during review.',
            reply: [line('narrator', 'Flat images replace the clickable prototype when stakeholders dial in.'),
              line('hollis', 'Screenshots. That is not what was promised.')] }
        ] }
    ] }
  ]
};
