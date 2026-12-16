// Level 10: The Review Gauntlet. Director + manager + supervisor, five colleagues, six decisions a day including two meetings.
// Each slot has a `scene` (dialogue before the choice) and each choice a `reply` (dialogue after it).

const line = (who, text) => ({ who, text });

// Same costs every morning; the story and the wording change per day.
const clockIn = (day, bossId, bossName, situation, scene, options) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Morning clock-in',
  situation, scene,
  choices: [
    { id: `d${day}s1a`, label: 'Come in early', time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You reach the project room before the lights are fully on.', reply: options[0].reply },
    { id: `d${day}s1b`, label: `Message ${bossName}: "5 minutes late"`, time: 0, energy: 1, work: 0, late: 5, trust: { [bossId]: 3 },
      outcome: `${bossName} notes it and carries on preparing.`, reply: options[1].reply },
    { id: `d${day}s1c`, label: 'Reach 20 minutes late', time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'The task boards are already full of red flags when you sit down.', reply: options[2].reply }
  ]
});

export default {
  id: 'level10',
  number: 10,
  title: 'Make or Break Week',
  summary: 'Six decisions a day to save a late project before they decide who stays.',
  budgets: { time: 12, energy: 10 },
  workTarget: { intern: 15, freshGraduate: 18, experienced: 19 },
  rooms: ['lobby', 'openOffice', 'meetingRoom', 'managerOffice', 'breakRoom', 'boardRoom', 'directorOffice'],
  cast: [
    { id: 'bellamy', name: 'Datuk Rahman', kind: 'boss', title: 'Big Boss', startTrust: 50, home: 'directorOffice',
      style: 'Wants a clear plan, no legal trouble, and all the bosses agreeing.' },
    { id: 'emery', name: 'Michelle', kind: 'boss', title: 'Project Manager', startTrust: 50, home: 'managerOffice',
      style: 'Tracks every deadline. Hates surprises in front of the big boss.' },
    { id: 'calder', name: 'Raj', kind: 'boss', title: 'Team Supervisor', startTrust: 44, home: 'openOffice',
      style: 'Watches daily progress and stops people dumping extra work on the team.' },
    { id: 'skyler', name: 'Aina', kind: 'colleague', title: 'Legal Officer', startTrust: 35, home: 'openOffice',
      style: 'Very strict. Nothing gets sent out without their okay.' },
    { id: 'peyton', name: 'Kevin', kind: 'colleague', title: 'Team Lead', startTrust: 52, home: 'openOffice',
      style: 'Knows who is waiting for whom, and happy to help with timing.' },
    { id: 'wren', name: 'Xin Yi', kind: 'colleague', title: 'Data Person', startTrust: 46, home: 'openOffice',
      style: 'Owns the reports and checks the numbers.' },
    { id: 'merritt', name: 'Syafiq', kind: 'colleague', title: 'Comms Officer', startTrust: 58, home: 'openOffice',
      style: 'Writes the town hall speeches and calms worried people.' },
    { id: 'teagan', name: 'Dinesh', kind: 'colleague', title: 'Operations Exec', startTrust: 50, home: 'openOffice',
      style: 'Fast helper when the afternoon gets crazy.' }
  ],
  days: [
    { slots: [
      clockIn(1, 'calder', 'Raj', 'Five late tasks are flashing on the lobby screen and the lifts are jammed. How?', [
        line('narrator', 'Day one. Lifts jammed, and the lobby screen is flashing all your late tasks.'),
        line('you', 'Three weeks behind, and they\'re deciding who stays. Better start early.')
      ], [
        { reply: [line('narrator', 'You reach the project room early and settle in before the lights are on.')] },
        { reply: [line('you', 'Lifts jammed. About five minutes.'),
          line('calder', 'Okay. I\'ll keep your item open.')] },
        { reply: [line('narrator', 'You sign in 20 minutes late. Red flags everywhere.')] }
      ]),
      { id: 'd1s2', type: 'task', room: 'breakRoom', with: ['skyler', 'peyton'],
        title: 'What can\'t we change?',
        situation: 'The project is three weeks late. Aina flags legal rules while Kevin lists who\'s waiting on whom.',
        scene: [
          line('skyler', 'We\'re three weeks late, and there are legal rules we cannot miss.'),
          line('peyton', 'And five teams waiting on each other. Skip either and the plan is fake.'),
          line('you', 'So the legal rules or the waiting list. Which first?')
        ],
        choices: [
          { id: 'd1s2a', label: 'Check the legal rules first, with both', time: 3, energy: 2, work: 4, late: 0, trust: { skyler: 9, peyton: 6 },
            outcome: 'Aina marks three must-do rules before you touch the schedule.',
            reply: [line('skyler', 'Good. Three rules marked, cannot change. Now we plan around them.'),
              line('peyton', 'And I\'ll make sure no delay lands on them.')] },
          { id: 'd1s2b', label: 'Find the bottleneck with Kevin', time: 2, energy: 1, work: 3, late: 0, trust: { peyton: 6, skyler: 4 },
            outcome: 'Kevin finds the two jobs holding everyone else up.',
            reply: [line('peyton', 'There. Two jobs stuck. Everything else is waiting on them.'),
              line('skyler', 'Legal can wait a day. These cannot.')] },
          { id: 'd1s2c', label: 'Just skim emails alone', time: 0, energy: 0, work: 0, late: 0, trust: { calder: -3 },
            outcome: 'Important legal rules stay buried in unread emails.',
            reply: [line('calder', 'Nobody read the emails. The rules are still buried. We\'ll pay for that.')] }
        ] },
      { id: 'd1s3', type: 'meeting', room: 'meetingRoom', with: ['emery', 'calder', 'peyton', 'wren'],
        title: 'Morning huddle',
        situation: 'Michelle and Raj want to cut some work without breaking the reports.',
        scene: [
          line('emery', 'We need to cut work without breaking the reports. What\'s your idea?'),
          line('calder', 'Team is drowning in five projects. I need your cut list before lunch.'),
          line('you', 'List on time, or a chart ten minutes late.')
        ],
        choices: [
          { id: 'd1s3a', label: 'Give your cut list on time', time: 2, energy: 2, work: 1, late: 0, trust: { emery: 5, calder: 5, wren: 4 },
            outcome: 'Michelle and Raj agree to your cut list straight away.',
            reply: [line('emery', 'Agreed on the spot. This is how to restart.'),
              line('calder', 'List is clean. The team can handle it.')] },
          { id: 'd1s3b', label: 'Join 10 minutes late with a chart', time: 1, energy: 1, work: 1, late: 10, trust: { emery: 2, calder: 2 },
            outcome: 'Your chart shows who passes what to whom, even though you\'re late.',
            reply: [line('emery', 'Late, but the chart helps. Moving on.'),
              line('calder', 'Clearer now. Keep it coming.')] },
          { id: 'd1s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { emery: -4, calder: -4 },
            outcome: 'Your tasks were closed before you got there.',
            reply: [line('emery', 'Closed before you came. I don\'t like surprises.'),
              line('calder', 'I did your items for you. Don\'t make me do it again.')] }
        ] },
      { id: 'd1s4', type: 'task', room: 'openOffice', with: ['wren', 'teagan'],
        title: 'Fix the broken numbers',
        situation: 'The progress screen is showing old data and the bosses check it this afternoon.',
        scene: [
          line('wren', 'The screen shows old data. The bosses will see it this afternoon.'),
          line('teagan', 'I can rebuild it properly, or just fix the main numbers. You call.'),
          line('you', 'Full fix, quick patch, or leave it old.')
        ],
        choices: [
          { id: 'd1s4a', label: 'Rebuild it with Xin Yi and Dinesh', time: 3, energy: 3, work: 5, late: 0, trust: { wren: 8, teagan: 7 },
            outcome: 'The screen now shows live, correct numbers for every project.',
            reply: [line('wren', 'Rebuilt. Live numbers on every project.'),
              line('teagan', 'That\'s what I wanted. The slides are safe.')] },
          { id: 'd1s4b', label: 'Patch the main numbers with Dinesh', time: 2, energy: 2, work: 3, late: 0, trust: { teagan: 6, wren: 4 },
            outcome: 'Dinesh fixes the headline numbers in time for the slides.',
            reply: [line('teagan', 'Main numbers fixed. They match yesterday\'s.')] },
          { id: 'd1s4c', label: 'Leave it as it is', time: 0, energy: 0, work: 0, late: 0, trust: { wren: -3 },
            outcome: 'Old numbers stay on the bosses\' screen.',
            reply: [line('wren', 'Old data on the bosses\' screen? I\'m not keeping quiet.')] }
        ] },
      { id: 'd1s5', type: 'meeting', room: 'boardRoom', with: ['bellamy', 'emery', 'merritt'],
        title: 'The big boss checks your plan',
        situation: 'Datuk Rahman walks into the boardroom to test whether your new plan makes sense.',
        scene: [
          line('bellamy', 'Show me the new plan. If it fails here, it fails the review.'),
          line('merritt', 'I\'ll write down the key message, if the dates make sense.'),
          line('you', 'From the start, straight through. Let Datuk test it.')
        ],
        choices: [
          { id: 'd1s5a', label: 'Walk through the plan from the start', time: 2, energy: 2, work: 1, late: 0, trust: { bellamy: 5, emery: 4, merritt: 4 },
            outcome: 'Datuk nods at your realistic dates and Syafiq notes the key message.',
            reply: [line('bellamy', 'Dates are realistic and it makes sense. This plan can.'),
              line('merritt', 'Noted down. The message is clear.')] },
          { id: 'd1s5b', label: 'Join 10 minutes late with one page', time: 1, energy: 1, work: 1, late: 10, trust: { bellamy: 2, merritt: 3 },
            outcome: 'Your one page goes down well, but Datuk looks at the clock.',
            reply: [line('bellamy', 'Ten minutes late, but the page is good. I noted the time.'),
              line('merritt', 'Got it. The message is still clear.')] },
          { id: 'd1s5c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { bellamy: -5, emery: -4 },
            outcome: 'Michelle had to make up answers because your chair was empty.',
            reply: [line('emery', 'I had to make up your answers. People will notice your empty chair.')] }
        ] },
      { id: 'd1s6', type: 'task', room: 'managerOffice', with: ['emery', 'calder'],
        title: 'Lock the new schedule',
        situation: 'The new schedule must go out before the night team starts.',
        scene: [
          line('emery', 'Night team starts tonight. The schedule must be sent before then.'),
          line('calder', 'All five projects, or at least the first stage. Don\'t overload the team.'),
          line('you', 'Full plan, first stage only, or let it slide.')
        ],
        choices: [
          { id: 'd1s6a', label: 'Set dates for all five projects', time: 4, energy: 4, work: 7, late: 0, trust: { emery: 6, calder: 5 },
            outcome: 'All five projects get clear dates before evening.',
            reply: [line('emery', 'Five dates, fixed and sent. This is a proper restart.'),
              line('calder', 'Every project has a date. The team can plan.')] },
          { id: 'd1s6b', label: 'Lock only the first stage with Raj', time: 2, energy: 2, work: 4, late: 0, trust: { calder: 5, emery: 3 },
            outcome: 'The urgent targets are locked without overloading anyone.',
            reply: [line('calder', 'First stage locked, nobody overloaded.'),
              line('emery', 'First round is secured. Rest can follow.')] },
          { id: 'd1s6c', label: 'Let the dates slide', time: 0, energy: 0, work: 0, late: 0, trust: { emery: -6, calder: -4 },
            outcome: 'The late dates stay unsolved on every board.',
            reply: [line('emery', 'Same old dates, still unsolved? That\'s not a plan.')] }
        ] }
    ] },
    { slots: [
      clockIn(2, 'emery', 'Michelle', 'Government filing deadline today. Extra security at the lobby. How do you clock in?', [
        line('narrator', 'Deadline day. Extra security checks and the lobby queue creeps.'),
        line('you', 'The system closes at six. Cannot be late today.')
      ], [
        { reply: [line('narrator', 'You clear security early and you\'re ready before the huddle.')] },
        { reply: [line('you', 'Security queue is slow. Five minutes behind.'),
          line('emery', 'Thanks for telling. I\'ll keep your seat.')] },
        { reply: [line('narrator', 'You get in at 9:20 without telling anyone.')] }
      ]),
      { id: 'd2s2', type: 'task', room: 'openOffice', with: ['skyler', 'wren'],
        title: 'Check the legal papers',
        situation: 'Today\'s government filing needs the legal terms matched with the data.',
        scene: [
          line('skyler', 'Terms must match the data. One mismatch and they reject it.'),
          line('wren', 'I can check every row, or just the totals. Decide before lunch.'),
          line('you', 'Check everything, check totals, or skip.')
        ],
        choices: [
          { id: 'd2s2a', label: 'Check every line with Aina and Xin Yi', time: 3, energy: 2, work: 5, late: 0, trust: { skyler: 9, wren: 7 },
            outcome: 'Aina signs the legal checklist and Xin Yi locks the matching data.',
            reply: [line('skyler', 'Signed. Terms and data match. We can file.'),
              line('wren', 'Data locked. Nothing changes after this.')] },
          { id: 'd2s2b', label: 'Just check totals with Xin Yi', time: 2, energy: 1, work: 3, late: 0, trust: { wren: 5, skyler: 4 },
            outcome: 'Xin Yi confirms the totals match yesterday\'s.',
            reply: [line('wren', 'Totals match yesterday\'s. Data looks fine.')] },
          { id: 'd2s2c', label: 'Skip the checking', time: 0, energy: 0, work: 0, late: 0, trust: { skyler: -4 },
            outcome: 'Nobody reviews the legal terms sitting in the folder.',
            reply: [line('skyler', 'Nobody checked the terms. That\'s on you, not the system.')] }
        ] },
      { id: 'd2s3', type: 'meeting', room: 'meetingRoom', with: ['calder', 'peyton', 'teagan'],
        title: 'Who\'s doing the daily work?',
        situation: 'Raj worries that the filing is taking everyone away from daily work.',
        scene: [
          line('calder', 'The filing is eating everyone. Split the work properly before lunch.'),
          line('peyton', 'We can split it cleanly if we do it now. The queue is building.'),
          line('you', 'Split it now, or come late with a draft split.')
        ],
        choices: [
          { id: 'd2s3a', label: 'Split the work on time', time: 2, energy: 2, work: 1, late: 0, trust: { calder: 5, peyton: 5, teagan: 5 },
            outcome: 'Kevin and Dinesh share the load nicely and Raj approves.',
            reply: [line('calder', 'Approved. Daily work carries on while the filing gets done.'),
              line('peyton', 'Fair split. Dinesh and I will hold the daily work.')] },
          { id: 'd2s3b', label: 'Join 10 minutes late with a split', time: 1, energy: 1, work: 1, late: 10, trust: { calder: 2, peyton: 3 },
            outcome: 'Your split keeps things moving even though you\'re late.',
            reply: [line('calder', 'Ten minutes late, but your split keeps us moving.'),
              line('peyton', 'The split works. We held on until you came.')] },
          { id: 'd2s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { calder: -5 },
            outcome: 'Raj gave out the work without you and is not happy.',
            reply: [line('calder', 'I reassigned everything without you. "Not happy" is putting it nicely.')] }
        ] },
      { id: 'd2s4', type: 'task', room: 'managerOffice', with: ['emery', 'merritt'],
        title: 'Practice the tough questions',
        situation: 'Michelle and Syafiq want good answers ready before the big boss questions the filing.',
        scene: [
          line('emery', 'Datuk will grill us on the filing today. We need solid answers.'),
          line('merritt', 'Full prep, or just the top three questions. You choose.'),
          line('you', 'Practise now, or walk in with nothing.')
        ],
        choices: [
          { id: 'd2s4a', label: 'Full practice with Michelle and Syafiq', time: 3, energy: 3, work: 5, late: 0, trust: { emery: 7, merritt: 6 },
            outcome: 'Michelle backs every answer and Syafiq polishes the wording.',
            reply: [line('emery', 'Every answer has support. Wording is nice. We\'re ready.'),
              line('merritt', 'Cards are neat. Top three questions covered.')] },
          { id: 'd2s4b', label: 'Prepare three short points with Syafiq', time: 2, energy: 2, work: 3, late: 0, trust: { merritt: 5, emery: 4 },
            outcome: 'Short points cover the three biggest questions.',
            reply: [line('merritt', 'Short and sharp. The three big questions are covered.')] },
          { id: 'd2s4c', label: 'Skip practice', time: 0, energy: 0, work: 0, late: 0, trust: { emery: -3 },
            outcome: 'Michelle walks to the boardroom not sure about your numbers.',
            reply: [line('emery', 'We\'re going in unsure of your numbers, because no practice.')] }
        ] },
      { id: 'd2s5', type: 'meeting', room: 'boardRoom', with: ['bellamy', 'emery', 'skyler'],
        title: 'The big legal review',
        situation: 'Datuk Rahman goes through your government filing in the boardroom.',
        scene: [
          line('bellamy', 'Final check. Defend the filing from the first minute.'),
          line('skyler', 'My notes are ready. The data supports every term I signed.'),
          line('you', 'Lead it now, or join late and back someone up.')
        ],
        choices: [
          { id: 'd2s5a', label: 'Lead it from the very start', time: 2, energy: 2, work: 2, late: 0, trust: { bellamy: 6, emery: 4 },
            rule: { ifTrust: 'skyler', below: 48, then: { bellamy: -8, emery: -4 },
              note: 'Aina suddenly raises a clause nobody checked, and your defence falls apart in front of Datuk.' },
            outcome: 'You take the lead on the legal risk from minute one.',
            reply: [line('bellamy', 'You\'re leading from the start. Explain it simply.'),
              line('emery', 'Dates line up. Your answers hold.')] },
          { id: 'd2s5b', label: 'Join 10 minutes late to back Aina', time: 1, energy: 1, work: 1, late: 10, trust: { bellamy: 2, skyler: 4 },
            outcome: 'Your data backs Aina up nicely once you sit.',
            reply: [line('skyler', 'The data supports my notes. Thanks for sitting in.'),
              line('bellamy', 'Late, but useful support.')] },
          { id: 'd2s5c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { bellamy: -6, emery: -4 },
            outcome: 'Datuk closes the folder coldly as you slip into a back seat.',
            reply: [line('bellamy', '25 minutes late. The folder is already closed. That\'s a bad sign.')] }
        ] },
      { id: 'd2s6', type: 'task', room: 'openOffice', with: ['calder', 'teagan', 'skyler'],
        title: 'Send the government filing',
        situation: 'The government system closes at six sharp. Everything must upload properly.',
        scene: [
          line('skyler', 'System closes at six. Send all, send the main parts, or ask for more time.'),
          line('teagan', 'Whatever we pick, upload properly before six. No grace period.'),
          line('you', 'Everything, main parts now and rest later, or beg for more time.')
        ],
        choices: [
          { id: 'd2s6a', label: 'Upload the complete package', time: 4, energy: 4, work: 8, late: 0, trust: { bellamy: 5, calder: 5, teagan: 4 },
            outcome: 'The receipt prints ten minutes before closing.',
            reply: [line('teagan', 'Receipt printed ten minutes early. Alhamdulillah, done.'),
              line('calder', 'It\'s through. Everyone can breathe.')] },
          { id: 'd2s6b', label: 'Send main parts, rest later', time: 2, energy: 2, work: 4, late: 0, trust: { skyler: 5, calder: 4, teagan: 4 },
            outcome: 'The main forms go through, within the rules.',
            reply: [line('skyler', 'Main parts accepted. The rest is scheduled.')] },
          { id: 'd2s6c', label: 'Ask for a late-filing extension', time: 0, energy: 0, work: 0, late: 0, trust: { bellamy: -7, emery: -5 },
            outcome: 'A formal "we are late" notice lands in Datuk\'s inbox at once.',
            reply: [line('bellamy', 'A late notice in my inbox. That is a failure, on paper.')] }
        ] }
    ] },
    { slots: [
      clockIn(3, 'emery', 'Michelle', 'Town hall day, and the day they decide who stays. The lobby is full of VIPs. How?', [
        line('narrator', 'Town hall day. VIPs fill the lobby and they\'ve been watching you all week.'),
        line('you', 'Everything today gets judged twice. Start clean.')
      ], [
        { reply: [line('narrator', 'You\'re at your desk before the VIPs arrive. Nice.')] },
        { reply: [line('you', 'Lobby full of visitors. Five minutes late.'),
          line('emery', 'Appreciated. You\'re not on the "missing" list.')] },
        { reply: [line('narrator', 'You arrive at 9:20 through the visitor queue. Told nobody.')] }
      ]),
      { id: 'd3s2', type: 'task', room: 'breakRoom', with: ['merritt', 'peyton'],
        title: 'Prepare for staff questions',
        situation: 'Worried staff want honest answers today. Syafiq and Kevin have draft answers.',
        scene: [
          line('merritt', 'People are worried and want the truth. I\'ve drafted some answers.'),
          line('peyton', 'Practise with me, or just shorten the cards. Wing it and everyone will know.'),
          line('you', 'Full practice, quick look, or wing it.')
        ],
        choices: [
          { id: 'd3s2a', label: 'Practise properly with Syafiq and Kevin', time: 3, energy: 2, work: 4, late: 0, trust: { merritt: 7, peyton: 7 },
            outcome: 'Your answers are honest and still hopeful.',
            reply: [line('merritt', 'Honest answers, hopeful, no sugar-coating.'),
              line('peyton', 'Useful points added. Staff will trust this.')] },
          { id: 'd3s2b', label: 'Quick look at the cards with Syafiq', time: 2, energy: 1, work: 3, late: 0, trust: { merritt: 5, peyton: 3 },
            outcome: 'Syafiq trims the hard questions down to three neat cards.',
            reply: [line('merritt', 'Three neat cards. Hard questions trimmed.')] },
          { id: 'd3s2c', label: 'Just wing it', time: 0, energy: 0, work: 0, late: 0, trust: {},
            outcome: 'You save energy while Syafiq packs up the cards alone.',
            reply: [line('narrator', 'You wing it. Syafiq keeps the cards while staff wait for answers.')] }
        ] },
      { id: 'd3s3', type: 'meeting', room: 'meetingRoom', with: ['emery', 'calder', 'wren', 'teagan'],
        title: 'Last checklist huddle',
        situation: 'Michelle and Raj run one last check before the final numbers are signed.',
        scene: [
          line('emery', 'One last check before we sign the numbers. Close your items.'),
          line('calder', 'Every open issue needs a name before lunch. Including yours.'),
          line('you', 'Close them on time, or bring the count late.')
        ],
        choices: [
          { id: 'd3s3a', label: 'Close your items on time', time: 2, energy: 2, work: 1, late: 0, trust: { emery: 5, calder: 5 },
            outcome: 'Every open issue has a name before lunch.',
            reply: [line('emery', 'Every issue has an owner. Clean before noon.'),
              line('calder', 'All tidy. We can sign.')] },
          { id: 'd3s3b', label: 'Join 10 minutes late with the count', time: 1, energy: 1, work: 1, late: 10, trust: { emery: 2, calder: 2 },
            outcome: 'Your count shows exactly what\'s left.',
            reply: [line('calder', 'Ten minutes late, but your count confirms what\'s left.'),
              line('emery', 'Count is clean. We move on.')] },
          { id: 'd3s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { emery: -4, calder: -5 },
            outcome: 'Raj had to close your items without asking you.',
            reply: [line('calder', 'I closed your items without checking with you. Last time.')] }
        ] },
      { id: 'd3s4', type: 'task', room: 'openOffice', with: ['calder', 'wren', 'teagan'],
        title: 'Prove the results',
        situation: 'The review panel needs checked results from the last three days by mid-afternoon.',
        scene: [
          line('wren', 'The panel wants proven numbers by this afternoon. All five projects, or just the main one?'),
          line('teagan', 'I can check all, or just the main project. You choose.'),
          line('you', 'All five, main one only, or leave them unchecked.')
        ],
        choices: [
          { id: 'd3s4a', label: 'Check all five with Xin Yi and Dinesh', time: 3, energy: 3, work: 5, late: 0, trust: { calder: 5, wren: 6, teagan: 6 },
            outcome: 'All five projects show proven improvement.',
            reply: [line('wren', 'All five checked and locked. Gains across the board.'),
              line('teagan', 'All checked. Can print already.')] },
          { id: 'd3s4b', label: 'Check only the main one with Dinesh', time: 2, energy: 2, work: 3, late: 0, trust: { teagan: 5, calder: 4 },
            outcome: 'The main project checks out, with notes on the others.',
            reply: [line('teagan', 'Main project is correct. The others have notes.')] },
          { id: 'd3s4c', label: 'Leave them as drafts', time: 0, energy: 0, work: 0, late: 0, trust: { calder: -4, wren: -3 },
            outcome: '"DRAFT" is still stamped all over the charts.',
            reply: [line('wren', 'Draft on every chart. Unchecked numbers don\'t count.')] }
        ] },
      { id: 'd3s5', type: 'meeting', room: 'boardRoom', with: ['bellamy', 'emery', 'calder', 'merritt'],
        title: 'The town hall',
        situation: 'Datuk hosts the town hall in a packed room before the final decision on who stays.',
        scene: [
          line('bellamy', 'Town hall in five minutes. Your section next. The bosses are watching.'),
          line('merritt', 'Cards ready, questions drafted. Speak on time.'),
          line('you', 'Present on time, join for questions, or arrive at the end.')
        ],
        choices: [
          { id: 'd3s5a', label: 'Present your part on time', time: 2, energy: 2, work: 1, late: 0, trust: { bellamy: 5, emery: 4, calder: 4 },
            outcome: 'All three bosses nod as your part goes smoothly.',
            reply: [line('bellamy', 'Smooth with all three bosses. That\'s what we wanted.'),
              line('merritt', 'The message landed. Staff will calm down.')] },
          { id: 'd3s5b', label: 'Join 10 minutes late for questions', time: 1, energy: 1, work: 1, late: 10, trust: { bellamy: 2, emery: 2 },
            outcome: 'You handle two tough questions nicely once seated.',
            reply: [line('bellamy', 'Ten minutes late, but you handled both questions well.'),
              line('emery', 'Good support. Your part holds.')] },
          { id: 'd3s5c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { bellamy: -6, emery: -4, calder: -3 },
            outcome: 'The town hall ends just as you reach the door.',
            reply: [line('bellamy', 'You reach the door as it ends. It went on without you.')] }
        ] },
      { id: 'd3s6', type: 'task', room: 'directorOffice', with: ['bellamy', 'emery', 'calder'],
        title: 'The final meeting',
        situation: 'Last hour. Datuk, Michelle and Raj are waiting for your final report.',
        scene: [
          line('bellamy', 'Last hour. The closing report is yours. Put it on my desk.'),
          line('emery', 'You can present it with me and Raj if you like. The dates must hold.'),
          line('calder', 'Whatever you submit, make it real. They read every line.'),
          line('you', 'Full report, a shared handover, or a thin memo and run.')
        ],
        choices: [
          { id: 'd3s6a', label: 'Present the full report to Datuk', time: 4, energy: 4, work: 8, late: 0, trust: { bellamy: 7, emery: 4, calder: 4 },
            rule: { ifTrust: 'emery', below: 55, then: { bellamy: -7, calder: -5 },
              note: 'You left Michelle out, so arguments about dates explode in front of Datuk.' },
            outcome: 'You lay out the full report on Datuk\'s desk.',
            reply: [line('you', 'The whole report is on the desk.'),
              line('bellamy', 'Show me. They read every line.')] },
          { id: 'd3s6b', label: 'Present it together with Michelle and Raj', time: 2, energy: 2, work: 5, late: 0, trust: { emery: 5, calder: 5, bellamy: 3 },
            outcome: 'Michelle and Raj back your realistic plan in front of Datuk.',
            reply: [line('emery', 'Step-by-step plan is realistic. Dates can hold.'),
              line('calder', 'Agreed. The team can live with this.')] },
          { id: 'd3s6c', label: 'Drop a thin memo and leave', time: 0, energy: 0, work: 0, late: 0, trust: { bellamy: -8, emery: -5, calder: -5 },
            outcome: 'Dead silence as three bosses read half a page.',
            reply: [line('bellamy', 'Half a page and you left. Your silence is your answer.')] }
        ] }
    ] }
  ]
};
