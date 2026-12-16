// Level 8: Calendar Gridlock. Manager + supervisor, four colleagues, five decisions a day including two meetings.

const line = (who, text) => ({ who, text });

// Same costs every morning; the dialogue changes per day.
const clockIn = (day, bossId, bossName, situation, scene, replies) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Morning clock-in',
  situation, scene,
  choices: [
    { id: `d${day}s1a`, label: 'Come in early', time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You check today\'s packed meeting rooms before the agency wakes up.', reply: replies[0] },
    { id: `d${day}s1b`, label: `Message ${bossName}: "5 minutes late"`, time: 0, energy: 1, work: 0, late: 5, trust: { [bossId]: 3 },
      outcome: `${bossName} sees it and holds the morning briefing.`, reply: replies[1] },
    { id: `d${day}s1c`, label: 'Reach 20 minutes late', time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'The design boards are already stacked outside the meeting room.', reply: replies[2] }
  ]
});

export default {
  id: 'level08',
  number: 8,
  title: 'Meeting Marathon',
  summary: 'Two meetings a day, and your real work squeezed into whatever time is left.',
  budgets: { time: 10, energy: 9 },
  workTarget: { intern: 9, freshGraduate: 14, experienced: 15 },
  rooms: ['lobby', 'openOffice', 'meetingRoom', 'managerOffice', 'breakRoom', 'boardRoom'],
  cast: [
    { id: 'cameron', name: 'Melissa', kind: 'boss', title: 'Account Manager', startTrust: 55, home: 'managerOffice',
      style: 'Keeps the client happy. Loves people who are polished and on time.' },
    { id: 'lane', name: 'Zul', kind: 'boss', title: 'Creative Lead', startTrust: 45, home: 'openOffice',
      style: 'Protects the design quality. Hates promises made without asking the creative team.' },
    { id: 'finley', name: 'Amira', kind: 'colleague', title: 'Copywriter', startTrust: 38, home: 'openOffice',
      style: 'Great with words. Only covers for people they trust.' },
    { id: 'reese', name: 'Chee Keong', kind: 'colleague', title: 'Designer', startTrust: 52, home: 'openOffice',
      style: 'Makes the final visuals. Hates last-minute size changes.' },
    { id: 'marlow', name: 'Suresh', kind: 'colleague', title: 'Media Buyer', startTrust: 58, home: 'openOffice',
      style: 'Shares ad price info fast if you ask early.' },
    { id: 'kit', name: 'Nadia', kind: 'colleague', title: 'PR Officer', startTrust: 48, home: 'openOffice',
      style: 'Watches the release time and catches leaks before the bosses hear.' }
  ],
  days: [
    { slots: [
      clockIn(1, 'lane', 'Zul', 'Couriers are unloading big boards in the lobby and the lift is jammed. How?', [
        line('narrator', 'Big boards everywhere in the lobby. Morning briefing at nine and the lift queue crawls.'),
        line('you', 'Queue not moving. Decide before going up.')
      ], [
        [line('narrator', 'You take the stairs and check the room bookings before anyone else is in.')],
        [line('you', 'Lift queue slow. I\'m five minutes behind.'), line('lane', 'Okay. Briefing can wait a bit.')],
        [line('narrator', 'You walk in at 9:20. The boards are already stacked outside the room.')]
      ]),
      { id: 'd1s2', type: 'meeting', room: 'meetingRoom', with: ['lane', 'finley', 'reese'],
        title: 'Morning tagline fight',
        situation: 'Two taglines, two minutes. Zul wants a winner now.',
        scene: [
          line('lane', 'Two taglines, two minutes. Choose now, not after lunch.'),
          line('finley', 'Words almost done. The designer hasn\'t seen them.'),
          line('you', 'So I walk in with notes, or with nothing.')
        ],
        choices: [
          { id: 'd1s2a', label: 'Come with your ideas ready', time: 2, energy: 2, work: 1, late: 0, trust: { lane: 6, finley: 5 },
            outcome: 'Zul backs your idea and Amira likes your edits.',
            reply: [line('finley', 'Here: the edits and my notes, all of it.'), line('lane', 'Good. We go with this. Lock it.')] },
          { id: 'd1s2b', label: 'Join 10 minutes late with pictures', time: 1, energy: 1, work: 1, late: 10, trust: { lane: 2 },
            outcome: 'Your visual ideas catch up fast, but Zul notes you\'re late.',
            reply: [line('you', 'Ten minutes in. Your mood pictures are on screen.'), line('lane', 'You\'re late, noted. Show me.')] },
          { id: 'd1s2c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { lane: -4 },
            outcome: 'The idea was chosen without you and Zul is not impressed.',
            reply: [line('lane', 'We picked already without you. Read up before tomorrow.')] }
        ] },
      { id: 'd1s3', type: 'task', room: 'openOffice', with: ['finley', 'reese'],
        title: 'Fix the client slides',
        situation: 'The words and pictures don\'t match, and the practice run is this afternoon.',
        scene: [
          line('finley', 'Headlines and pictures don\'t match. Fix before the practice run.'),
          line('reese', 'I can tidy the layouts in ten minutes. Rewrite copy, cannot.'),
          line('you', 'One story in one set of slides. How hard do we go?')
        ],
        choices: [
          { id: 'd1s3a', label: 'Redo it together with Amira and Chee Keong', time: 3, energy: 3, work: 6, late: 0, trust: { finley: 9, reese: 7 },
            outcome: 'Words and pictures finally match on every slide.',
            reply: [line('finley', 'Slide by slide, words and pictures together. There, locked.'), line('reese', 'Nice flow. This I can render without crying.')] },
          { id: 'd1s3b', label: 'Just trim it with Chee Keong', time: 2, energy: 2, work: 4, late: 0, trust: { reese: 6, finley: 4 },
            outcome: 'Chee Keong cuts it down to ten neat slides.',
            reply: [line('reese', 'Ten slides, neat, no rubbish. That\'s the trim.'), line('finley', 'Good enough for practice. Words stay as they are.')] },
          { id: 'd1s3c', label: 'Leave it mismatched', time: 0, energy: 0, work: 0, late: 0, trust: { lane: -3 },
            outcome: 'The mismatched headlines stay in the shared file.',
            reply: [line('narrator', 'You leave it. The wrong headlines stay in the shared file.')] }
        ] },
      { id: 'd1s4', type: 'meeting', room: 'boardRoom', with: ['cameron', 'lane', 'marlow'],
        title: 'Practice pitch',
        situation: 'Melissa runs a practice pitch to test the ad budget against the designs.',
        scene: [
          line('cameron', 'Practice run. Numbers and designs, in order, on time.'),
          line('marlow', 'I have the audience numbers ready if you ask early.'),
          line('you', 'Two meetings today, and this one must go well.')
        ],
        choices: [
          { id: 'd1s4a', label: 'Practise the whole pitch on time', time: 2, energy: 2, work: 1, late: 0, trust: { cameron: 6, marlow: 5 },
            outcome: 'Melissa likes the pacing and Suresh confirms every number.',
            reply: [line('marlow', 'Numbers all correct. Every ad slot covered.'), line('cameron', 'Good pace. Do it like this for the real one.')] },
          { id: 'd1s4b', label: 'Join 10 minutes late with the ad summary', time: 1, energy: 1, work: 1, late: 10, trust: { cameron: 2, marlow: 3 },
            outcome: 'Your summary fills the gap, but Melissa checks the time.',
            reply: [line('you', 'Ten minutes in. Your ad summary is on the table.'), line('cameron', 'It helps. The clock also noticed.')] },
          { id: 'd1s4c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { cameron: -5 },
            outcome: 'Practice ended without your part.',
            reply: [line('cameron', 'We finished without your part. Don\'t repeat that.')] }
        ] },
      { id: 'd1s5', type: 'task', room: 'openOffice', with: ['cameron', 'reese'],
        title: 'Send the previews',
        situation: 'The client\'s preview files must be ready and sent by tonight.',
        scene: [
          line('cameron', 'Client previews go tonight. Poster, social and video, all of it.'),
          line('reese', 'Do the main visual first. The rest takes hours.'),
          line('you', 'All tonight, or the best one now and the rest later.')
        ],
        choices: [
          { id: 'd1s5a', label: 'Send the whole set', time: 4, energy: 4, work: 7, late: 0, trust: { cameron: 7, reese: 4 },
            outcome: 'Poster, social and video all reach Melissa\'s inbox on time.',
            reply: [line('cameron', 'Full set, on time. This is what the client sees.'), line('reese', 'All rendered. Main one first, rest behind.')] },
          { id: 'd1s5b', label: 'Send only the main visual, with Chee Keong', time: 2, energy: 2, work: 4, late: 0, trust: { reese: 5, lane: 4, cameron: 2 },
            outcome: 'The main visual looks great and nobody burns out.',
            reply: [line('reese', 'Main visual done. The team lives to render tomorrow.'), line('cameron', 'The main one is strong. Rest can follow.')] },
          { id: 'd1s5c', label: 'Send blurry samples', time: 0, energy: 0, work: 0, late: 0, trust: { cameron: -6, lane: -3 },
            outcome: 'Samples with huge watermarks embarrass both bosses.',
            reply: [line('cameron', 'Watermarks all over? This is what the client sees?'), line('lane', 'I\'m not signing this off. Not tonight.')] }
        ] }
    ] },
    { slots: [
      clockIn(2, 'cameron', 'Melissa', 'The VIP client is at reception and the visitor queue is blocking the gate. How?', [
        line('narrator', 'The VIP client is at reception. Visitor passes are slowing the gate.'),
        line('you', 'Queue slow. Better say something before I\'m in.')
      ], [
        [line('narrator', 'You badge in early and check the room bookings first.')],
        [line('you', 'Stuck at the gate, five minutes. Sorry!'), line('cameron', 'Thanks for saying. Briefing can wait a bit.')],
        [line('narrator', 'You walk in at 9:20. The client is already seated upstairs.')]
      ]),
      { id: 'd2s2', type: 'meeting', room: 'meetingRoom', with: ['lane', 'reese', 'kit'],
        title: 'Last check before the client tour',
        situation: 'Zul checks the image sizes and release dates before the client walks around.',
        scene: [
          line('lane', 'Image sizes and release dates, before the client walks in.'),
          line('kit', 'I track the dates. Give me the confirmed list and I\'ll check.'),
          line('you', 'Check it on time, or find out live in front of the client.')
        ],
        choices: [
          { id: 'd2s2a', label: 'Check the list on time', time: 2, energy: 2, work: 1, late: 0, trust: { lane: 6, kit: 5 },
            outcome: 'Nadia confirms the dates and Zul clears the display screens.',
            reply: [line('kit', 'Dates confirmed. Screens can show.'), line('lane', 'Sizes are correct. Ready for the tour.')] },
          { id: 'd2s2b', label: 'Join 10 minutes late with a status', time: 1, energy: 1, work: 1, late: 10, trust: { lane: 2 },
            outcome: 'Your quick update keeps the morning video running.',
            reply: [line('you', 'Ten minutes in. Your status is on the board.'), line('lane', 'Video okay. Your lateness is on record also.')] },
          { id: 'd2s2c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { lane: -4 },
            outcome: 'Chee Keong covered for you while Zul frowned.',
            reply: [line('reese', 'I covered for you. Zul noticed lah.')] }
        ] },
      { id: 'd2s3', type: 'task', room: 'breakRoom', with: ['finley', 'marlow'],
        title: 'The client\'s tough questions',
        situation: 'The client asked hard money questions over coffee. Amira and Suresh are whispering in the pantry.',
        scene: [
          line('finley', 'Client asked "is this worth the money?". We need answers.'),
          line('marlow', 'I have the ad numbers. Ask early and you get them.'),
          line('you', 'The big meeting is next. Prepare, or go in blind.')
        ],
        choices: [
          { id: 'd2s3a', label: 'Prepare answers with Amira and Suresh', time: 3, energy: 3, work: 6, late: 0, trust: { finley: 9, marlow: 7 },
            outcome: 'Amira sharpens the pitch while Suresh backs every claim with numbers.',
            reply: [line('finley', 'Pitch sharpened. Numbers support it.'), line('marlow', 'Every claim has a number. Go use them.')] },
          { id: 'd2s3b', label: 'Get the key numbers from Suresh', time: 2, energy: 2, work: 4, late: 0, trust: { marlow: 6, finley: 4 },
            outcome: 'Suresh gives you a neat cheat sheet for the questions.',
            reply: [line('marlow', 'Cheat sheet. Use it this afternoon.'), line('finley', 'The pitch still works. Good enough.')] },
          { id: 'd2s3c', label: 'Skip preparing', time: 0, energy: 0, work: 0, late: 0, trust: {},
            outcome: 'You save energy and walk into the meeting blur.',
            reply: [line('narrator', 'You save energy and walk toward the meeting room not knowing anything.')] }
        ] },
      { id: 'd2s4', type: 'meeting', room: 'boardRoom', with: ['cameron', 'lane', 'finley', 'marlow'],
        title: 'VIP client meeting',
        situation: 'The client is sitting down while your latest design is still loading.',
        scene: [
          line('cameron', 'Client is seated. We start on time and handle every question.'),
          line('lane', 'The design must hold up. No surprises.'),
          line('you', 'Still exporting. The door opens soon.')
        ],
        choices: [
          { id: 'd2s4a', label: 'Host from the very start', time: 2, energy: 2, work: 1, late: 0, trust: { cameron: 7, lane: 4 },
            outcome: 'You greet the client on time and handle questions smoothly.',
            reply: [line('cameron', 'Smooth opening. The room follows.'), line('lane', 'Questions answered nicely. The design holds up.')] },
          { id: 'd2s4b', label: 'Join 10 minutes late with the new design', time: 1, energy: 1, work: 1, late: 10, trust: { cameron: 3 },
            rule: { ifTrust: 'finley', below: 50, then: { cameron: -6 },
              note: 'Amira doesn\'t cover for you, leaving Melissa stuck in front of the VIPs.' },
            outcome: 'You walk in ten minutes late with the updated design.',
            reply: [line('you', 'Ten minutes in. New design on screen.'), line('cameron', 'It helps. But we opened without you.')] },
          { id: 'd2s4c', label: 'Arrive 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { cameron: -6, lane: -3 },
            outcome: 'The client is already packing up when you open the door.',
            reply: [line('narrator', 'You open the door as the client packs their bag.'), line('cameron', 'Twenty-five minutes. The meeting started without us.')] }
        ] },
      { id: 'd2s5', type: 'task', room: 'managerOffice', with: ['cameron', 'reese'],
        title: 'Last-minute changes',
        situation: 'The client wants versions for different states before flying off tonight.',
        scene: [
          line('cameron', 'Client wants state versions before their flight. Send before they board.'),
          line('reese', 'I can make them, but only if we start now.'),
          line('you', 'All versions, the main one, or next week. Choose.')
        ],
        choices: [
          { id: 'd2s5a', label: 'Send every version', time: 4, energy: 4, work: 8, late: 0, trust: { cameron: 7, reese: 4 },
            outcome: 'The client gets every version before reaching KLIA.',
            reply: [line('reese', 'All state versions done and sent.'), line('cameron', 'Everything landed before boarding. Well done.')] },
          { id: 'd2s5b', label: 'Send the main one with Chee Keong', time: 2, energy: 2, work: 4, late: 0, trust: { reese: 6, lane: 4, cameron: 2 },
            outcome: 'The main one goes out clean, with dates set for the rest.',
            reply: [line('reese', 'Main version sent. The rest scheduled.'), line('cameron', 'Clean main version. Others will follow.')] },
          { id: 'd2s5c', label: 'Do it next week', time: 0, energy: 0, work: 0, late: 0, trust: { cameron: -6 },
            outcome: 'Melissa gets angry client emails the whole night.',
            reply: [line('cameron', 'Next week? I\'m the one reading angry emails tonight.')] }
        ] }
    ] },
    { slots: [
      clockIn(3, 'cameron', 'Melissa', 'Your secret teaser got leaked and it\'s viral. Everyone\'s rushing in. How do you start?', [
        line('narrator', 'A leaked teaser is trending while everyone hurries through the lobby.'),
        line('you', 'It\'s out. How I start today decides how we handle it.')
      ], [
        [line('narrator', 'You badge in early and check the room bookings first.')],
        [line('you', 'Five minutes behind at the gate. Sorry.'), line('cameron', 'Noted. Briefing can wait.')],
        [line('narrator', 'You walk in at 9:20. Boards already stacked outside the room.')]
      ]),
      { id: 'd3s2', type: 'meeting', room: 'meetingRoom', with: ['lane', 'finley', 'kit'],
        title: 'Leak emergency',
        situation: 'Nadia confirms the leak. Zul needs a new plan right now.',
        scene: [
          line('kit', 'The teaser leaked. It\'s trending now.'),
          line('lane', 'Change the message before the press this afternoon. Decide here.'),
          line('you', 'It\'s out already. We can still choose the story.')
        ],
        choices: [
          { id: 'd3s2a', label: 'Lead the meeting with Nadia, on time', time: 2, energy: 2, work: 1, late: 0, trust: { lane: 6, kit: 6 },
            outcome: 'You and Nadia come up with a clever reply that Zul loves.',
            reply: [line('kit', 'New angle ready. Friendly reporters standing by.'), line('lane', 'That works. Lock it.')] },
          { id: 'd3s2b', label: 'Join 10 minutes late with headlines', time: 1, energy: 1, work: 1, late: 10, trust: { lane: 2, kit: 3 },
            outcome: 'Your headline ideas fit straight into the plan.',
            reply: [line('you', 'Ten minutes in. Your headlines are on the table.'), line('kit', 'These headlines fit the plan nicely.')] },
          { id: 'd3s2c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { lane: -5 },
            outcome: 'The team changed plan without you and Zul is cold to you.',
            reply: [line('lane', 'We changed plan without you. Don\'t do that again.')] }
        ] },
      { id: 'd3s3', type: 'task', room: 'openOffice', with: ['kit', 'lane'],
        title: 'Redo the press kit',
        situation: 'The press material must match the new plan before the afternoon sign-off.',
        scene: [
          line('lane', 'Words and visuals must match before sign-off.'),
          line('kit', 'I watch the release time. Give me a clear angle and I\'ll brief reporters.'),
          line('you', 'Sign-off is soon. Redo it, patch it, or leave it.')
        ],
        choices: [
          { id: 'd3s3a', label: 'Redo it with Zul and Nadia', time: 3, energy: 3, work: 6, late: 0, trust: { lane: 8, kit: 8 },
            outcome: 'Zul approves the new look and Nadia lines up friendly reporters.',
            reply: [line('lane', 'New visuals approved. The angle holds.'), line('kit', 'Reporters are briefed. This goes out clean.')] },
          { id: 'd3s3b', label: 'Just patch the quotes with Nadia', time: 2, energy: 2, work: 4, late: 0, trust: { kit: 6, lane: 3 },
            outcome: 'Nadia updates the boss quotes for this afternoon.',
            reply: [line('kit', 'Quotes updated and ready.'), line('lane', 'Good enough for this afternoon.')] },
          { id: 'd3s3c', label: 'Leave the old press release', time: 0, energy: 0, work: 0, late: 0, trust: { kit: -4, lane: -3 },
            outcome: 'The old press release is still queued after the leak.',
            reply: [line('narrator', 'The old release is still queued while the leak runs wild.'), line('kit', 'Old news against a fresh leak? I cannot work with that.')] }
        ] },
      { id: 'd3s4', type: 'meeting', room: 'boardRoom', with: ['cameron', 'lane', 'kit'],
        title: 'Final approval',
        situation: 'Melissa and Zul meet for the last legal and brand check before launch.',
        scene: [
          line('cameron', 'Legal check, brand check, sign. The launch depends on this.'),
          line('lane', 'The brand must match the new plan. Check with me.'),
          line('you', 'All matches, if I walk in ready.')
        ],
        choices: [
          { id: 'd3s4a', label: 'Present it ready and on time', time: 2, energy: 2, work: 1, late: 0, trust: { cameron: 6, lane: 5 },
            outcome: 'Both bosses sign without changing anything. Miracle!',
            reply: [line('cameron', 'Signed with zero corrections. Beautiful.'), line('lane', 'Brand is fine. Launch is on.')] },
          { id: 'd3s4b', label: 'Join 10 minutes late with a checklist', time: 1, energy: 1, work: 1, late: 10, trust: { cameron: 2, lane: 2 },
            outcome: 'Your checklist settles the open questions even though you\'re late.',
            reply: [line('you', 'Ten minutes in. The checklist settles everything.'), line('cameron', 'The checklist helps. Watch the time next round.')] },
          { id: 'd3s4c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { cameron: -5, lane: -4 },
            outcome: 'Approval is stuck waiting for your files.',
            reply: [line('narrator', 'Both bosses are just waiting for your files.'), line('cameron', 'This is how launches get delayed. Not again.')] }
        ] },
      { id: 'd3s5', type: 'task', room: 'openOffice', with: ['cameron', 'lane', 'reese'],
        title: 'Launch time',
        situation: 'The release window opens at four. Whatever goes out is the campaign.',
        scene: [
          line('cameron', 'Four o\'clock we release. Whatever goes out is what people remember.'),
          line('lane', 'Nothing goes out without creative approval. Image sizes included.'),
          line('reese', 'Files are ready. The question is which to send.'),
          line('you', 'Four o\'clock. Decide.')
        ],
        choices: [
          { id: 'd3s5a', label: 'Send the whole new campaign', time: 4, energy: 4, work: 8, late: 0, trust: { cameron: 8, reese: 4 },
            rule: { ifTrust: 'lane', below: 50, then: { lane: -6, cameron: -3 },
              note: 'Zul complains about unapproved image crops and Melissa\'s smile fades.' },
            outcome: 'The whole campaign goes out right on time.',
            reply: [line('narrator', 'The whole campaign goes out right on time.'), line('cameron', 'Out on the dot. Campaign is live.')] },
          { id: 'd3s5b', label: 'Send only the approved teasers', time: 2, energy: 2, work: 5, late: 0, trust: { lane: 6, reese: 5, cameron: 3 },
            outcome: 'The approved teasers go out clean and reporters turn positive.',
            reply: [line('lane', 'Approved teasers only. Clean, signed, done.'), line('reese', 'Matches what we approved. The news will turn.')] },
          { id: 'd3s5c', label: 'Miss the release time', time: 0, energy: 0, work: 0, late: 0, trust: { cameron: -7, lane: -5 },
            outcome: 'Reporters run the leaked story while your desk is silent.',
            reply: [line('narrator', 'Time\'s up. Reporters only have the leak to write about.'), line('cameron', 'We missed it. The leak told our story.')] }
        ] }
    ] }
  ]
};
