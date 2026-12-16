// Level 7: Live Incident. Manager + supervisor, four colleagues, five decisions a day including one meeting.

const line = (who, text) => ({ who, text });

const clockIn = (day, bossId, bossName, situation, scene, options) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Morning clock-in',
  situation, scene,
  choices: [
    { id: `d${day}s1a`, label: 'Come in early', time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You check the servers before the morning crowd logs in.', reply: options[0] },
    { id: `d${day}s1b`, label: `Message ${bossName}: "5 minutes late"`, time: 0, energy: 1, work: 0, late: 5, trust: { [bossId]: 3 },
      outcome: `${bossName} replies "ok" in the team chat.`, reply: options[1] },
    { id: `d${day}s1c`, label: 'Reach 20 minutes late', time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'Error alerts are already scrolling on the big screen when you arrive.', reply: options[2] }
  ]
});

export default {
  id: 'level07',
  number: 7,
  title: 'Server Down!',
  summary: 'Five decisions a day while your IT team tries to stop the app from crashing.',
  budgets: { time: 10, energy: 9 },
  workTarget: { intern: 15, freshGraduate: 16, experienced: 17 },
  rooms: ['lobby', 'openOffice', 'meetingRoom', 'managerOffice', 'breakRoom'],
  cast: [
    { id: 'kendall', name: 'Shanti', kind: 'boss', title: 'IT Manager', startTrust: 55, home: 'managerOffice',
      style: 'Cares that the app stays up and customers get told clearly.' },
    { id: 'aris', name: 'Faizal', kind: 'boss', title: 'Shift Supervisor', startTrust: 48, home: 'openOffice',
      style: 'Follows the steps strictly. Protects tired staff from risky quick fixes.' },
    { id: 'sage', name: 'Yi Xuan', kind: 'colleague', title: 'Database Person', startTrust: 36, home: 'openOffice',
      style: 'Very careful with the database. Spots hidden dangers.' },
    { id: 'blair', name: 'Danial', kind: 'colleague', title: 'On-Call Engineer', startTrust: 44, home: 'openOffice',
      style: 'Exhausted from midnight alerts. Remembers who helped.' },
    { id: 'darcy', name: 'Deepa', kind: 'colleague', title: 'Data Analyst', startTrust: 55, home: 'openOffice',
      style: 'Makes charts that show whether a fix really worked.' },
    { id: 'ellis', name: 'Kah Wai', kind: 'colleague', title: 'Release Engineer', startTrust: 62, home: 'openOffice',
      style: 'Always has an undo button ready. Happy to double-check with you.' }
  ],
  days: [
    { slots: [
      clockIn(1, 'aris', 'Faizal', 'Warning lights are yellow on the screen and the lift is slow. How do you arrive?', [
        line('narrator', 'Day one. Yellow warnings on the big screen as the lift opens.'),
        line('aris', 'Peak crowd at noon. I need real numbers before this morning ends.'),
        line('you', 'The screen is yellow already. Here we go.')
      ], [
        [line('narrator', 'You beat the queue and check the servers before the crowd comes.')],
        [line('you', 'Queue at the gate is slow. About five minutes.'),
         line('aris', 'Thanks for telling. Your seat stays warm.')],
        [line('narrator', 'You clock in at 9:20. The screen is already full of alerts.')]
      ]),
      { id: 'd1s2', type: 'task', room: 'openOffice', with: ['sage', 'darcy'],
        title: 'The app keeps getting slower',
        situation: 'The servers eat more memory every hour. Yi Xuan blames the database. Deepa wants charts first.',
        scene: [
          line('sage', 'Memory goes up every hour. I think it\'s the database. Deepa can show the graph.'),
          line('darcy', 'I can pull the numbers now. How deep do we want to dig?'),
          line('you', 'Short morning, and everyone wants answers.')
        ],
        choices: [
          { id: 'd1s2a', label: 'Find the real cause with Yi Xuan and Deepa', time: 3, energy: 2, work: 4, late: 0, trust: { sage: 9, darcy: 5 },
            outcome: 'Yi Xuan finds connections that never close, and Deepa charts it clearly.',
            reply: [line('sage', 'There! Connections opened, never closed. Deepa, draw it out.'),
                    line('darcy', 'The graph is clear. Fix those next.')] },
          { id: 'd1s2b', label: 'Take a quick look with Deepa', time: 2, energy: 1, work: 3, late: 0, trust: { darcy: 7, sage: 4 },
            outcome: 'Deepa marks the two worst pages to fix at noon.',
            reply: [line('darcy', 'Two slowest pages marked. At least we know where to look.'),
                    line('sage', 'Okay to start. I still don\'t trust that database.')] },
          { id: 'd1s2c', label: 'Turn the warnings down', time: 0, energy: 0, work: 0, late: 0, trust: { aris: -4 },
            outcome: 'The screen turns green, but the problem keeps growing behind it.',
            reply: [line('aris', 'Green doesn\'t mean fixed. You only hid the warning.')] }
        ] },
      { id: 'd1s3', type: 'meeting', room: 'meetingRoom', with: ['kendall', 'aris', 'sage', 'blair'],
        title: 'Morning huddle',
        situation: 'Shanti and Faizal want to know your guess on the cause before the noon crowd.',
        scene: [
          line('kendall', 'Crowd comes at noon. I want a short update and a plan before that.'),
          line('aris', 'We only have guesses. Use the findings to focus us.'),
          line('you', 'The graph is on my screen. Everyone\'s waiting.')
        ],
        choices: [
          { id: 'd1s3a', label: 'Present your findings on time', time: 2, energy: 2, work: 1, late: 0, trust: { kendall: 6, aris: 5 },
            outcome: 'Your simple graph gets everyone focused in five minutes.',
            reply: [line('kendall', 'Short and clear. That\'s what we needed.'),
                    line('aris', 'Now we know where to dig.')] },
          { id: 'd1s3b', label: 'Join 10 minutes late with a graph', time: 1, energy: 1, work: 1, late: 10, trust: { kendall: 2, aris: 2 },
            outcome: 'Your graph helps, but Faizal notes you missed the start.',
            reply: [line('kendall', 'The graph helps, though you missed the start.'),
                    line('aris', 'Next time send the graph before you walk in.')] },
          { id: 'd1s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { kendall: -4, aris: -4 },
            outcome: 'Jobs were already given out while your chair was empty.',
            reply: [line('kendall', 'We gave out jobs without you. Please come next time.'),
                    line('aris', 'Your empty chair cost us 25 minutes.')] }
        ] },
      { id: 'd1s4', type: 'task', room: 'breakRoom', with: ['blair', 'ellis'],
        title: 'Poor Danial',
        situation: 'Danial is half dead from midnight alerts. Kah Wai offers to help check the fixes.',
        scene: [
          line('blair', 'The midnight alerts are starting again. I need one quiet hour.'),
          line('ellis', 'I can double-check the fixes with you. We can cut the noise.'),
          line('you', 'Danial looks terrible. There\'s work we can take over.')
        ],
        choices: [
          { id: 'd1s4a', label: 'Take over Danial\'s alerts with Kah Wai', time: 3, energy: 3, work: 5, late: 0, trust: { blair: 8, ellis: 5, aris: 2 },
            outcome: 'Danial finally rests while you and Kah Wai remove the false alarms.',
            reply: [line('blair', 'Thank you so much. Now I can breathe.'),
                    line('ellis', 'Fewer false alarms. Danial gets a break.')] },
          { id: 'd1s4b', label: 'Get Danial\'s tips written down', time: 2, energy: 2, work: 3, late: 0, trust: { blair: 7, ellis: 4 },
            outcome: 'Danial shares two secret commands that save the day later.',
            reply: [line('blair', 'Two rescue commands written down. Much safer now.'),
                    line('ellis', 'The notes are clear. Next shift will be smooth.')] },
          { id: 'd1s4c', label: 'Rest quietly in the corner', time: 0, energy: 0, work: 0, late: 0, trust: {},
            outcome: 'You save energy while Danial handles another wave alone.',
            reply: [line('blair', 'We\'ll handle the next wave ourselves lah.'),
                    line('ellis', 'Okay. The fixes stay as they are.')] }
        ] },
      { id: 'd1s5', type: 'task', room: 'openOffice', with: ['kendall', 'ellis'],
        title: 'Fix it before the night crowd',
        situation: 'The evening crowd is coming and Shanti wants it fixed today.',
        scene: [
          line('kendall', 'Night crowd is coming. I need a fix on tonight.'),
          line('ellis', 'I can test it with you first. The undo button is ready.'),
          line('you', 'Full fix or a safe temporary one. We choose.')
        ],
        choices: [
          { id: 'd1s5a', label: 'Release the full fix', time: 4, energy: 4, work: 7, late: 0, trust: { kendall: 7, ellis: 4 },
            outcome: 'Memory stays flat on all four servers before night shift.',
            reply: [line('kendall', 'All four servers steady before night shift. Well done.'),
                    line('ellis', 'The full fix works.')] },
          { id: 'd1s5b', label: 'Put a temporary limit with Kah Wai', time: 2, energy: 2, work: 4, late: 0, trust: { aris: 5, ellis: 5, kendall: 2 },
            outcome: 'Kah Wai checks the undo steps and the limit buys you the night.',
            reply: [line('ellis', 'Limit is on, undo is ready. We survive the night.'),
                    line('kendall', 'A temporary fix is okay for tonight.')] },
          { id: 'd1s5c', label: 'Leave it for tomorrow', time: 0, energy: 0, work: 0, late: 0, trust: { kendall: -6, aris: -3 },
            outcome: 'The servers run hot all night with no protection.',
            reply: [line('kendall', 'Leaving it is not safe for tonight.'),
                    line('aris', 'The servers will overheat.')] }
        ] }
    ] },
    { slots: [
      clockIn(2, 'kendall', 'Shanti', 'Main database is down and phones are ringing in the lift queue. How do you clock in?', [
        line('narrator', 'Day two. Everyone\'s phone is buzzing: the main database is failing.'),
        line('kendall', 'The main database is stuck. Reduce the load and tell customers before peak.'),
        line('you', 'Queue slow, alerts not waiting.')
      ], [
        [line('narrator', 'You reach early and check the servers before the crowd.')],
        [line('you', 'Five minutes away. Lift queue is jammed.'),
         line('kendall', 'Noted, thanks.')],
        [line('narrator', 'You walk in at 9:20. No warning sent.')]
      ]),
      { id: 'd2s2', type: 'task', room: 'openOffice', with: ['blair', 'aris'],
        title: 'Too much traffic',
        situation: 'Heavy traffic is hammering the stuck database. Faizal and Danial need to act now.',
        scene: [
          line('aris', 'Database is stuck. Switch off the less important features now.'),
          line('blair', 'The payment page is at risk. I can help.'),
          line('you', 'We cut the load, or keep staring at error messages.')
        ],
        choices: [
          { id: 'd2s2a', label: 'Switch off extra features with them', time: 3, energy: 2, work: 5, late: 0, trust: { aris: 7, blair: 8 },
            outcome: 'The load drops by half and customers can still pay.',
            reply: [line('aris', 'Load is half. Payments still working.'),
                    line('blair', 'Now we can breathe.')] },
          { id: 'd2s2b', label: 'Write the customer notice for Shanti', time: 2, energy: 1, work: 3, late: 0, trust: { kendall: 6 },
            outcome: 'Shanti posts your clear notice before the complaints flood in.',
            reply: [line('kendall', 'Clear notice. Fewer angry calls.')] },
          { id: 'd2s2c', label: 'Just watch the error messages', time: 0, energy: 0, work: 0, late: 0, trust: { aris: -4, kendall: -3 },
            outcome: 'Errors keep climbing while you watch them scroll.',
            reply: [line('aris', 'Watching doesn\'t reduce anything. Errors are climbing.'),
                    line('kendall', 'We need action, not watching.')] }
        ] },
      { id: 'd2s3', type: 'meeting', room: 'meetingRoom', with: ['kendall', 'aris', 'sage', 'darcy'],
        title: 'Emergency meeting',
        situation: 'The bosses have 15 minutes to decide: switch to the backup database, or limp along.',
        scene: [
          line('kendall', 'Fifteen minutes: switch to the backup, or limp along?'),
          line('aris', 'I need to see how far behind the backup is before we decide.'),
          line('you', 'Meeting is on. Lead it, or join late.')
        ],
        choices: [
          { id: 'd2s3a', label: 'Lead it with the backup numbers', time: 2, energy: 2, work: 1, late: 0, trust: { kendall: 6, aris: 5, darcy: 4 },
            outcome: 'Your clear numbers kill three wrong theories at once.',
            reply: [line('kendall', 'The numbers settle it. No more guessing.'),
                    line('aris', 'Clear numbers. Back on track.')] },
          { id: 'd2s3b', label: 'Join 10 minutes late with a checklist', time: 1, energy: 1, work: 1, late: 10, trust: { aris: 3, kendall: 2 },
            outcome: 'Your checklist fits nicely into the plan even though you\'re late.',
            reply: [line('aris', 'The checklist is useful. Thanks for bringing it.'),
                    line('kendall', 'Come earlier next time. Still helpful lah.')] },
          { id: 'd2s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { kendall: -5, aris: -4 },
            outcome: 'The meeting is over and Shanti looks very unhappy.',
            reply: [line('kendall', 'We ended without you. I expected better.'),
                    line('aris', 'Twenty-five minutes we cannot get back.')] }
        ] },
      { id: 'd2s4', type: 'task', room: 'openOffice', with: ['sage', 'ellis'],
        title: 'Test before switching',
        situation: 'Switching to the backup without testing could damage recent orders.',
        scene: [
          line('sage', 'Switch to the backup blindly and recent orders can get damaged.'),
          line('ellis', 'I can save a copy first. But we should do a test run.'),
          line('you', 'Skip the test, or spend the energy and be safe.')
        ],
        choices: [
          { id: 'd2s4a', label: 'Do a test run with Yi Xuan and Kah Wai', time: 3, energy: 3, work: 5, late: 0, trust: { sage: 9, ellis: 4 },
            outcome: 'Yi Xuan catches a problem in the test that would have broken the real switch.',
            reply: [line('sage', 'Found a gap in the test. Lucky we didn\'t do it live.'),
                    line('ellis', 'Checked. Safe to go.')] },
          { id: 'd2s4b', label: 'Save a backup copy with Kah Wai', time: 2, energy: 2, work: 3, late: 0, trust: { ellis: 6, sage: 4 },
            outcome: 'Kah Wai makes sure the copy is good in case the switch fails.',
            reply: [line('ellis', 'Copy is good. If it fails, we can go back.'),
                    line('sage', 'Good. I\'ll still keep an eye out.')] },
          { id: 'd2s4c', label: 'Skip testing to save energy', time: 0, energy: 0, work: 0, late: 0, trust: { sage: -3 },
            outcome: 'The backup database is still untested with the switch coming.',
            reply: [line('sage', 'Not tested, not safe. That\'s a big risk.')] }
        ] },
      { id: 'd2s5', type: 'task', room: 'managerOffice', with: ['kendall', 'aris', 'sage'],
        title: 'The big switch',
        situation: '30 minutes before you break your promise to customers. Shanti needs the app back.',
        scene: [
          line('kendall', '30 minutes left. The app must be back.'),
          line('aris', 'If the data is out of step, the fix can fail. Check it.'),
          line('sage', 'I\'ll check the data if you ask me.'),
          line('you', 'Full switch, view-only mode, or call the vendor.')
        ],
        choices: [
          { id: 'd2s5a', label: 'Switch everything to the backup', time: 4, energy: 4, work: 8, late: 0, trust: { kendall: 8, aris: 4 },
            rule: { ifTrust: 'sage', below: 48, then: { kendall: -6, aris: -4 },
              note: 'Without Yi Xuan\'s check, a wrong record number stops new orders in the middle of your switch.' },
            outcome: 'You move everyone to the backup database and the emergency ends.',
            reply: [line('kendall', 'Switched. Emergency over.'),
                    line('aris', 'The switch is done.')] },
          { id: 'd2s5b', label: 'Put the app in view-only mode', time: 2, energy: 2, work: 4, late: 0, trust: { aris: 6, sage: 5, kendall: 2 },
            outcome: 'No data is lost and Faizal supports your careful call.',
            reply: [line('aris', 'View-only holds. Data is safe.'),
                    line('sage', 'View-only is the careful choice.')] },
          { id: 'd2s5c', label: 'Just call the vendor and wait', time: 0, energy: 0, work: 0, late: 0, trust: { kendall: -7, aris: -4 },
            outcome: 'Time runs out while you wait in the vendor\'s queue.',
            reply: [line('kendall', 'Time\'s up. We\'re still a ticket in their queue.'),
                    line('aris', 'That\'s not fixing it. That\'s passing it on.')] }
        ] }
    ] },
    { slots: [
      clockIn(3, 'aris', 'Faizal', 'All quiet today. Time to write up what happened, and the lift is slow. How do you start?', [
        line('narrator', 'Day three. Screens are quiet. Today we write up the whole mess.'),
        line('aris', 'Today\'s the review. I want a clear timeline and real next steps.'),
        line('you', 'Slow queue, long day.')
      ], [
        [line('narrator', 'You clock in on time, tired, and open your notes.')],
        [line('you', 'Five minutes out. Lift queue.'),
         line('aris', 'Noted, thanks.')],
        [line('narrator', 'You arrive at 9:20. Nobody was told.')]
      ]),
      { id: 'd3s2', type: 'task', room: 'openOffice', with: ['darcy', 'blair'],
        title: 'Piece together what happened',
        situation: 'To write the report, someone must match the alert times with the traffic graphs.',
        scene: [
          line('blair', 'The alert times are messy. Miss 20 minutes and the report makes no sense.'),
          line('darcy', 'I can match the graph. We need exact times.'),
          line('you', 'How much of the gap do we fill?')
        ],
        choices: [
          { id: 'd3s2a', label: 'Rebuild it minute by minute together', time: 3, energy: 2, work: 5, late: 0, trust: { blair: 7, darcy: 6 },
            outcome: 'Every alert and change lines up on one clear chart.',
            reply: [line('blair', 'Every alert matches now. The story is complete.'),
                    line('darcy', 'The chart is ready for the report.')] },
          { id: 'd3s2b', label: 'Pull the summary numbers with Deepa', time: 2, energy: 1, work: 3, late: 0, trust: { darcy: 6 },
            outcome: 'Deepa gives you the main numbers on how long it was down.',
            reply: [line('darcy', 'Summary numbers done. We know how bad it was.'),
                    line('blair', 'Enough for the bosses.')] },
          { id: 'd3s2c', label: 'Leave the gaps empty', time: 0, energy: 0, work: 0, late: 0, trust: { aris: -3 },
            outcome: 'Twenty important minutes are still a mystery.',
            reply: [line('aris', '20 minutes unexplained? Cannot submit that.')] }
        ] },
      { id: 'd3s3', type: 'meeting', room: 'meetingRoom', with: ['kendall', 'aris', 'blair', 'ellis'],
        title: 'No-blame review',
        situation: 'The team meets to agree on the cause and how to stop it happening again.',
        scene: [
          line('kendall', 'We need the cause and the prevention before the weekly meeting.'),
          line('aris', 'No blaming. Every action needs a name and a date.'),
          line('you', 'I know the chain of events. I need to explain it properly.')
        ],
        choices: [
          { id: 'd3s3a', label: 'Explain it from the start', time: 2, energy: 2, work: 1, late: 0, trust: { kendall: 6, aris: 6 },
            outcome: 'Your calm explanation keeps everyone on fixing, not blaming.',
            reply: [line('kendall', 'Fair and factual. Keeps us focused.'),
                    line('aris', 'This is the attitude we need.')] },
          { id: 'd3s3b', label: 'Join 10 minutes late with a to-do list', time: 1, energy: 1, work: 1, late: 10, trust: { kendall: 2, aris: 3 },
            outcome: 'Your to-do list goes down well once you sit.',
            reply: [line('kendall', 'Good list. Come on time next round.'),
                    line('aris', 'Useful, even though you\'re late.')] },
          { id: 'd3s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { kendall: -4, aris: -5 },
            outcome: 'Jobs were assigned without you and Faizal frowns.',
            reply: [line('kendall', 'We picked owners without you. Not the plan.'),
                    line('aris', 'Your empty chair made this longer.')] }
        ] },
      { id: 'd3s4', type: 'task', room: 'breakRoom', with: ['ellis', 'sage'],
        title: 'Stop it happening again',
        situation: 'Kah Wai and Yi Xuan are planning an automatic check over teh tarik.',
        scene: [
          line('ellis', 'An automatic check can stop the next bad change.'),
          line('sage', 'I can draft the rules. Sit with me and we code it.'),
          line('you', 'Build it now, or write it down for later?')
        ],
        choices: [
          { id: 'd3s4a', label: 'Build the automatic check together', time: 3, energy: 3, work: 5, late: 0, trust: { ellis: 5, sage: 6 },
            outcome: 'Your check now blocks the same mistake before it goes live.',
            reply: [line('ellis', 'It blocks the bad code automatically.'),
                    line('sage', 'The rule is on. Next time it gets caught.')] },
          { id: 'd3s4b', label: 'Write it down for next month', time: 2, energy: 2, work: 3, late: 0, trust: { ellis: 6, aris: 3 },
            outcome: 'The job is written clearly and waiting in the to-do list.',
            reply: [line('ellis', 'Written up and ready for next round.'),
                    line('aris', 'Good. It\'s on the list.')] },
          { id: 'd3s4c', label: 'Don\'t bother', time: 0, energy: 0, work: 0, late: 0, trust: {},
            outcome: 'Checking stays manual for another week.',
            reply: [line('ellis', 'Still manual for another week.'),
                    line('sage', 'Okay. We leave it.')] }
        ] },
      { id: 'd3s5', type: 'task', room: 'managerOffice', with: ['kendall', 'aris'],
        title: 'The final report',
        situation: 'Shanti needs the final report and action plan before the weekly meeting.',
        scene: [
          line('kendall', 'Weekly meeting is next. I need the final report.'),
          line('aris', 'Put names on the actions. Don\'t just paste the chat.'),
          line('you', 'Full report, short list, or chat dump. Choose.')
        ],
        choices: [
          { id: 'd3s5a', label: 'Send the full report with the proof', time: 4, energy: 4, work: 8, late: 0, trust: { kendall: 8, aris: 6 },
            outcome: 'The bosses praise your thorough report and the new safety check.',
            reply: [line('kendall', 'Full report, fix proven. Excellent.'),
                    line('aris', 'Safety checks are live. Bosses have a clear plan.')] },
          { id: 'd3s5b', label: 'Send a short action list', time: 2, energy: 2, work: 5, late: 0, trust: { kendall: 4, aris: 5 },
            rule: { ifTrust: 'blair', below: 50, then: { aris: -5 },
              note: 'Danial never saw your list, so Faizal spots straight away that staff burnout is missing.' },
            outcome: 'You send a short list of follow-ups.',
            reply: [line('kendall', 'Short list sent.'),
                    line('aris', 'The action list is ready.')] },
          { id: 'd3s5c', label: 'Paste the whole chat history', time: 0, energy: 0, work: 0, late: 0, trust: { kendall: -7, aris: -5 },
            outcome: 'The raw chat leaves the bosses more confused than before.',
            reply: [line('kendall', 'More questions than answers.'),
                    line('aris', 'This is not a report lah.')] }
        ] }
    ] }
  ]
};
