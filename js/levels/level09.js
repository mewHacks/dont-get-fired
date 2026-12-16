// Level 9: Three Layers Up. Director + manager + supervisor, five colleagues, five decisions a day including two meetings.

const line = (who, text) => ({ who, text });

// Same costs every morning; the story and the wording change per day.
const clockIn = (day, bossId, bossName, situation, scene, replies) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Morning clock-in',
  situation, scene,
  choices: [
    { id: `d${day}s1a`, label: 'Come in early', time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You open the account files before the finance floor fills up.', reply: replies[0] },
    { id: `d${day}s1b`, label: `Message ${bossName}: "5 minutes late"`, time: 0, energy: 1, work: 0, late: 5, trust: { [bossId]: 3 },
      outcome: `${bossName} notes it before the morning check.`, reply: replies[1] },
    { id: `d${day}s1c`, label: 'Reach 20 minutes late', time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'Three people are already working in the shared file when you log on.', reply: replies[2] }
  ]
});

export default {
  id: 'level09',
  number: 9,
  title: 'Three Bosses',
  summary: 'A director, a manager and a supervisor all watching your numbers. No pressure.',
  budgets: { time: 10, energy: 9 },
  workTarget: { intern: 11, freshGraduate: 13, experienced: 14 },
  rooms: ['lobby', 'openOffice', 'meetingRoom', 'managerOffice', 'breakRoom', 'boardRoom', 'directorOffice'],
  cast: [
    { id: 'arden', name: 'Rohana', kind: 'boss', title: 'Finance Director', startTrust: 50, home: 'directorOffice',
      style: 'Wants a simple story for the board. Hates office drama reaching the top.' },
    { id: 'lennox', name: 'Mr Tan', kind: 'boss', title: 'Accounts Manager', startTrust: 52, home: 'managerOffice',
      style: 'Protective of their team. Wants to see everything before it goes higher.' },
    { id: 'valen', name: 'Vimala', kind: 'boss', title: 'Audit Supervisor', startTrust: 40, home: 'openOffice',
      style: 'Wants proof for every single number before signing.' },
    { id: 'harper', name: 'Haziq', kind: 'colleague', title: 'Branch Analyst', startTrust: 48, home: 'openOffice',
      style: 'Handles three branch files and shares neatly if you team up.' },
    { id: 'sloane', name: 'Pei Shan', kind: 'colleague', title: 'Tax Expert', startTrust: 44, home: 'openOffice',
      style: 'Quiet, but knows the new tax rules inside out.' },
    { id: 'briar', name: 'Ganesh', kind: 'colleague', title: 'Budget Planner', startTrust: 58, home: 'openOffice',
      style: 'Very fast in Excel. Good at "what if" numbers.' },
    { id: 'greer', name: 'Liyana', kind: 'colleague', title: 'Accounts Clerk', startTrust: 52, home: 'openOffice',
      style: 'Keeps track of which file version is the latest. A lifesaver.' },
    { id: 'tatum', name: 'Jia Wen', kind: 'colleague', title: 'Risk Checker', startTrust: 38, home: 'openOffice',
      style: 'Doubtful person who catches numbers that are too nice.' }
  ],
  days: [
    { slots: [
      clockIn(1, 'lennox', 'Mr Tan', 'New tax rule memos are on every printer and the lift queue is slow. How?', [
        line('narrator', 'Day one of redoing the accounts. 8:53 and the lift queue crawls.'),
        line('lennox', 'Morning. Five branches to redo today. I want clean numbers before we meet.'),
        line('you', 'Slow queue, memos everywhere. Where to start?')
      ], [
        [line('narrator', 'You beat the queue and open the branch files before nine.')],
        [line('you', 'Lift queue is bad. Five minutes.'),
         line('lennox', 'Okay. The checking can wait till you\'re up.')],
        [line('narrator', 'You log on at 9:20. Three people are already typing in the shared file.')]
      ]),
      { id: 'd1s2', type: 'task', room: 'openOffice', with: ['valen', 'harper', 'sloane'],
        title: 'Redo the branch taxes',
        situation: 'Five branch accounts must be redone using the new tax rules. Who does what?',
        scene: [
          line('valen', 'New tax rules change every note. Nothing gets signed without proof.'),
          line('harper', 'I have three branch files open. Pei Shan handles the tax changes.'),
          line('sloane', 'The changes are small but strict. Follow them and it will balance.'),
          line('you', 'Five branches, one morning. Where do we start?')
        ],
        choices: [
          { id: 'd1s2a', label: 'Check every tax line together', time: 3, energy: 3, work: 5, late: 0, trust: { valen: 9, sloane: 8, harper: 6 },
            outcome: 'Every branch tax line has proof, and Vimala signs each one.',
            reply: [line('valen', 'Every line has proof. That\'s how you get my signature.')] },
          { id: 'd1s2b', label: 'Just combine the totals quickly', time: 2, energy: 2, work: 4, late: 0, trust: { harper: 6, sloane: 5, lennox: 3 },
            outcome: 'The totals are combined before lunch.',
            reply: [line('harper', 'Totals combined and clean before the noon meeting.'),
              line('sloane', 'Tax notes attached. It holds.')] },
          { id: 'd1s2c', label: 'Keep the old tax numbers', time: 0, energy: 0, work: 0, late: 0, trust: { valen: -4 },
            outcome: 'The old tax numbers are still sitting in the file.',
            reply: [line('valen', 'Old numbers? That\'s not redoing anything.')] }
        ] },
      { id: 'd1s3', type: 'meeting', room: 'meetingRoom', with: ['lennox', 'valen', 'greer', 'tatum'],
        title: 'Which file is the latest?',
        situation: 'Mr Tan and Vimala check the file versions before it goes to the director.',
        scene: [
          line('lennox', 'Check versions before this goes to the director. I must be able to trace every line.'),
          line('valen', 'And every changed number needs proof. No exception.'),
          line('greer', 'The change log is open. I keep the master file tidy.'),
          line('you', 'Go through it properly, or let them decide without you.')
        ],
        choices: [
          { id: 'd1s3a', label: 'Show the file history on time', time: 2, energy: 2, work: 1, late: 0, trust: { lennox: 5, valen: 5, greer: 4 },
            outcome: 'Your tidy change log satisfies both Mr Tan and Vimala.',
            reply: [line('lennox', 'Clean log, clean team. That goes upstairs.')] },
          { id: 'd1s3b', label: 'Join 10 minutes late with the differences', time: 1, energy: 1, work: 1, late: 10, trust: { lennox: 2, valen: 2 },
            outcome: 'Your list of differences covers the important lines.',
            reply: [line('valen', 'Ten minutes late, but the main differences are listed.')] },
          { id: 'd1s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { lennox: -4, valen: -4 },
            outcome: 'Everything was decided before you sat down.',
            reply: [line('lennox', 'You missed it. We decided without you.')] }
        ] },
      { id: 'd1s4', type: 'meeting', room: 'boardRoom', with: ['arden', 'lennox', 'briar'],
        title: 'Brief the director',
        situation: 'The director walks in wanting a short summary of what changed.',
        scene: [
          line('arden', 'Keep it short. The board will ask one thing: what changed?'),
          line('lennox', 'Our numbers are ready, if we present them clearly.'),
          line('briar', 'I have a chart if you need a picture.'),
          line('you', 'The director wants it tight. We give it clean.')
        ],
        choices: [
          { id: 'd1s4a', label: 'Present the summary on time', time: 2, energy: 2, work: 1, late: 0, trust: { arden: 5, lennox: 4, briar: 4 },
            outcome: 'The director likes your simple summary and Mr Tan supports your timing.',
            reply: [line('arden', 'Simple and clear. That\'s what I\'ll tell the board.')] },
          { id: 'd1s4b', label: 'Join 10 minutes late with Ganesh\'s chart', time: 1, energy: 1, work: 1, late: 10, trust: { arden: 2, briar: 3 },
            outcome: 'The chart goes down well, but the director notes you\'re late.',
            reply: [line('briar', 'The chart helped. I did notice you were late.')] },
          { id: 'd1s4c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { arden: -5, lennox: -3 },
            outcome: 'The director is already on the last slide when you walk in.',
            reply: [line('arden', 'You came in on the last slide. That\'s not how we brief.')] }
        ] },
      { id: 'd1s5', type: 'task', room: 'openOffice', with: ['lennox', 'briar', 'greer'],
        title: 'Close day-one accounts',
        situation: 'Five branch files must go into the main account file tonight.',
        scene: [
          line('lennox', 'Five branch files today. The main file locks tonight, balanced or marked.'),
          line('briar', 'I can combine them fast if you pass me the branches.'),
          line('greer', 'Main file is open. No mess in the history so far.'),
          line('you', 'Lock it complete, lock it partly, or leave it red overnight.')
        ],
        choices: [
          { id: 'd1s5a', label: 'Finish the whole main file', time: 4, energy: 4, work: 7, late: 0, trust: { lennox: 6, briar: 5, greer: 5 },
            outcome: 'All five branches balance to the last sen.',
            reply: [line('greer', 'All five balance to the last sen. File locked.')] },
          { id: 'd1s5b', label: 'Lock the main parts with Liyana and Ganesh', time: 2, energy: 2, work: 4, late: 0, trust: { greer: 6, briar: 5, lennox: 3 },
            outcome: 'The main parts lock neatly, with the rest lined up for tomorrow.',
            reply: [line('briar', 'Main parts in, the rest tomorrow. Clean enough.')] },
          { id: 'd1s5c', label: 'Mark what\'s wrong and go home', time: 0, energy: 0, work: 0, late: 0, trust: { lennox: -6, valen: -3 },
            outcome: 'Numbers that don\'t balance sit red in the file overnight.',
            reply: [line('lennox', 'Red numbers overnight. That\'s how a bad morning starts.')] }
        ] }
    ] },
    { slots: [
      clockIn(2, 'valen', 'Vimala', 'Rumour says the finance teams are merging. Everyone\'s gossiping at the gate. How?', [
        line('narrator', 'Day two. Merger rumours at the turnstile while the lift queue drags.'),
        line('valen', 'Morning. Gossip I can ignore. Unchecked numbers, cannot.'),
        line('you', 'Everyone\'s talking. Nobody has checked the numbers.')
      ], [
        [line('narrator', 'You reach before the crowd and open the budget file before nine.')],
        [line('you', 'Very chaotic here. Five minutes.'),
         line('valen', 'Noted. The gossip can go on without you for five minutes.')],
        [line('narrator', 'You log on at 9:20. People are already working in the file.')]
      ]),
      { id: 'd2s2', type: 'task', room: 'managerOffice', with: ['lennox', 'briar'],
        title: 'Will the teams merge?',
        situation: 'A secret chart merging two teams is going around. Mr Tan wants workload checked first.',
        scene: [
          line('lennox', 'A merger chart is going around. Check the real workload first.'),
          line('briar', 'I can run the numbers fast. Tell me what to assume.'),
          line('you', 'Check it quietly, or let the rumour run.')
        ],
        choices: [
          { id: 'd2s2a', label: 'Check quietly with Mr Tan and Ganesh', time: 3, energy: 3, work: 5, late: 0, trust: { lennox: 8, briar: 6 },
            outcome: 'Mr Tan trusts you for keeping it quiet and agrees with the numbers.',
            reply: [line('lennox', 'Checked quietly. The workload numbers hold.')] },
          { id: 'd2s2b', label: 'Test the numbers with Ganesh', time: 2, energy: 2, work: 4, late: 0, trust: { briar: 5, lennox: 4 },
            outcome: 'Ganesh tests two cost-sharing numbers before lunch.',
            reply: [line('briar', 'Two numbers tested. Both okay before lunch.')] },
          { id: 'd2s2c', label: 'Don\'t get involved', time: 0, energy: 0, work: 0, late: 0, trust: { lennox: -3 },
            outcome: 'Mr Tan builds the team\'s defence without you.',
            reply: [line('lennox', 'You kept out. I\'ll defend our team without you lah.')] }
        ] },
      { id: 'd2s3', type: 'meeting', room: 'meetingRoom', with: ['lennox', 'valen', 'harper', 'sloane'],
        title: 'Calm the team down',
        situation: 'Staff want to know who handles which branches if the merger happens.',
        scene: [
          line('harper', 'People want to know who handles what. The rumours are getting messy.'),
          line('sloane', 'Tax work doesn\'t pause for a merger. Who\'s in charge matters.'),
          line('lennox', 'Answer clearly and on time, or don\'t bother.'),
          line('you', 'A clear list, or let gossip win.')
        ],
        choices: [
          { id: 'd2s3a', label: 'Share a clear handover list on time', time: 2, energy: 2, work: 1, late: 0, trust: { valen: 5, harper: 6, sloane: 6 },
            outcome: 'Haziq and Pei Shan relax once they know who handles what.',
            reply: [line('harper', 'Now we know who does what. Half the pantry talk settled.')] },
          { id: 'd2s3b', label: 'Join 10 minutes late with notes', time: 1, energy: 1, work: 1, late: 10, trust: { harper: 4, sloane: 4 },
            outcome: 'Your notes calm people down even though you\'re late.',
            reply: [line('sloane', 'The notes calm everyone, even though you\'re late.')] },
          { id: 'd2s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { lennox: -4, valen: -4 },
            outcome: 'Gossip filled the gap while your seat was empty.',
            reply: [line('valen', 'Twenty-five minutes. Rumours took your chair.')] }
        ] },
      { id: 'd2s4', type: 'meeting', room: 'boardRoom', with: ['arden', 'lennox', 'tatum'],
        title: 'The director\'s review',
        situation: 'The director reviews the merger ideas while Mr Tan and Jia Wen watch closely.',
        scene: [
          line('arden', 'I\'m reviewing the merger myself. Real numbers, no drama.'),
          line('lennox', 'Our team slide is ready. I\'ll protect our side.'),
          line('tatum', 'Some numbers are too hopeful. Need to price the risk.'),
          line('you', 'Pitch to the director yourself, or let Mr Tan present.')
        ],
        choices: [
          { id: 'd2s4a', label: 'Pitch straight to the director', time: 2, energy: 2, work: 2, late: 0, trust: { arden: 7, tatum: 5 },
            rule: { ifTrust: 'lennox', below: 55, then: { lennox: -8, arden: -4 },
              note: 'Mr Tan didn\'t expect it, challenges your numbers in front of everyone, and the director hates the drama.' },
            outcome: 'You show your savings numbers straight to the top.',
            reply: [line('arden', 'Straight to me with the savings. That\'s the review I wanted.')] },
          { id: 'd2s4b', label: 'Join 10 minutes late backing Mr Tan', time: 1, energy: 1, work: 1, late: 10, trust: { lennox: 5, arden: 2 },
            outcome: 'Your numbers back up Mr Tan nicely once you join.',
            reply: [line('lennox', 'Your numbers support my slide. Good entry.')] },
          { id: 'd2s4c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { arden: -5, lennox: -4 },
            outcome: 'The director closes the slides just as you walk in.',
            reply: [line('arden', 'You arrived as we closed. Nobody answered for your part.')] }
        ] },
      { id: 'd2s5', type: 'task', room: 'openOffice', with: ['valen', 'tatum', 'sloane'],
        title: 'What could go wrong?',
        situation: 'Jia Wen and Vimala want tax and audit risks costed in tomorrow\'s board report.',
        scene: [
          line('tatum', 'Tomorrow\'s board report needs the worst cases. Tax and audit, both.'),
          line('valen', 'Send risks up without a price and teams get merged without a word.'),
          line('sloane', 'I can do the tax part. Someone must handle the accounts.'),
          line('you', 'Cost everything, the basics, or leave it.')
        ],
        choices: [
          { id: 'd2s5a', label: 'Cost every risk with Jia Wen and Pei Shan', time: 4, energy: 4, work: 7, late: 0, trust: { valen: 7, tatum: 8, sloane: 6 },
            outcome: 'Every worst case has proof behind it.',
            reply: [line('tatum', 'Every worst case written with proof. Solid.')] },
          { id: 'd2s5b', label: 'Send the basics with Jia Wen', time: 2, energy: 2, work: 4, late: 0, trust: { tatum: 7, valen: 5 },
            outcome: 'Jia Wen approves the main risk table for tomorrow.',
            reply: [line('tatum', 'Basic table sent. Main risks are covered.')] },
          { id: 'd2s5c', label: 'Leave the risks out', time: 0, energy: 0, work: 0, late: 0, trust: { arden: -5, valen: -4 },
            outcome: 'Tomorrow\'s report goes out with no worst-case numbers.',
            reply: [line('valen', 'No risk numbers in tomorrow\'s report. That\'s on record.')] }
        ] }
    ] },
    { slots: [
      clockIn(3, 'lennox', 'Mr Tan', 'Thick board reports are stacking at the printers and it\'s raining. How do you start?', [
        line('narrator', 'Day three. Rainy, and the printers are running non-stop.'),
        line('lennox', 'Reports go to the board today. Stay calm and get the numbers right.'),
        line('you', 'Rain outside, printers running. Same morning call.')
      ], [
        [line('narrator', 'You reach early and open the final files.')],
        [line('you', 'Traffic jam. Five minutes.'),
         line('lennox', 'Okay. The reports can wait till you arrive.')],
        [line('narrator', 'You log on at 9:20. Three people are already in the shared file.')]
      ]),
      { id: 'd3s2', type: 'task', room: 'openOffice', with: ['valen', 'tatum', 'greer'],
        title: 'Last audit check',
        situation: 'Three reports still don\'t have Vimala\'s stamp before printing.',
        scene: [
          line('valen', 'Three reports with no stamp. They print today. No stamp, no go.'),
          line('tatum', 'I\'ll check the risk lines. Someone needs to chase the proof.'),
          line('greer', 'Final version is ready. I lock it once stamped.'),
          line('you', 'Clear all, tidy the tables, or skip checking.')
        ],
        choices: [
          { id: 'd3s2a', label: 'Get proof for every number together', time: 3, energy: 3, work: 5, late: 0, trust: { valen: 9, tatum: 7, greer: 5 },
            outcome: 'Vimala stamps all three and Liyana locks the final version.',
            reply: [line('valen', 'All three stamped. Audit side closed.')] },
          { id: 'd3s2b', label: 'Just tidy the tables', time: 2, energy: 2, work: 3, late: 0, trust: { greer: 6, tatum: 5, valen: 3 },
            outcome: 'Every table looks neat and straight.',
            reply: [line('greer', 'Tables all neat. Good enough to print.')] },
          { id: 'd3s2c', label: 'Skip the check', time: 0, energy: 0, work: 0, late: 0, trust: { valen: -5 },
            outcome: 'Unchecked numbers go straight to the printer.',
            reply: [line('valen', 'You skip it. Unchecked numbers go to print.')] }
        ] },
      { id: 'd3s3', type: 'meeting', room: 'meetingRoom', with: ['lennox', 'valen', 'harper'],
        title: 'Last team huddle',
        situation: 'Mr Tan and Vimala do one last check before everyone goes up to the board room.',
        scene: [
          line('lennox', 'Last check before we go up. We speak with one voice.'),
          line('valen', 'Every number checked, every rounding correct. Then we go.'),
          line('harper', 'Branch files combined. I just need everyone to agree.'),
          line('you', 'One voice upstairs, or an awkward silence.')
        ],
        choices: [
          { id: 'd3s3a', label: 'Confirm on time, ready', time: 2, energy: 2, work: 1, late: 0, trust: { lennox: 5, valen: 5, harper: 4 },
            outcome: 'The team walks upstairs with one clear story.',
            reply: [line('lennox', 'All agreed. We go up as one team.')] },
          { id: 'd3s3b', label: 'Join 10 minutes late with corrections', time: 1, energy: 1, work: 1, late: 10, trust: { lennox: 2, valen: 2 },
            outcome: 'Your correction sheet catches one last rounding mistake.',
            reply: [line('valen', 'Ten minutes late, but you caught the last mistake.')] },
          { id: 'd3s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { lennox: -4, valen: -5 },
            outcome: 'Everyone already went up without you.',
            reply: [line('valen', 'You missed the huddle. We went up without your part.')] }
        ] },
      { id: 'd3s4', type: 'meeting', room: 'boardRoom', with: ['arden', 'lennox', 'valen'],
        title: 'Defend the forecast',
        situation: 'The director checks every team\'s forecast line by line. Gulp.',
        scene: [
          line('arden', 'I check line by line. Short answers, no "but".'),
          line('lennox', 'Our numbers are straight. I\'ll protect our side.'),
          line('valen', 'Proof checked. Nothing clashes.'),
          line('you', 'Answer from the start, or join at the end.')
        ],
        choices: [
          { id: 'd3s4a', label: 'Answer from the start', time: 2, energy: 2, work: 1, late: 0, trust: { arden: 6, lennox: 4, valen: 4 },
            outcome: 'Your clear answers satisfy all three bosses.',
            reply: [line('arden', 'Clear answers, line by line. That\'s how to do it.')] },
          { id: 'd3s4b', label: 'Join 10 minutes late with backup files', time: 1, energy: 1, work: 1, late: 10, trust: { arden: 2, lennox: 2 },
            outcome: 'Your backup answers the director\'s last question nicely.',
            reply: [line('arden', 'Your backup answered the last question. Late, but good.')] },
          { id: 'd3s4c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { arden: -6, lennox: -4 },
            outcome: 'Mr Tan had to answer questions on your work alone.',
            reply: [line('lennox', '25 minutes. I had to answer for your work alone.')] }
        ] },
      { id: 'd3s5', type: 'task', room: 'directorOffice', with: ['arden', 'lennox', 'valen'],
        title: 'Hand in the board report',
        situation: 'The final report must reach the director before the courier collects it.',
        scene: [
          line('arden', 'Bound reports on my desk before the courier. Completed parts only.'),
          line('lennox', 'Main parts checked, through my office first. That\'s the order.'),
          line('valen', 'All signed. Anything unproven stays out.'),
          line('you', 'Give it direct, go through Mr Tan, or miss the courier.')
        ],
        choices: [
          { id: 'd3s5a', label: 'Hand it straight to the director', time: 4, energy: 4, work: 8, late: 0, trust: { arden: 8, lennox: 4 },
            rule: { ifTrust: 'valen', below: 50, then: { arden: -7 },
              note: 'Vimala refuses to sign one unproven number, so you correct it awkwardly in the director\'s office.' },
            outcome: 'You put the full report on the director\'s desk.',
            reply: [line('arden', 'Complete report, before the courier. That\'s how it should be.')] },
          { id: 'd3s5b', label: 'Submit the main parts through Mr Tan', time: 2, energy: 2, work: 5, late: 0, trust: { lennox: 5, valen: 5, arden: 3 },
            outcome: 'Mr Tan and Vimala sign it off neatly before the courier.',
            reply: [line('lennox', 'Signed and sent through. Out before the courier.')] },
          { id: 'd3s5c', label: 'Miss the courier', time: 0, energy: 0, work: 0, late: 0, trust: { arden: -7, lennox: -5, valen: -4 },
            outcome: 'The courier leaves without your part.',
            reply: [line('narrator', 'The courier left without your part. The report is incomplete.')] }
        ] }
    ] }
  ]
};
