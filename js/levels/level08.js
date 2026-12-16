// Level 8: Calendar Gridlock. Manager + supervisor, four colleagues, five decisions a day including two meetings.

const line = (who, text) => ({ who, text });

// Same costs every morning; the dialogue changes per day.
const clockIn = (day, bossId, bossName, situation, scene, replies) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Lobby clock-in',
  situation, scene,
  choices: [
    { id: `d${day}s1a`, label: 'Arrive early', time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You review today\'s packed room bookings before the agency floor wakes up.', reply: replies[0] },
    { id: `d${day}s1b`, label: `Notify ${bossName} of a 5-minute delay`, time: 0, energy: 1, work: 0, late: 5, trust: { [bossId]: 3 },
      outcome: `${bossName} sees your message and holds the morning rundown briefly.`, reply: replies[1] },
    { id: `d${day}s1c`, label: 'Clock in 20 minutes late', time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'Storyboards are already stacked outside the meeting room when you walk in.', reply: replies[2] }
  ]
});

export default {
  id: 'level08',
  number: 8,
  title: 'Calendar Gridlock',
  summary: 'Two meetings a day squeeze creative production into whatever hours survive the boardroom.',
  budgets: { time: 10, energy: 9 },
  workTarget: { intern: 9, freshGraduate: 14, experienced: 15 },
  rooms: ['lobby', 'openOffice', 'meetingRoom', 'managerOffice', 'breakRoom', 'boardRoom'],
  cast: [
    { id: 'cameron', name: 'Cameron', kind: 'boss', title: 'Account Manager', startTrust: 55, home: 'managerOffice',
      style: 'Protects sponsor confidence in the boardroom and prizes punctual polish.' },
    { id: 'lane', name: 'Lane', kind: 'boss', title: 'Creative Supervisor', startTrust: 45, home: 'openOffice',
      style: 'Defends studio craft and resents account promises made without creative sign-off.' },
    { id: 'finley', name: 'Finley', kind: 'colleague', title: 'Copy Strategist', startTrust: 38, home: 'openOffice',
      style: 'Sharp wordsmith who covers smoothly in client rooms only for trusted teammates.' },
    { id: 'reese', name: 'Reese', kind: 'colleague', title: 'Art Producer', startTrust: 52, home: 'openOffice',
      style: 'Renders final visual cuts and hates last-hour ratio changes.' },
    { id: 'marlow', name: 'Marlow', kind: 'colleague', title: 'Media Buyer', startTrust: 58, home: 'openOffice',
      style: 'Shares ad-slot benchmarks fast when consulted early.' },
    { id: 'kit', name: 'Kit', kind: 'colleague', title: 'Press Liaison', startTrust: 48, home: 'openOffice',
      style: 'Tracks embargo timing and flags leaks before managers hear of them.' }
  ],
  days: [
    { slots: [
      clockIn(1, 'lane', 'Lane', 'Couriers unload foam display boards in the lobby while lifts back up. How do you arrive?', [
        line('narrator', 'Couriers unload foam boards in the lobby. The stand-up starts at nine and the lift queue crawls.'),
        line('you', 'The queue is not moving. I need a call before I walk upstairs.')
      ], [
        [line('narrator', 'You take the stairs and review the packed room bookings before the agency floor wakes up.')],
        [line('you', 'The lift queue is slow. I am five minutes behind.'), line('lane', 'Noted. The rundown will hold briefly.')],
        [line('narrator', 'You walk in at 9:20. The storyboards are already stacked outside the meeting room.')]
      ]),
      { id: 'd1s2', type: 'meeting', room: 'meetingRoom', with: ['lane', 'finley', 'reese'],
        title: 'Morning creative stand-up',
        situation: 'Lane opens morning critique on two competing campaign taglines in two minutes.',
        scene: [
          line('lane', 'Two taglines, two minutes. We pick a direction now, not after lunch.'),
          line('finley', 'The copy side is nearly locked. The art has not seen it.'),
          line('you', 'So I walk in with notes, or I walk in empty-handed.')
        ],
        choices: [
          { id: 'd1s2a', label: 'Attend prepared with concept notes', time: 2, energy: 2, work: 1, late: 0, trust: { lane: 6, finley: 5 },
            outcome: 'Lane backs your concept direction and Finley appreciates your line edits.',
            reply: [line('finley', 'Here. The line edits and the concept notes, all of them.'), line('lane', 'Good. This is the direction. Lock it.')] },
          { id: 'd1s2b', label: 'Join 10 minutes late with moodboard notes', time: 1, energy: 1, work: 1, late: 10, trust: { lane: 2 },
            outcome: 'Your visual notes catch up quickly, though Lane marks the late entry.',
            reply: [line('you', 'Ten minutes in. Moodboard notes are on screen now.'), line('lane', 'Late entry noted. Show me the visuals.')] },
          { id: 'd1s2c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { lane: -4 },
            outcome: 'Creative direction locked without you and Lane looks unimpressed.',
            reply: [line('lane', 'Direction locked without you. Read up before tomorrow.')] }
        ] },
      { id: 'd1s3', type: 'task', room: 'openOffice', with: ['finley', 'reese'],
        title: 'Campaign deck build',
        situation: 'Taglines and key visuals still disagree between slides ahead of afternoon rehearsal.',
        scene: [
          line('finley', 'The headlines disagree with the visuals. This has to stop before rehearsal.'),
          line('reese', 'I can trim the layouts in ten minutes. I cannot rewrite the copy.'),
          line('you', 'One deck, one story. The question is how hard I push.')
        ],
        choices: [
          { id: 'd1s3a', label: 'Co-build unified deck with Finley and Reese', time: 3, energy: 3, work: 6, late: 0, trust: { finley: 9, reese: 7 },
            outcome: 'Copy and art lock together seamlessly across every slide.',
            reply: [line('finley', 'Copy and art together, slide by slide. There. Locked.'), line('reese', 'Clean sequence. I can render this without flinching.')] },
          { id: 'd1s3b', label: 'Trim existing slides with Reese', time: 2, energy: 2, work: 4, late: 0, trust: { reese: 6, finley: 4 },
            outcome: 'Reese tightens the layouts into a clean ten-slide sequence.',
            reply: [line('reese', 'Ten slides, tight layouts, no filler. That is the trim.'), line('finley', 'Good enough for rehearsal. The copy stays as it is.')] },
          { id: 'd1s3c', label: 'Leave draft copy unaligned', time: 0, energy: 0, work: 0, late: 0, trust: { lane: -3 },
            outcome: 'Mismatched headlines stay in the shared deck.',
            reply: [line('narrator', 'You leave the draft copy unaligned. The mismatched headlines ride along in the shared deck.')] }
        ] },
      { id: 'd1s4', type: 'meeting', room: 'boardRoom', with: ['cameron', 'lane', 'marlow'],
        title: 'Boardroom pitch rehearsal',
        situation: 'Cameron runs a formal dry-run in the boardroom to test media spend numbers against creative.',
        scene: [
          line('cameron', 'This is the dry run. Spend numbers against creative, in order, on time.'),
          line('marlow', 'I have the reach figures ready if you ask early.'),
          line('you', 'Two meetings today, and this one has to hold.')
        ],
        choices: [
          { id: 'd1s4a', label: 'Rehearse full pitch on time', time: 2, energy: 2, work: 1, late: 0, trust: { cameron: 6, marlow: 5 },
            outcome: 'Cameron approves the pacing and Marlow validates every reach figure.',
            reply: [line('marlow', 'Reach figures check out. Every slot is covered.'), line('cameron', 'Good pacing. That is how the real room hears it.')] },
          { id: 'd1s4b', label: 'Join 10 minutes late with media sheet', time: 1, energy: 1, work: 1, late: 10, trust: { cameron: 2, marlow: 3 },
            outcome: 'Your media summary plugs the gap, though Cameron checks the clock.',
            reply: [line('you', 'Ten minutes in. The media sheet is on the table now.'), line('cameron', 'The summary helps. The clock noted it.')] },
          { id: 'd1s4c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { cameron: -5 },
            outcome: 'Rehearsal wrapped early without your section.',
            reply: [line('cameron', 'The rehearsal wrapped without your section. We do not repeat that.')] }
        ] },
      { id: 'd1s5', type: 'task', room: 'openOffice', with: ['cameron', 'reese'],
        title: 'Multi-channel pitch export',
        situation: 'Sponsor preview files must be rendered and packaged before evening.',
        scene: [
          line('cameron', 'The sponsor previews go out tonight. Print, social and video, all of it.'),
          line('reese', 'Hero storyboard first. The rest is render hours.'),
          line('you', 'Everything tonight, or the best piece and the rest later.')
        ],
        choices: [
          { id: 'd1s5a', label: 'Export full multi-channel pitch kit', time: 4, energy: 4, work: 7, late: 0, trust: { cameron: 7, reese: 4 },
            outcome: 'Print, social and video previews land in Cameron\'s outbox on time.',
            reply: [line('cameron', 'Full kit, on time. This is what the sponsor sees.'), line('reese', 'Renders are done. Hero first, the rest behind it.')] },
          { id: 'd1s5b', label: 'Export hero storyboard only with Reese', time: 2, energy: 2, work: 4, late: 0, trust: { reese: 5, lane: 4, cameron: 2 },
            outcome: 'The flagship storyboard shines without burning out the studio.',
            reply: [line('reese', 'Hero storyboard done. The studio lives to render tomorrow.'), line('cameron', 'The flagship piece is strong. The rest can follow.')] },
          { id: 'd1s5c', label: 'Send low-res placeholder slides', time: 0, energy: 0, work: 0, late: 0, trust: { cameron: -6, lane: -3 },
            outcome: 'Watermarked placeholders embarrass both bosses.',
            reply: [line('cameron', 'Watermarked placeholders. This is what the sponsor sees?'), line('lane', 'I am not signing off on this. Not tonight.')] }
        ] }
    ] },
    { slots: [
      clockIn(2, 'cameron', 'Cameron', 'VIP sponsor passes wait at reception as visitor badges slow the lobby gate. How do you clock in?', [
        line('narrator', 'The VIP sponsor waits at reception. Visitor badges slow the lobby gate.'),
        line('you', 'The queue is slow. I need to say something before I am through the door.')
      ], [
        [line('narrator', 'You badge in early and review the packed room bookings before the agency floor wakes up.')],
        [line('you', 'I am five minutes behind the gate. Sorry for the delay.'), line('cameron', 'Thanks for the word. The rundown holds briefly.')],
        [line('narrator', 'You walk in at 9:20. The sponsor has already been seated upstairs.')]
      ]),
      { id: 'd2s2', type: 'meeting', room: 'meetingRoom', with: ['lane', 'reese', 'kit'],
        title: 'Morning asset check',
        situation: 'Lane checks final crop ratios and press embargoes before sponsors tour the floor.',
        scene: [
          line('lane', 'Crop ratios and embargo dates, before the sponsors tour the floor.'),
          line('kit', 'I track embargoes. Give me the confirmed list and I will check the dates.'),
          line('you', 'Everything checks out on time, or we find out live.')
        ],
        choices: [
          { id: 'd2s2a', label: 'Verify crop and embargo list on time', time: 2, energy: 2, work: 1, late: 0, trust: { lane: 6, kit: 5 },
            outcome: 'Kit confirms embargo dates and Lane clears the display reels.',
            reply: [line('kit', 'Embargo dates confirmed. The display reels are clear.'), line('lane', 'Ratios are clean. This is ready for the floor.')] },
          { id: 'd2s2b', label: 'Join 10 minutes late with render status', time: 1, energy: 1, work: 1, late: 10, trust: { lane: 2 },
            outcome: 'Your quick render check keeps the morning reel intact.',
            reply: [line('you', 'Ten minutes in. Render status is on the board now.'), line('lane', 'The reel is intact. Late entry stands on the record.')] },
          { id: 'd2s2c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { lane: -4 },
            outcome: 'Reese covered your missing status while Lane frowned.',
            reply: [line('reese', 'I covered your status. Lane did not miss it.')] }
        ] },
      { id: 'd2s3', type: 'task', room: 'breakRoom', with: ['finley', 'marlow'],
        title: 'Sponsor talking points',
        situation: 'Sponsors asked tough ROI questions at coffee. Finley and Marlow are comparing notes in the break room.',
        scene: [
          line('finley', 'The sponsors asked hard ROI questions at coffee. We need answers.'),
          line('marlow', 'I have the placement figures. Ask early and you get them.'),
          line('you', 'The boardroom session is next. Prep, or walk in blind.')
        ],
        choices: [
          { id: 'd2s3a', label: 'Polish ROI script with Finley and Marlow', time: 3, energy: 3, work: 6, late: 0, trust: { finley: 9, marlow: 7 },
            outcome: 'Finley sharpens the hook while Marlow backs every claim with data.',
            reply: [line('finley', 'Hook sharpened. The numbers back it up.'), line('marlow', 'Every claim has a figure behind it. Go and use them.')] },
          { id: 'd2s3b', label: 'Check placement figures with Marlow', time: 2, energy: 2, work: 4, late: 0, trust: { marlow: 6, finley: 4 },
            outcome: 'Marlow hands you a crisp benchmark card for afternoon questions.',
            reply: [line('marlow', 'Benchmark card. Use it for the afternoon questions.'), line('finley', 'The hook still works. Good enough.')] },
          { id: 'd2s3c', label: 'Skip prep before the boardroom session', time: 0, energy: 0, work: 0, late: 0, trust: {},
            outcome: 'You save energy but walk toward the boardroom unbriefed.',
            reply: [line('narrator', 'You save the energy and walk toward the boardroom unbriefed.')] }
        ] },
      { id: 'd2s4', type: 'meeting', room: 'boardRoom', with: ['cameron', 'lane', 'finley', 'marlow'],
        title: 'VIP sponsor boardroom review',
        situation: 'Visiting sponsors take their seats in the boardroom while your latest mock finishes exporting.',
        scene: [
          line('cameron', 'The sponsors are seated. We open on time and steer every question.'),
          line('lane', 'Creative must hold up in front of them. No surprises.'),
          line('you', 'The mock is still exporting. The door opens soon.')
        ],
        choices: [
          { id: 'd2s4a', label: 'Host sponsor review from the opening bell', time: 2, energy: 2, work: 1, late: 0, trust: { cameron: 7, lane: 4 },
            outcome: 'You greet sponsors on time and steer questions smoothly.',
            reply: [line('cameron', 'A clean opening. The room follows.'), line('lane', 'Questions land well. The creative holds.')] },
          { id: 'd2s4b', label: 'Join 10 minutes late with fresh mock export', time: 1, energy: 1, work: 1, late: 10, trust: { cameron: 3 },
            rule: { ifTrust: 'finley', below: 50, then: { cameron: -6 },
              note: 'Finley does not stall for you during the opening ten minutes, leaving Cameron stranded before VIP guests.' },
            outcome: 'You step in ten minutes after kickoff carrying the updated mock.',
            reply: [line('you', 'Ten minutes in. The fresh mock is on screen now.'), line('cameron', 'The mock helps. The opening ran without us.')] },
          { id: 'd2s4c', label: 'Arrive 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { cameron: -6, lane: -3 },
            outcome: 'Sponsors are already packing up folders when you open the door.',
            reply: [line('narrator', 'You open the door as the sponsors pack up their folders.'), line('cameron', 'Twenty-five minutes. The review started without us.')] }
        ] },
      { id: 'd2s5', type: 'task', room: 'managerOffice', with: ['cameron', 'reese'],
        title: 'Sponsor revision pack',
        situation: 'Sponsors requested custom regional cuts before boarding evening flights.',
        scene: [
          line('cameron', 'The sponsors want regional cuts before their evening flights. Everything lands before they board.'),
          line('reese', 'I can render regional variants, but only if we start now.'),
          line('you', 'The full pack, the master cut, or next week. Pick one.')
        ],
        choices: [
          { id: 'd2s5a', label: 'Deliver complete regional revision pack', time: 4, energy: 4, work: 8, late: 0, trust: { cameron: 7, reese: 4 },
            outcome: 'Sponsors receive every regional variant before reaching the airport.',
            reply: [line('reese', 'Regional variants rendered. Every one goes out.'), line('cameron', 'The full pack lands before boarding. Well done.')] },
          { id: 'd2s5b', label: 'Send core master cut with Reese', time: 2, energy: 2, work: 4, late: 0, trust: { reese: 6, lane: 4, cameron: 2 },
            outcome: 'The master cut ships spotless with regional specs scheduled cleanly.',
            reply: [line('reese', 'Master cut ships clean. Regional specs are scheduled.'), line('cameron', 'Spotless master. The specs will follow.')] },
          { id: 'd2s5c', label: 'Defer sponsor edits to next week', time: 0, energy: 0, work: 0, late: 0, trust: { cameron: -6 },
            outcome: 'Cameron fields frustrated sponsor emails all evening.',
            reply: [line('cameron', 'Edits deferred. I will be fielding sponsor emails all evening.')] }
        ] }
    ] },
    { slots: [
      clockIn(3, 'cameron', 'Cameron', 'A leaked teaser image is trending online while staff hurry through the lobby. How do you start?', [
        line('narrator', 'A leaked teaser image is trending online while staff hurry through the lobby.'),
        line('you', 'The leak is out. How I start today decides how we respond.')
      ], [
        [line('narrator', 'You badge in early and review the packed room bookings before the agency floor wakes up.')],
        [line('you', 'Five minutes behind the gate. Sorry for the delay.'), line('cameron', 'Noted. The morning rundown holds briefly.')],
        [line('narrator', 'You walk in at 9:20. The storyboards are already stacked outside the meeting room.')]
      ]),
      { id: 'd3s2', type: 'meeting', room: 'meetingRoom', with: ['lane', 'finley', 'kit'],
        title: 'Emergency creative huddle',
        situation: 'Kit confirms an early press leak; Lane needs a message pivot agreed immediately.',
        scene: [
          line('kit', 'The teaser leaked early. It is trending right now.'),
          line('lane', 'We pivot the message before the afternoon press. Decide it in this room.'),
          line('you', 'The leak is out. The angle is ours to choose.')
        ],
        choices: [
          { id: 'd3s2a', label: 'Co-lead pivot huddle on time', time: 2, energy: 2, work: 1, late: 0, trust: { lane: 6, kit: 6 },
            outcome: 'You and Kit frame a smart counter-angle that Lane endorses at once.',
            reply: [line('kit', 'Counter-angle framed. Friendly editors are ready.'), line('lane', 'That works. Lock it and we build on it.')] },
          { id: 'd3s2b', label: 'Join 10 minutes late with headline options', time: 1, energy: 1, work: 1, late: 10, trust: { lane: 2, kit: 3 },
            outcome: 'Your headline options slot straight into the response plan.',
            reply: [line('you', 'Ten minutes in. Headline options are on the table.'), line('kit', 'Those headlines slot straight into the response.')] },
          { id: 'd3s2c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { lane: -5 },
            outcome: 'The creative team pivoted without you and Lane looks cold.',
            reply: [line('lane', 'The team pivoted without you. Do not do that again.')] }
        ] },
      { id: 'd3s3', type: 'task', room: 'openOffice', with: ['kit', 'lane'],
        title: 'Press embargo pivot',
        situation: 'Press kits and creative frames must be realigned before afternoon sign-off.',
        scene: [
          line('lane', 'Press kits and creative frames must match before sign-off.'),
          line('kit', 'I track embargo timing. Give me a clean angle and I will prep editors.'),
          line('you', 'The afternoon sign-off is close. Rework, patch, or hold.')
        ],
        choices: [
          { id: 'd3s3a', label: 'Rework press angle with Lane and Kit', time: 3, energy: 3, work: 6, late: 0, trust: { lane: 8, kit: 8 },
            outcome: 'Lane signs off on the new visuals and Kit preps friendly editors.',
            reply: [line('lane', 'New visuals signed off. The press angle holds.'), line('kit', 'Editors prepped. This goes out clean.')] },
          { id: 'd3s3b', label: 'Patch quote sheet with Kit', time: 2, energy: 2, work: 4, late: 0, trust: { kit: 6, lane: 3 },
            outcome: 'Kit updates executive quotes cleanly for afternoon release.',
            reply: [line('kit', 'Quote sheet patched. The executive quotes are ready.'), line('lane', 'Good enough for the afternoon release.')] },
          { id: 'd3s3c', label: 'Hold the outdated press release as is', time: 0, energy: 0, work: 0, late: 0, trust: { kit: -4, lane: -3 },
            outcome: 'Stale copy stays queued despite the morning leak.',
            reply: [line('narrator', 'The outdated press release stays queued while the leak runs ahead.'), line('kit', 'Stale copy against a live leak. I cannot work with that.')] }
        ] },
      { id: 'd3s4', type: 'meeting', room: 'boardRoom', with: ['cameron', 'lane', 'kit'],
        title: 'Final launch sign-off',
        situation: 'Cameron and Lane meet in the boardroom for final legal and brand clearance before launch.',
        scene: [
          line('cameron', 'Legal and brand clearance, then sign-off. The launch depends on this room.'),
          line('lane', 'Brand must match the pivot we agreed. Check it with me.'),
          line('you', 'Everything is aligned, if I walk in ready.')
        ],
        choices: [
          { id: 'd3s4a', label: 'Present aligned launch sign-off on time', time: 2, energy: 2, work: 1, late: 0, trust: { cameron: 6, lane: 5 },
            outcome: 'Both bosses sign the release sheet without a single redline.',
            reply: [line('cameron', 'Signed without a single redline. Clean sheet.'), line('lane', 'Brand holds. The launch is clear.')] },
          { id: 'd3s4b', label: 'Join 10 minutes late with clearance checklist', time: 1, energy: 1, work: 1, late: 10, trust: { cameron: 2, lane: 2 },
            outcome: 'Your checklist closes open questions despite the late arrival.',
            reply: [line('you', 'Ten minutes in. The clearance checklist closes every open item.'), line('cameron', 'The checklist helps. Mind the clock next time.')] },
          { id: 'd3s4c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { cameron: -5, lane: -4 },
            outcome: 'Sign-off stalled waiting for your files.',
            reply: [line('narrator', 'The sign-off stalls while both bosses wait on your files.'), line('cameron', 'This is how launches slip. Do not let it happen again.')] }
        ] },
      { id: 'd3s5', type: 'task', room: 'openOffice', with: ['cameron', 'lane', 'reese'],
        title: 'Embargo launch release',
        situation: 'The live press window opens at four and whatever ships defines the campaign.',
        scene: [
          line('cameron', 'The press window opens at four. Whatever ships defines the campaign.'),
          line('lane', 'Nothing goes out without creative sign-off. Crops included.'),
          line('reese', 'The renders are ready. The question is what we send.'),
          line('you', 'Four o\'clock. The bundle decides.')
        ],
        choices: [
          { id: 'd3s5a', label: 'Ship full pivoted launch bundle', time: 4, energy: 4, work: 8, late: 0, trust: { cameron: 8, reese: 4 },
            rule: { ifTrust: 'lane', below: 50, then: { lane: -6, cameron: -3 },
              note: 'Lane disputes unapproved visual crops in your rush bundle, cooling Cameron\'s enthusiasm.' },
            outcome: 'The complete launch bundle hits press feeds right on the embargo bell.',
            reply: [line('narrator', 'The complete launch bundle hits press feeds right on the embargo bell.'), line('cameron', 'Shipped on the bell. The campaign is out.')] },
          { id: 'd3s5b', label: 'Ship verified teaser subset with Lane and Reese', time: 2, energy: 2, work: 5, late: 0, trust: { lane: 6, reese: 5, cameron: 3 },
            outcome: 'Approved teaser assets land cleanly and press pickup turns positive.',
            reply: [line('lane', 'Approved teasers only. Clean, signed, done.'), line('reese', 'Renders match the sign-off. Press pickup will turn.')] },
          { id: 'd3s5c', label: 'Miss the afternoon embargo window', time: 0, energy: 0, work: 0, late: 0, trust: { cameron: -7, lane: -5 },
            outcome: 'Reporters run stories off the leak alone while your desk sits silent.',
            reply: [line('narrator', 'The embargo window closes. Reporters run stories off the leak alone.'), line('cameron', 'We missed the window. The leak wrote the story.')] }
        ] }
    ] }
  ]
};
