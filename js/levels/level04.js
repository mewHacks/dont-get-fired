// Level 4: The Floor Whisperer. One boss, three colleagues, four decisions a day including one meeting.
// Each slot has a `scene` (dialogue before the choice) and each choice a `reply` (dialogue after it).

const line = (who, text) => ({ who, text });

// Costs and trust stay the same every day; the dialogue changes per day.
const clockIn = (day, situation, scene, replies) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Morning clock-in',
  situation, scene,
  choices: [
    { id: `d${day}s1a`, label: 'Come in early', time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You sign in at the lab before the machines finish warming up.', reply: replies[0] },
    { id: `d${day}s1b`, label: 'Message Kumar: "5 minutes late"', time: 0, energy: 1, work: 0, late: 5, trust: { morgan: 3 },
      outcome: 'Kumar notes it and saves a task for you.', reply: replies[1] },
    { id: `d${day}s1c`, label: 'Reach 20 minutes late', time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'Everyone\'s lab coat is already off the hook when you walk in.', reply: replies[2] }
  ]
});

const meeting = (day, situation, lateLabel, scene, replies) => ({
  id: `d${day}s3`, type: 'meeting', room: 'meetingRoom', with: ['morgan', 'keegan', 'casey', 'robin'],
  title: 'Morning lab huddle',
  situation, scene,
  choices: [
    { id: `d${day}s3a`, label: 'Come with your notes ready', time: 2, energy: 2, work: 1, late: 0, trust: { morgan: 7, keegan: 3 },
      outcome: 'Your neat numbers keep the huddle short. Kumar nods.', reply: replies[0] },
    { id: `d${day}s3b`, label: lateLabel, time: 1, energy: 1, work: 1, late: 10, trust: { morgan: 3 },
      outcome: 'You come in late but your numbers are clear, so things keep moving.', reply: replies[1] },
    { id: `d${day}s3c`, label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { morgan: -4 },
      outcome: 'Tasks are already given out when you pull up a chair.', reply: replies[2] }
  ]
});

export default {
  id: 'level04',
  number: 4,
  title: 'Office Gossip',
  summary: 'Three lab colleagues, pantry gossip and a surprise audit.',
  budgets: { time: 8, energy: 7 },
  workTarget: { intern: 6, freshGraduate: 11, experienced: 12 },
  rooms: ['lobby', 'openOffice', 'managerOffice', 'meetingRoom', 'breakRoom'],
  cast: [
    { id: 'morgan', name: 'Kumar', kind: 'boss', title: 'Quality Manager', startTrust: 55, home: 'managerOffice',
      style: 'Wants paperwork in order. Hates surprises in front of auditors.' },
    { id: 'keegan', name: 'Siti', kind: 'colleague', title: 'Senior Inspector', startTrust: 30, home: 'openOffice',
      style: 'Very strict. But one small nod counts a lot with Kumar.' },
    { id: 'casey', name: 'Arif', kind: 'colleague', title: 'Lab Technician', startTrust: 42, home: 'openOffice',
      style: 'Runs the testing machines and shares tips over kopi.' },
    { id: 'robin', name: 'Li Ting', kind: 'colleague', title: 'Records Officer', startTrust: 65, home: 'openOffice',
      style: 'Friendly, and helps sort the files when deadlines are tight.' }
  ],
  days: [
    { slots: [
      clockIn(1, 'Sample trolleys are jamming the lobby and the lift is stuck. How do you go up?', [
        line('narrator', '8:52. Sample trolleys are crowding the lift and the clock-in queue is crawling.'),
        line('you', 'The lift no hope today. I need to reach the lab before testing starts.')
      ], [
        [line('narrator', 'You take the stairs and sign in at 8:58, before the machines are warm.')],
        [line('you', 'Morning Kumar, the lift queue very slow. I\'ll be five minutes late.'),
          line('morgan', 'Okay. Your task can wait till you\'re up.')],
        [line('narrator', 'You walk in at 9:20. Coats already gone and you didn\'t tell anyone.')]
      ]),
      { id: 'd1s2', type: 'task', room: 'breakRoom', with: ['keegan', 'casey'],
        title: 'Kopi-time argument',
        situation: 'Three testing machines give three different readings. Siti and Arif are arguing over kopi.',
        scene: [
          line('keegan', 'Three machines, three readings. That one cannot be called correct.'),
          line('casey', 'I know a quick reset trick. We can swap tips.'),
          line('you', 'Siti wants it slow and strict. Arif wants the shortcut. Or I don\'t get involved.')
        ],
        choices: [
          { id: 'd1s2a', label: 'Check slowly and strictly with Siti', time: 2, energy: 1, work: 3, late: 0, trust: { keegan: 15 },
            outcome: 'Siti respects your patience and shows you the exact correct setting.',
            reply: [line('keegan', 'Good. Check line by line. No shortcuts.'),
              line('narrator', 'You two check all of them, slow but exact.')] },
          { id: 'd1s2b', label: 'Try the quick trick with Arif', time: 2, energy: 2, work: 4, late: 0, trust: { casey: 11 },
            outcome: 'Arif\'s quick reset fixes two machines.',
            reply: [line('casey', 'Reset to zero first, then adjust. One minute, two machines settled.'),
              line('narrator', 'You swap tips and Arif\'s trick steadies both machines.')] },
          { id: 'd1s2c', label: 'Drink your kopi and stay out', time: 0, energy: 0, work: 0, late: 0, trust: {},
            outcome: 'You enjoy your kopi. The readings are still wrong.',
            reply: [line('narrator', 'You sip your kopi. Both machines still don\'t match.')] }
        ] },
      meeting(1, 'Kumar wants the machines confirmed correct before testing starts.', 'Join 10 minutes late with the readings', [
        line('morgan', 'Morning huddle. Confirm the machines are correct before we test anything.'),
        line('keegan', 'Machines are close, not perfect. We should write that down honestly.'),
        line('morgan', 'So speak up now with your numbers, or come late and catch up.')
      ], [
        [line('morgan', 'That\'s what I like. Short, clear, written down.'),
          line('keegan', 'The numbers are solid. That\'s all I ask.')],
        [line('narrator', 'You walk in ten minutes late, readings in hand.'),
          line('morgan', 'Late, but the readings can use. Next item.')],
        [line('narrator', 'You sit down 25 minutes in, after all tasks are given.'),
          line('morgan', 'You came late with nothing. I\'ve noted it.')]
      ]),
      { id: 'd1s4', type: 'task', room: 'openOffice', with: ['robin'],
        title: 'Filing the certificates',
        situation: 'The signed machine certificates must be in the file cabinet before closing time.',
        scene: [
          line('robin', 'Certificates in the cabinet before we lock up. I can help with the dividers.'),
          line('you', 'Doing all of it is slow. The important ones are enough to keep us safe.')
        ],
        choices: [
          { id: 'd1s4a', label: 'File every certificate', time: 4, energy: 4, work: 6, late: 0, trust: { morgan: 8 },
            outcome: 'Every certificate is stamped and filed early.',
            reply: [line('narrator', 'You stamp and file the whole lot before closing.')] },
          { id: 'd1s4b', label: 'File the important ones with Li Ting', time: 2, energy: 2, work: 4, late: 0, trust: { robin: 7, morgan: 4 },
            outcome: 'Li Ting arranges the important ones neatly so the machines in use are covered.',
            reply: [line('robin', 'Divider, stamp, file. The machines in use are all covered.'),
              line('narrator', 'Li Ting arranges them nicely and into the cabinet they go.')] },
          { id: 'd1s4c', label: 'Leave them unsigned', time: 0, energy: 0, work: 0, late: 0, trust: { morgan: -5 },
            outcome: 'Unsigned tags are still hanging on the machines when Kumar locks up.',
            reply: [line('narrator', 'The tags are still unsigned when the lights go off.')] }
        ] }
    ] },
    { slots: [
      clockIn(2, 'Auditors suddenly show up at the lobby. Aiyo. How do you clock in?', [
        line('narrator', 'Auditors at the security counter with no warning, and the lift is slow again.'),
        line('you', 'Audit morning. If I\'m late, everyone notices before the auditors do.')
      ], [
        [line('narrator', 'You run up the stairs and sign in before their visitor passes are printed.')],
        [line('you', 'Kumar, lift queue is slow. Five minutes behind.'),
          line('morgan', 'Thanks for telling me. Your task can wait.')],
        [line('narrator', 'You sign in at 9:20. Everyone\'s already busy and nobody was told.')]
      ]),
      { id: 'd2s2', type: 'task', room: 'openOffice', with: ['keegan', 'robin'],
        title: 'Where did the samples go?',
        situation: 'The auditors want the full record of who handled each sample, by late afternoon.',
        scene: [
          line('keegan', 'Auditors want every sample\'s history by this afternoon. Start with the sign-out book.'),
          line('robin', 'I can make dividers fast if we do the batches together.'),
          line('you', 'The full record is long. The important batches matter most today.')
        ],
        choices: [
          { id: 'd2s2a', label: 'Check the sign-out book with Siti', time: 2, energy: 1, work: 3, late: 0, trust: { keegan: 13 },
            outcome: 'Siti checks every time and signs next to each one.',
            reply: [line('keegan', 'Times first, signatures after. Every line matches.'),
              line('narrator', 'Siti checks the sign-out book and signs off.')] },
          { id: 'd2s2b', label: 'Make quick file dividers with Li Ting', time: 2, energy: 2, work: 4, late: 0, trust: { robin: 7 },
            outcome: 'Li Ting makes neat dividers for the last three batches.',
            reply: [line('robin', 'Last three batches: dividers, labels, settled.'),
              line('narrator', 'You and Li Ting finish the dividers in record time.')] },
          { id: 'd2s2c', label: 'Wait till the auditors ask', time: 0, energy: 0, work: 0, late: 0, trust: { morgan: -4 },
            outcome: 'Nothing is prepared and your desk looks very unready.',
            reply: [line('narrator', 'You wait to be asked. Your desk stays empty.')] }
        ] },
      meeting(2, 'The team meets at noon before the auditors check the main file room.', 'Join 10 minutes late with a summary', [
        line('morgan', 'Lunchtime huddle. Auditors check the file room this afternoon.'),
        line('keegan', 'Share your sample notes before anyone walks in there.'),
        line('morgan', 'Choose your part, then we go.')
      ], [
        [line('morgan', 'Notes compared, everyone clear. That\'s a proper huddle.'),
          line('keegan', 'The sample notes are solid. Good.')],
        [line('narrator', 'You join ten minutes late with the summary in hand.'),
          line('morgan', 'Late, but the summary keeps things moving.')],
        [line('morgan', '25 minutes in and no summary. Noted.'),
          line('narrator', 'You pull up a chair after the tasks are given out.')]
      ]),
      { id: 'd2s4', type: 'task', room: 'managerOffice', with: ['morgan', 'keegan'],
        title: 'Hand in to the auditors',
        situation: 'Kumar needs the sample records on the table before the auditors leave.',
        scene: [
          line('morgan', 'The auditors are leaving soon. I need the records on the table.'),
          line('keegan', 'A short version may have gaps. The full file is safer.'),
          line('you', 'The full file takes long. A short one covers the main batches.')
        ],
        choices: [
          { id: 'd2s4a', label: 'Hand in the complete file', time: 4, energy: 4, work: 8, late: 0, trust: { morgan: 9 },
            outcome: 'Auditors close it with zero complaints. Kumar finally relaxes.',
            reply: [line('morgan', 'Complete and neat. They found nothing to complain about.')] },
          { id: 'd2s4b', label: 'Hand in a short version', time: 2, energy: 2, work: 4, late: 0, trust: { morgan: 6 },
            rule: { ifTrust: 'keegan', below: 45, then: { morgan: -6 },
              note: 'Siti points out missing records in your short version, right in front of Kumar.' },
            outcome: 'You hand in a short version covering the main batches.',
            reply: [line('morgan', 'Short is acceptable. The main batches are there.')] },
          { id: 'd2s4c', label: 'Ask to submit tomorrow', time: 0, energy: 0, work: 0, late: 0, trust: { morgan: -6 },
            outcome: 'The delay goes into the official audit report. Kumar\'s face changes.',
            reply: [line('morgan', 'Now the delay is in their report. That\'s the surprise I didn\'t want.')] }
        ] }
    ] },
    { slots: [
      clockIn(3, 'Last day. One batch of product is on hold, waiting to be shipped. How do you start?', [
        line('narrator', 'Last day. Batch 14 can\'t ship till the lab confirms it\'s dry enough.'),
        line('you', 'Borderline batch. Today we decide with real readings, not "I think".')
      ], [
        [line('narrator', 'You sign in early and go straight to the lab bench.')],
        [line('you', 'Kumar, the lift is slow. I\'ll be five minutes late.'),
          line('morgan', 'Okay. The morning task can wait.')],
        [line('narrator', 'You clock in at 9:20. Testing has started and nobody was told.')]
      ]),
      { id: 'd3s2', type: 'task', room: 'breakRoom', with: ['casey', 'robin'],
        title: 'Check Batch 14 again',
        situation: 'Batch 14 is right at the moisture limit. Arif has the raw readings in the pantry.',
        scene: [
          line('casey', 'Batch 14 is just nice on the limit. I got the raw readings here.'),
          line('robin', 'If it passes, I can prepare the approval paper in minutes.'),
          line('you', 'Check the readings first, or sign the paper blind.')
        ],
        choices: [
          { id: 'd3s2a', label: 'Recheck the readings with Arif', time: 2, energy: 2, work: 4, late: 0, trust: { casey: 12 },
            outcome: 'Arif goes through the second set and confirms it\'s dry enough.',
            reply: [line('casey', 'Second set here. See? Moisture is steady.'),
              line('narrator', 'Arif walks you through the readings and confirms it.')] },
          { id: 'd3s2b', label: 'Prepare the approval paper with Li Ting', time: 1, energy: 1, work: 2, late: 0, trust: { robin: 6, morgan: 3 },
            outcome: 'Li Ting sets up a neat cover page for this afternoon.',
            reply: [line('robin', 'Cover page, dividers, signature lines. Ready for signing.'),
              line('narrator', 'Li Ting lays out the approval paper, neat and ready.')] },
          { id: 'd3s2c', label: 'Don\'t bother checking', time: 0, energy: 0, work: 0, late: 0, trust: { morgan: -3 },
            outcome: 'Nobody checks the readings before the big meeting.',
            reply: [line('narrator', 'You skip it. The readings stay unchecked.')] }
        ] },
      meeting(3, 'Kumar calls a last huddle: ship Batch 14, or hold it?', 'Join 10 minutes late with a note', [
        line('morgan', 'Last huddle. Batch 14 ship or hold. Lorry leaves at five.'),
        line('casey', 'I\'ve seen the readings. It\'s fine if you trust the machines.'),
        line('morgan', 'Then decide. I want it in writing, not gossip.')
      ], [
        [line('morgan', 'Ready and short. That\'s the decision I want on paper.'),
          line('keegan', 'The numbers are solid. I\'ll support it.')] ,
        [line('narrator', 'You join ten minutes late with your note.'),
          line('morgan', 'Late, but the note keeps things moving.')],
        [line('morgan', '25 minutes in and no note. I\'ve noted the gap.'),
          line('narrator', 'You pull up a chair after the tasks are given out.')]
      ]),
      { id: 'd3s4', type: 'task', room: 'openOffice', with: ['morgan', 'casey'],
        title: 'The final decision',
        situation: 'The lorry leaves at five and Kumar needs a signed decision on Batch 14.',
        scene: [
          line('morgan', 'Lorry leaves at five. I need your signed decision on Batch 14.'),
          line('casey', 'If the readings pass, ship it. If not, we hold.'),
          line('you', 'Ship all, hold part, or leave it hanging. Choose one.')
        ],
        choices: [
          { id: 'd3s4a', label: 'Approve the whole batch', time: 4, energy: 4, work: 8, late: 0, trust: { morgan: 9 },
            rule: { ifTrust: 'casey', below: 50, then: { morgan: -5, keegan: -4 },
              note: 'You never checked with Arif, so one faulty reading spoils your approval.' },
            outcome: 'You approve the whole batch with proper readings to back it up.',
            reply: [line('morgan', 'Ship all, with proof. That I can sign.')] },
          { id: 'd3s4b', label: 'Hold part of it to be safe', time: 2, energy: 2, work: 5, late: 0, trust: { keegan: 6, casey: 5, morgan: 4 },
            outcome: 'Your careful choice keeps things safe while the good part still ships.',
            reply: [line('casey', 'Holding part is the safe move. Good parts can go.'),
              line('morgan', 'Careful and tidy. I can sign that.')] },
          { id: 'd3s4c', label: 'Don\'t decide', time: 0, energy: 0, work: 0, late: 0, trust: { morgan: -7 },
            outcome: 'The lorry leaves with no decision signed.',
            reply: [line('morgan', 'No decision, so the lorry missed its slot. Noted.'),
              line('narrator', 'Five o\'clock passes and Batch 14 is still sitting there.')] }
        ] }
    ] }
  ]
};
