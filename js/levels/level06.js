// Level 6: Two Hats. Manager + supervisor, three colleagues, four decisions a day including one meeting.

const line = (who, text) => ({ who, text });

const clockIn = (day, bossId, bossName, situation, scene, replies) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Morning clock-in',
  situation, scene,
  choices: [
    { id: `d${day}s1a`, label: 'Come in early', time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You step into the warehouse before the loading doors open.', reply: replies[0] },
    { id: `d${day}s1b`, label: `Message ${bossName}: "5 minutes late"`, time: 0, energy: 1, work: 0, late: 5, trust: { [bossId]: 3 },
      outcome: `${bossName} notes it and keeps your work going.`, reply: replies[1] },
    { id: `d${day}s1c`, label: 'Reach 20 minutes late', time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'Forklifts are already queuing when you scan in.', reply: replies[2] }
  ]
});

export default {
  id: 'level06',
  number: 6,
  title: 'Two Bosses',
  summary: 'One boss wants it fast, one wants it safe. You are stuck in the middle every shift.',
  budgets: { time: 8, energy: 7 },
  workTarget: { intern: 9, freshGraduate: 11, experienced: 12 },
  rooms: ['lobby', 'openOffice', 'meetingRoom', 'managerOffice', 'breakRoom'],
  cast: [
    { id: 'jordan', name: 'Azman', kind: 'boss', title: 'Operations Manager', startTrust: 55, home: 'managerOffice',
      style: 'Judged on how many lorries go out. Loves speed.' },
    { id: 'sidney', name: 'Mr Lim', kind: 'boss', title: 'Warehouse Supervisor', startTrust: 42, home: 'openOffice',
      style: 'Follows the safety checklist strictly. Hates rushing.' },
    { id: 'taylor', name: 'Izzat', kind: 'colleague', title: 'Delivery Planner', startTrust: 55, home: 'openOffice',
      style: 'Very organised. Good at fixing clashing lorry timings.' },
    { id: 'remy', name: 'Shu Fen', kind: 'colleague', title: 'Cold Room Tech', startTrust: 45, home: 'openOffice',
      style: 'Watches the cold truck temperature. Only speaks up if you ask.' },
    { id: 'shay', name: 'Ravi', kind: 'colleague', title: 'Loading Bay Leader', startTrust: 60, home: 'openOffice',
      style: 'Keeps the loading crew moving and trades favours at break.' }
  ],
  days: [
    { slots: [
      clockIn(1, 'sidney', 'Mr Lim', 'Three late lorries are waiting outside and the lobby queue is stuck. How?', [
        line('narrator', 'Day one at the warehouse. Three lorries waiting outside, lobby queue crawling.'),
        line('sidney', 'Three loads are stuck at Bay 2. I want a full safety check before anything moves.'),
        line('you', 'The safety check and the 6pm deadline cannot both wait for me.')
      ], [
        [line('narrator', 'You reach Bay 2 early, with time to do the full check.')],
        [line('you', 'The gate queue is slow. I\'ll be five minutes late.'),
          line('sidney', 'Okay. I\'ll keep your bay open.')],
        [line('narrator', 'You queue quietly. Forklifts are already working when you scan in.')]
      ]),
      { id: 'd1s2', type: 'task', room: 'openOffice', with: ['sidney', 'taylor'],
        title: 'Jam at Bay 2',
        situation: 'Three loads clash at Bay 2. Mr Lim wants safety checks. Azman wants speed.',
        scene: [
          line('sidney', 'Three loads at Bay 2. Check the area first, then only we talk speed.'),
          line('taylor', 'I can rearrange the timing if Mr Lim signs the safety sheet first.'),
          line('you', 'Agree now, or argue twice later.')
        ],
        choices: [
          { id: 'd1s2a', label: 'Do the full safety check with Mr Lim', time: 2, energy: 1, work: 3, late: 0, trust: { sidney: 10 },
            outcome: 'Mr Lim signs off and notes that you respect the rules.',
            reply: [line('sidney', 'Checked and signed. That\'s the correct order.')] },
          { id: 'd1s2b', label: 'Rearrange fast with Izzat', time: 2, energy: 2, work: 4, late: 0, trust: { jordan: 5, taylor: 7, sidney: -2 },
            outcome: 'Izzat fits all three lorries in, but Mr Lim frowns at how tight it is.',
            reply: [line('taylor', 'Timing fixed. Lorries moving faster now.'),
              line('sidney', 'Too tight lah. I\'m writing this down.')] },
          { id: 'd1s2c', label: 'Just watch the screen', time: 0, energy: 0, work: 0, late: 0, trust: { sidney: -3, jordan: -3 },
            outcome: 'Drivers are honking and Bay 2 is still jammed.',
            reply: [line('taylor', 'The screen hasn\'t changed. The jam also.')] }
        ] },
      { id: 'd1s3', type: 'meeting', room: 'meetingRoom', with: ['jordan', 'sidney', 'taylor', 'shay'],
        title: 'Noon catch-up',
        situation: 'Azman and Mr Lim meet to fix the afternoon target and break times.',
        scene: [
          line('jordan', 'I need the afternoon target fixed. Lorries moving before evening.'),
          line('sidney', 'And I need the breaks and safety checks to stay.'),
          line('you', 'One schedule must make both of them happy.')
        ],
        choices: [
          { id: 'd1s3a', label: 'Bring a balanced plan on time', time: 2, energy: 2, work: 1, late: 0, trust: { jordan: 5, sidney: 5 },
            outcome: 'Both bosses accept your plan without arguing. A miracle.',
            reply: [line('jordan', 'Step by step and on time. That\'s what we need.'),
              line('sidney', 'The checks are inside. Okay, I can work with this.')] },
          { id: 'd1s3b', label: 'Join 10 minutes late with the numbers', time: 1, energy: 1, work: 1, late: 10, trust: { jordan: 3, sidney: 2 },
            outcome: 'Your numbers settle the count, but Mr Lim taps his watch.',
            reply: [line('jordan', 'The numbers help. Update us earlier next time.'),
              line('sidney', 'Numbers okay. Your lateness is noted.')] },
          { id: 'd1s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { jordan: -4, sidney: -4 },
            outcome: 'Everything was decided without you and both bosses look annoyed.',
            reply: [line('jordan', 'We decided without you. We\'ll manage lah.'),
              line('sidney', 'Twenty-five minutes. Don\'t make it a habit.')] }
        ] },
      { id: 'd1s4', type: 'task', room: 'openOffice', with: ['jordan', 'shay'],
        title: 'The 6pm rush',
        situation: 'Deadline is near and three heavy lorries are still waiting.',
        scene: [
          line('jordan', 'Three lorries still here. I need them out before six.'),
          line('shay', 'I can push the crew, but safety checks cannot rush.'),
          line('you', 'Fast or safe, pick how much.')
        ],
        choices: [
          { id: 'd1s4a', label: 'Send all three, full speed', time: 4, energy: 4, work: 7, late: 0, trust: { jordan: 9, sidney: -3 },
            outcome: 'All three leave in time. Azman cheers. Mr Lim writes "rushed check".',
            reply: [line('shay', 'All three gone. The crew is half dead.'),
              line('jordan', 'Three before evening. That\'s the number I needed.')] },
          { id: 'd1s4b', label: 'Send the two urgent ones, with Ravi', time: 2, energy: 2, work: 4, late: 0, trust: { sidney: 6, shay: 7, jordan: 2 },
            outcome: 'Ravi keeps the crew calm and two urgent lorries leave with clean paperwork.',
            reply: [line('shay', 'Urgent ones out, checks all done.'),
              line('jordan', 'Two lorries moving. Can lah.')] },
          { id: 'd1s4c', label: 'Keep the rest overnight', time: 0, energy: 0, work: 0, late: 0, trust: { jordan: -6, sidney: -2 },
            outcome: 'Lorries are stuck in the yard and Azman marks a missed target.',
            reply: [line('jordan', 'Overnight? That\'s a missed target.')] }
        ] }
    ] },
    { slots: [
      clockIn(2, 'jordan', 'Azman', 'The cold truck alarm is beeping outside while everyone queues to clock in. How?', [
        line('narrator', 'Day two. A cold truck alarm is beeping from the yard.'),
        line('jordan', 'Frozen goods cannot wait. Check the door rubber before we rush.'),
        line('you', 'Shu Fen has the temperature record, and Mr Lim still wants the check.')
      ], [
        [line('narrator', 'You reach early, with time to look at the temperature record.')],
        [line('you', 'The queue is packed. I\'m five minutes behind.'),
          line('jordan', 'Thanks for telling. The loading plan can wait five minutes.')],
        [line('narrator', 'You queue without messaging. The alarm is still beeping when you scan in.')]
      ]),
      { id: 'd2s2', type: 'task', room: 'breakRoom', with: ['remy', 'sidney'],
        title: 'The warm crate',
        situation: 'One crate of frozen food is two degrees too warm. Shu Fen has the records in the pantry.',
        scene: [
          line('remy', 'The crate is two degrees warmer. I saved the record before it changed.'),
          line('sidney', 'Warm means warning. Check first, then decide what moves.'),
          line('you', 'The record is here, but the deadline is still coming.')
        ],
        choices: [
          { id: 'd2s2a', label: 'Check properly with Shu Fen and Mr Lim', time: 2, energy: 1, work: 3, late: 0, trust: { sidney: 9, remy: 10 },
            outcome: 'Shu Fen finds a broken door seal and Mr Lim agrees with your plan.',
            reply: [line('remy', 'Found it, the door rubber is torn. The record matches.'),
              line('sidney', 'Separate it first. Good, check before moving.')] },
          { id: 'd2s2b', label: 'Write a quick note to Azman', time: 2, energy: 2, work: 4, late: 0, trust: { jordan: 6, sidney: -3 },
            outcome: 'Azman likes that the crate keeps moving. Mr Lim doubts the door was checked.',
            reply: [line('jordan', 'The note keeps it moving. Useful.'),
              line('sidney', 'Nobody checked the door rubber. I don\'t trust this.')] },
          { id: 'd2s2c', label: 'Ignore it till lunch', time: 0, energy: 0, work: 0, late: 0, trust: { sidney: -4 },
            outcome: 'The red light keeps blinking on the screen.',
            reply: [line('sidney', 'Still warming up. The red light is still on.')] }
        ] },
      { id: 'd2s3', type: 'meeting', room: 'meetingRoom', with: ['jordan', 'sidney', 'remy', 'taylor'],
        title: 'Which route for the frozen goods?',
        situation: 'Azman wants the frozen lorry to take the highway now, before the afternoon heat.',
        scene: [
          line('jordan', 'Take the highway now, before the afternoon sun cooks everything.'),
          line('remy', 'The door seal is the weak point. I have the readings if anyone asks.'),
          line('sidney', 'Speed is okay only if the food stays cold.'),
          line('you', 'We need a plan that doesn\'t skip the seal check.')
        ],
        choices: [
          { id: 'd2s3a', label: 'Suggest the highway route early', time: 2, energy: 2, work: 1, late: 0, trust: { jordan: 8, sidney: 3 },
            rule: { ifTrust: 'sidney', below: 50, then: { jordan: -6 },
              note: 'Mr Lim cuts in about the unchecked seal and your pitch wobbles in front of Azman.' },
            outcome: 'You lay out the highway timing for the frozen goods.',
            reply: [line('remy', 'The seal check must stay in the plan.'),
              line('jordan', 'Okay, show me the timing. I\'m listening.')] },
          { id: 'd2s3b', label: 'Join 10 minutes late with a safer idea', time: 1, energy: 1, work: 1, late: 10, trust: { sidney: 4, jordan: 2 },
            outcome: 'Your idea of switching trucks keeps it both safe and on time.',
            reply: [line('sidney', 'Switching trucks solves the seal problem.'),
              line('jordan', 'Late, but useful. We can still make it.')] },
          { id: 'd2s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { jordan: -4, sidney: -4 },
            outcome: 'The route was decided without you and nobody is happy.',
            reply: [line('jordan', 'Decided without us. Now we lose time.'),
              line('sidney', 'Twenty-five minutes. The seal doesn\'t wait for anyone.')] }
        ] },
      { id: 'd2s4', type: 'task', room: 'openOffice', with: ['taylor', 'remy'],
        title: 'Last load of frozen goods',
        situation: 'The replacement cold truck is reversing into Bay 4. Two hours left.',
        scene: [
          line('remy', 'The new cold truck is here at Bay 4. Two hours.'),
          line('taylor', 'I can load everything, or separate the doubtful ones first.'),
          line('you', 'Two hours. All of it, or just the good ones.')
        ],
        choices: [
          { id: 'd2s4a', label: 'Load everything onto the new truck', time: 4, energy: 4, work: 8, late: 0, trust: { jordan: 8, taylor: 4 },
            outcome: 'Every pallet moves into the cold truck before the deadline.',
            reply: [line('taylor', 'All inside the cold truck, before time.'),
              line('jordan', 'Whole load gone. Exactly what we needed.')] },
          { id: 'd2s4b', label: 'Separate the doubtful ones with Shu Fen', time: 2, energy: 2, work: 5, late: 0, trust: { remy: 8, sidney: 6 },
            outcome: 'Shu Fen records good temperatures and the safe goods pass.',
            reply: [line('remy', 'Temperatures recorded. Doubtful ones kept aside.'),
              line('sidney', 'Checking kept the good goods moving. Well done.')] },
          { id: 'd2s4c', label: 'Leave the truck parked overnight', time: 0, energy: 0, work: 0, late: 0, trust: { jordan: -6, sidney: -4 },
            outcome: 'Both bosses stare at the stuck truck when the shift ends.',
            reply: [line('jordan', 'Parked overnight? That delivery is gone.')] }
        ] }
    ] },
    { slots: [
      clockIn(3, 'sidney', 'Mr Lim', 'It\'s raining and your boss wants a transport company chosen today. How do you start?', [
        line('narrator', 'Day three. Rain at the lobby, and transport company reports on every desk.'),
        line('sidney', 'HQ wants one recommendation before five. No guessing.'),
        line('you', 'The reports don\'t match yet. Cannot decide like this.')
      ], [
        [line('narrator', 'You reach early with the reports in hand.')],
        [line('you', 'Rain making the queue slow. Five minutes behind.'),
          line('sidney', 'Thanks for telling. Your turn to present stays.')],
        [line('narrator', 'You scan in 20 minutes late, no message. The reports are already on desks.')]
      ]),
      { id: 'd3s2', type: 'task', room: 'openOffice', with: ['taylor', 'shay'],
        title: 'Numbers that don\'t agree',
        situation: 'The delivery numbers and the accident records tell two different stories.',
        scene: [
          line('taylor', 'Delivery numbers say one thing, accident records say another.'),
          line('shay', 'The crew knows which drivers really come ready. I can ask around.'),
          line('you', 'We need one true story before HQ sees it.')
        ],
        choices: [
          { id: 'd3s2a', label: 'Match the two records with Izzat', time: 2, energy: 2, work: 4, late: 0, trust: { taylor: 9, sidney: 5 },
            outcome: 'Izzat matches every late lorry with what actually happened at the bay.',
            reply: [line('taylor', 'Every late lorry now has a proper reason.')] },
          { id: 'd3s2b', label: 'Ask the crew with Ravi', time: 1, energy: 1, work: 2, late: 0, trust: { shay: 7, jordan: 3 },
            outcome: 'Ravi sums up which drivers actually arrive ready.',
            reply: [line('shay', 'These drivers really do come ready. The others, hmm.'),
              line('jordan', 'Good. The crew\'s view gives us something solid.')] },
          { id: 'd3s2c', label: 'Just copy the numbers over', time: 0, energy: 0, work: 0, late: 0, trust: { jordan: -3, sidney: -3 },
            outcome: 'Your draft has numbers that fight each other.',
            reply: [line('taylor', 'The totals still don\'t match. Same mess, new file.')] }
        ] },
      { id: 'd3s3', type: 'meeting', room: 'meetingRoom', with: ['jordan', 'sidney', 'taylor', 'remy'],
        title: 'Discuss the transport company',
        situation: 'Azman and Mr Lim argue: give the transport company more jobs, or fewer?',
        scene: [
          line('jordan', 'We need more lorries. HQ wants to give this company more jobs.'),
          line('sidney', 'And their accident record says give less until they improve.'),
          line('taylor', 'The matched numbers are ready if you need them.'),
          line('you', 'One answer must cover both delivery and safety.')
        ],
        choices: [
          { id: 'd3s3a', label: 'Come prepared and on time', time: 2, energy: 2, work: 1, late: 0, trust: { jordan: 5, sidney: 5 },
            outcome: 'Your side-by-side numbers keep both bosses calm.',
            reply: [line('jordan', 'Ready and on time. The room stays calm.'),
              line('sidney', 'The safety side is written also. Good.')] },
          { id: 'd3s3b', label: 'Join 10 minutes late with one page', time: 1, energy: 1, work: 1, late: 10, trust: { jordan: 2, sidney: 3 },
            outcome: 'Your one-page summary helps, even though you\'re late.',
            reply: [line('sidney', 'The one page helps, even though you\'re late.'),
              line('jordan', 'It settles some of it. Bring it earlier next time.')] },
          { id: 'd3s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { jordan: -5, sidney: -4 },
            outcome: 'You walk in after both bosses have already taken opposite sides.',
            reply: [line('jordan', 'We\'re already fighting. And you\'re late.'),
              line('sidney', 'The meeting moved on without your part.')] }
        ] },
      { id: 'd3s4', type: 'task', room: 'managerOffice', with: ['jordan', 'sidney'],
        title: 'The final answer',
        situation: 'HQ needs one signed recommendation before five.',
        scene: [
          line('jordan', 'HQ needs one signed answer before five.'),
          line('sidney', 'And you cannot hide the accidents behind the big delivery numbers.'),
          line('you', 'One page to decide.')
        ],
        choices: [
          { id: 'd3s4a', label: 'Give them more jobs, with safety rules', time: 4, energy: 4, work: 8, late: 0, trust: { jordan: 9, sidney: 3 },
            outcome: 'Azman gets the numbers and Mr Lim accepts the safety conditions.',
            reply: [line('jordan', 'Numbers signed. The safety levels are written too.'),
              line('sidney', 'I accept the safety conditions. Can work.')] },
          { id: 'd3s4b', label: 'Keep things as they are until safer', time: 2, energy: 2, work: 5, late: 0, trust: { sidney: 8, jordan: 3 },
            rule: { ifTrust: 'jordan', below: 50, then: { jordan: -5 },
              note: 'Azman already thinks you\'re slow, so this looks like another excuse to delay.' },
            outcome: 'Mr Lim backs your strict terms while Azman worries about the numbers.',
            reply: [line('sidney', 'Strict conditions are written. I support.'),
              line('jordan', 'Limit noted. I\'m watching how slow you are.')] },
          { id: 'd3s4c', label: 'Submit it half-filled', time: 0, energy: 0, work: 0, late: 0, trust: { jordan: -7, sidney: -5 },
            outcome: 'HQ rejects the blank parts and neither boss defends you.',
            reply: [line('jordan', 'Blank boxes are not a recommendation.'),
              line('sidney', 'HQ is right to reject this.')] }
        ] }
    ] }
  ]
};
