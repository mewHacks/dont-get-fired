// Level 10: The Review Gauntlet. Director + manager + supervisor, five colleagues, six decisions a day including two meetings.
// Each slot has a `scene` (dialogue before the choice) and each choice a `reply` (dialogue after it).

const line = (who, text) => ({ who, text });

// Same costs every morning; the story and the wording change per day.
const clockIn = (day, bossId, bossName, situation, scene, options) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Lobby clock-in',
  situation, scene,
  choices: [
    { id: `d${day}s1a`, label: 'Arrive early', time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You step into the turnaround war room before the floor lights finish coming on.', reply: options[0].reply },
    { id: `d${day}s1b`, label: `Notify ${bossName} of a 5-minute delay`, time: 0, energy: 1, work: 0, late: 5, trust: { [bossId]: 3 },
      outcome: `${bossName} logs your notice and keeps morning stand-up prep moving.`, reply: options[1].reply },
    { id: `d${day}s1c`, label: 'Clock in 20 minutes late', time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'Workstream boards are already covered in fresh red flags when you sit down.', reply: options[2].reply }
  ]
});

export default {
  id: 'level10',
  number: 10,
  title: 'The Review Gauntlet',
  summary: 'Six decisions a day across all seven rooms to rescue a flagship turnaround before the annual retention panel.',
  budgets: { time: 12, energy: 10 },
  workTarget: { intern: 15, freshGraduate: 18, experienced: 19 },
  rooms: ['lobby', 'openOffice', 'meetingRoom', 'managerOffice', 'breakRoom', 'boardRoom', 'directorOffice'],
  cast: [
    { id: 'bellamy', name: 'Bellamy', kind: 'boss', title: 'Executive Director', startTrust: 50, home: 'directorOffice',
      style: 'Judges strategic clarity, regulatory exposure and whether leadership tiers agree.' },
    { id: 'emery', name: 'Emery', kind: 'boss', title: 'Programme Manager', startTrust: 50, home: 'managerOffice',
      style: 'Owns cross-workstream milestones and expects zero surprises at executive reviews.' },
    { id: 'calder', name: 'Calder', kind: 'boss', title: 'Delivery Supervisor', startTrust: 44, home: 'openOffice',
      style: 'Tracks daily burn-down on the floor and shields specialists from scope creep.' },
    { id: 'skyler', name: 'Skyler', kind: 'colleague', title: 'Regulatory Counsel', startTrust: 35, home: 'openOffice',
      style: 'Strict statutory reviewer whose clearance makes or breaks external filings.' },
    { id: 'peyton', name: 'Peyton', kind: 'colleague', title: 'Workstream Lead', startTrust: 52, home: 'openOffice',
      style: 'Coordinates dependencies across units and trades practical scheduling help.' },
    { id: 'wren', name: 'Wren', kind: 'colleague', title: 'Data Architect', startTrust: 46, home: 'openOffice',
      style: 'Owns reporting pipelines and validates turnaround KPIs.' },
    { id: 'merritt', name: 'Merritt', kind: 'colleague', title: 'Comms Planner', startTrust: 58, home: 'openOffice',
      style: 'Crafts town-hall messaging and helps calm nervous stakeholders.' },
    { id: 'teagan', name: 'Teagan', kind: 'colleague', title: 'Operations Analyst', startTrust: 50, home: 'openOffice',
      style: 'Fast crunch partner for afternoon delivery pushes.' }
  ],
  days: [
    { slots: [
      clockIn(1, 'calder', 'Calder', 'Five slipping workstreams flash amber on reception screens as lifts jam downstairs. How do you arrive?', [
        line('narrator', 'Day one of the gauntlet. Lifts jam the lobby and amber flags blink across the reception screens.'),
        line('you', 'Three weeks behind and a retention panel counting down. Today needs a head start.')
      ], [
        { reply: [line('narrator', 'You reach the war room early and claim a clean desk before the floor lights finish coming on.')] },
        { reply: [line('you', 'Lifts are jammed. I will be about five minutes.'),
          line('calder', 'Noted. I will keep your slot on the board clear.')] },
        { reply: [line('narrator', 'You sign in twenty minutes late. The boards are already covered in fresh red flags.')] }
      ]),
      { id: 'd1s2', type: 'task', room: 'breakRoom', with: ['skyler', 'peyton'],
        title: 'Statutory scope pre-check',
        situation: 'The flagship programme is three weeks behind. Skyler flags statutory clauses while Peyton maps critical dependencies.',
        scene: [
          line('skyler', 'The flagship is three weeks behind. I have statutory clauses that cannot be missed.'),
          line('peyton', 'And I have dependencies across five units. Skip either and the schedule lies.'),
          line('you', 'So the clauses or the critical path. Which do we check first?')
        ],
        choices: [
          { id: 'd1s2a', label: 'Review statutory constraints with Skyler and Peyton', time: 3, energy: 2, work: 4, late: 0, trust: { skyler: 9, peyton: 6 },
            outcome: 'Skyler marks three non-negotiable clauses before you touch the schedule.',
            reply: [line('skyler', 'Good. Three clauses marked, none negotiable. Now we build around them.'),
              line('peyton', 'And I will map the slips so nothing lands on a locked clause.')] },
          { id: 'd1s2b', label: 'Map critical path slips with Peyton', time: 2, energy: 1, work: 3, late: 0, trust: { peyton: 6, skyler: 4 },
            outcome: 'Peyton isolates the two upstream bottlenecks stalling delivery.',
            reply: [line('peyton', 'There. Two upstream bottlenecks. Everything else waits on one of them.'),
              line('skyler', 'The clauses can wait a day. The bottlenecks cannot.')] },
          { id: 'd1s2c', label: 'Skim overnight emails alone', time: 0, energy: 0, work: 0, late: 0, trust: { calder: -3 },
            outcome: 'Hidden statutory constraints stay buried in unread threads.',
            reply: [line('calder', 'The threads went unread. The clauses stay buried. That costs us.')] }
        ] },
      { id: 'd1s3', type: 'meeting', room: 'meetingRoom', with: ['emery', 'calder', 'peyton', 'wren'],
        title: 'Operational burn-down stand-up',
        situation: 'Emery and Calder convene morning stand-up to cut scope without breaking KPI pipelines.',
        scene: [
          line('emery', 'Stand-up. We cut scope without breaking the KPI pipelines. Present it now.'),
          line('calder', 'The floor is burning down five streams. I need your cut list before noon.'),
          line('you', 'Phased cuts on time, or the chart ten minutes late. A trade.')
        ],
        choices: [
          { id: 'd1s3a', label: 'Present phased scope cuts on time', time: 2, energy: 2, work: 1, late: 0, trust: { emery: 5, calder: 5, wren: 4 },
            outcome: 'Emery and Calder endorse your phased cut list on the spot.',
            reply: [line('emery', 'Phased cuts endorsed, on the spot. This is how a reset is done.'),
              line('calder', 'List is clean. The floor can work it.')] },
          { id: 'd1s3b', label: 'Join 10 minutes late with dependency chart', time: 1, energy: 1, work: 1, late: 10, trust: { emery: 2, calder: 2 },
            outcome: 'Your dependency chart clarifies handoffs despite the late start.',
            reply: [line('emery', 'Late, but the dependency chart does its job. We move on.'),
              line('calder', 'Handoffs are clearer now. Keep it coming.')] },
          { id: 'd1s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { emery: -4, calder: -4 },
            outcome: 'Workstream targets closed before you reached the room.',
            reply: [line('emery', 'Targets closed before you arrived. That is a surprise I did not want.'),
              line('calder', 'I closed your items for you. Do not make me do it again.')] }
        ] },
      { id: 'd1s4', type: 'task', room: 'openOffice', with: ['wren', 'teagan'],
        title: 'KPI baseline rebuild',
        situation: 'Turnaround metrics are pulling from stale tables ahead of afternoon charter review.',
        scene: [
          line('wren', 'The metrics pull from stale tables. The charter review will show it.'),
          line('teagan', 'I can rebuild the pipeline or patch the headline counters. Your call.'),
          line('you', 'Full rebuild, quick patch, or leave the stale feed running.')
        ],
        choices: [
          { id: 'd1s4a', label: 'Rebuild KPI pipeline with Wren and Teagan', time: 3, energy: 3, work: 5, late: 0, trust: { wren: 8, teagan: 7 },
            outcome: 'Live turnaround metrics stream cleanly across every workstream tile.',
            reply: [line('wren', 'Pipeline rebuilt. Live tiles on every stream now.'),
              line('teagan', 'That is the feed I wanted. The slides are safe.')] },
          { id: 'd1s4b', label: 'Patch headline counters with Teagan', time: 2, energy: 2, work: 3, late: 0, trust: { teagan: 6, wren: 4 },
            outcome: 'Teagan reconciles top-level figures in time for afternoon slides.',
            reply: [line('teagan', 'Headline counters reconciled. The top figures match yesterday.')] },
          { id: 'd1s4c', label: 'Leave stale dashboard running', time: 0, energy: 0, work: 0, late: 0, trust: { wren: -3 },
            outcome: 'Outdated numbers linger on the executive feed.',
            reply: [line('wren', 'Stale tables stay on the executive feed. I will not sign off quietly.')] }
        ] },
      { id: 'd1s5', type: 'meeting', room: 'boardRoom', with: ['bellamy', 'emery', 'merritt'],
        title: 'Charter reset review',
        situation: 'Director Bellamy steps into the boardroom to test whether the reset charter holds water.',
        scene: [
          line('bellamy', 'Walk me through the reset charter. If it does not hold here, it will not hold before the panel.'),
          line('merritt', 'I am ready to capture clear messaging, if the milestones hold up.'),
          line('you', 'From kickoff, straight through. Let Bellamy test it.')
        ],
        choices: [
          { id: 'd1s5a', label: 'Walk through reset charter from kickoff', time: 2, energy: 2, work: 1, late: 0, trust: { bellamy: 5, emery: 4, merritt: 4 },
            outcome: 'Bellamy nods at the tight milestones and Merritt captures clear messaging.',
            reply: [line('bellamy', 'Milestones are tight and coherent. This charter holds.'),
              line('merritt', 'Captured. The messaging is clear and ready to run.')] },
          { id: 'd1s5b', label: 'Join 10 minutes late with one-page brief', time: 1, energy: 1, work: 1, late: 10, trust: { bellamy: 2, merritt: 3 },
            outcome: 'Your concise brief lands well, though Bellamy glances at the clock.',
            reply: [line('bellamy', 'Ten minutes late, but the brief lands. I will note the clock.'),
              line('merritt', 'The brief is captured. Messaging stays clear.')] },
          { id: 'd1s5c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { bellamy: -5, emery: -4 },
            outcome: 'Emery had to improvise answers while your chair stayed empty.',
            reply: [line('emery', 'I had to improvise your answers. Your chair stayed empty. That will show.')] }
        ] },
      { id: 'd1s6', type: 'task', room: 'managerOffice', with: ['emery', 'calder'],
        title: 'Re-baselined roadmap lock',
        situation: 'Emery and Calder need the locked recovery roadmap circulated before night builds start.',
        scene: [
          line('emery', 'Night builds start tonight. The recovery roadmap locks and circulates before then.'),
          line('calder', 'All five streams, or at least phase one. The floor cannot carry an overloaded plan.'),
          line('you', 'Full roadmap, phase one lock, or the slip rolls forward.')
        ],
        choices: [
          { id: 'd1s6a', label: 'Deliver complete five-stream recovery roadmap', time: 4, energy: 4, work: 7, late: 0, trust: { emery: 6, calder: 5 },
            outcome: 'All five workstreams receive clear recovery dates before evening.',
            reply: [line('emery', 'Five recovery dates, locked and circulating. This is what a reset looks like.'),
              line('calder', 'Every stream has a date. The floor can plan around it.')] },
          { id: 'd1s6b', label: 'Lock Phase 1 milestones with Calder', time: 2, energy: 2, work: 4, late: 0, trust: { calder: 5, emery: 3 },
            outcome: 'Immediate sprint targets lock cleanly without overloading the floor.',
            reply: [line('calder', 'Phase one targets locked clean. No overload on the floor.'),
              line('emery', 'Sprint one is secured. The rest can follow.')] },
          { id: 'd1s6c', label: 'Roll schedule slip forward unchanged', time: 0, energy: 0, work: 0, late: 0, trust: { emery: -6, calder: -4 },
            outcome: 'Slipping dates stay unresolved across every workstream board.',
            reply: [line('emery', 'The slip rolls forward unchanged. Unresolved dates everywhere. That is not a plan.')] }
        ] }
    ] },
    { slots: [
      clockIn(2, 'emery', 'Emery', 'Statutory filing deadline day brings extra security checks across the lobby. How do you clock in?', [
        line('narrator', 'Filing deadline day. Security runs extra checks and the lobby queue creeps toward the gate.'),
        line('you', 'The portal locks at six. I will not be late on a deadline day.')
      ], [
        { reply: [line('narrator', 'You pass security early and stand at the war room desk before stand-up begins.')] },
        { reply: [line('you', 'Security queue is slow. I will be five minutes behind.'),
          line('emery', 'Thanks for the warning. I will hold your seat on the stand-up list.')] },
        { reply: [line('narrator', 'You get through the queue at 9:20, with no word sent to anyone.')] }
      ]),
      { id: 'd2s2', type: 'task', room: 'openOffice', with: ['skyler', 'wren'],
        title: 'Statutory annex verification',
        situation: 'Today\'s regulatory filing requires signed legal clauses matched against Wren\'s data annex.',
        scene: [
          line('skyler', 'Today\'s filing needs signed clauses matched against Wren\'s annex. A mismatch stops the submission.'),
          line('wren', 'I can run every row, or just checksum the tables. Your call before midday.'),
          line('you', 'Every clause and row, quick checksums, or skip the pre-audit.')
        ],
        choices: [
          { id: 'd2s2a', label: 'Verify every clause and annex row with Skyler and Wren', time: 3, energy: 2, work: 5, late: 0, trust: { skyler: 9, wren: 7 },
            outcome: 'Skyler signs the statutory checklist and Wren locks matching annex hashes.',
            reply: [line('skyler', 'Checklist signed. Clauses and annex rows match. The filing can go.'),
              line('wren', 'Hashes locked. Nothing drifts after this.')] },
          { id: 'd2s2b', label: 'Run quick data checksums with Wren', time: 2, energy: 1, work: 3, late: 0, trust: { wren: 5, skyler: 4 },
            outcome: 'Wren confirms table totals match yesterday\'s snapshot.',
            reply: [line('wren', 'Checksums match yesterday\'s snapshot. The tables are clean.')] },
          { id: 'd2s2c', label: 'Skip pre-audit before midday', time: 0, energy: 0, work: 0, late: 0, trust: { skyler: -4 },
            outcome: 'Legal clauses sit unreviewed in the staging folder.',
            reply: [line('skyler', 'The clauses sit unreviewed in staging. That is on you, not the filing.')] }
        ] },
      { id: 'd2s3', type: 'meeting', room: 'meetingRoom', with: ['calder', 'peyton', 'teagan'],
        title: 'Midday delivery checkpoint',
        situation: 'Calder checks whether filing prep is starving live turnaround tasks across the floor.',
        scene: [
          line('calder', 'Filing prep is eating the floor. I need assignments balanced before lunch.'),
          line('peyton', 'Coverage can split cleanly, if we do it now. The queue is forming.'),
          line('you', 'Balance now, or arrive late with the split already drafted.')
        ],
        choices: [
          { id: 'd2s3a', label: 'Balance floor assignments on time', time: 2, energy: 2, work: 1, late: 0, trust: { calder: 5, peyton: 5, teagan: 5 },
            outcome: 'Peyton and Teagan split coverage cleanly and Calder approves.',
            reply: [line('calder', 'Coverage split approved. The floor keeps moving while the filing works.'),
              line('peyton', 'Split is clean. Teagan and I will hold the queue.')] },
          { id: 'd2s3b', label: 'Join 10 minutes late with queue split', time: 1, energy: 1, work: 1, late: 10, trust: { calder: 2, peyton: 3 },
            outcome: 'Your queue split keeps delivery moving despite the late entry.',
            reply: [line('calder', 'Ten minutes late, but the queue split keeps delivery moving.'),
              line('peyton', 'The split holds. We carried it until you joined.')] },
          { id: 'd2s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { calder: -5 },
            outcome: 'Calder reassigned tasks without you and looks displeased.',
            reply: [line('calder', 'I reassigned everything without you. Displeased is an understatement.')] }
        ] },
      { id: 'd2s4', type: 'task', room: 'managerOffice', with: ['emery', 'merritt'],
        title: 'Executive Q&A dry-run',
        situation: 'Emery and Merritt want sharp answers prepared before Bellamy grills the regulatory pack.',
        scene: [
          line('emery', 'Bellamy will grill the regulatory pack today. We need sharp answers before the summit.'),
          line('merritt', 'Full brief, or crisp bullets on the top three questions. Your call.'),
          line('you', 'Dry run now, or walk in without prep.')
        ],
        choices: [
          { id: 'd2s4a', label: 'Align full Q&A brief with Emery and Merritt', time: 3, energy: 3, work: 5, late: 0, trust: { emery: 7, merritt: 6 },
            outcome: 'Emery backs every answer and Merritt polishes risk phrasing.',
            reply: [line('emery', 'Every answer backed. Risk phrasing polished. That is summit-ready.'),
              line('merritt', 'Cards are crisp. The top three questions are covered.')] },
          { id: 'd2s4b', label: 'Draft bullet talking points with Merritt', time: 2, energy: 2, work: 3, late: 0, trust: { merritt: 5, emery: 4 },
            outcome: 'Crisp bullet points cover the top three regulatory questions.',
            reply: [line('merritt', 'Bullets are crisp. The top three regulatory questions are covered.')] },
          { id: 'd2s4c', label: 'Skip dry-run before the summit', time: 0, energy: 0, work: 0, late: 0, trust: { emery: -3 },
            outcome: 'Emery walks toward the boardroom unsure of your numbers.',
            reply: [line('emery', 'We walk in unsure of your numbers. That is a dry run skipped.')] }
        ] },
      { id: 'd2s5', type: 'meeting', room: 'boardRoom', with: ['bellamy', 'emery', 'skyler'],
        title: 'Regulatory summit review',
        situation: 'Bellamy leads final executive scrutiny of the statutory filing in the boardroom.',
        scene: [
          line('bellamy', 'Final scrutiny. Defend the statutory filing from the first minute.'),
          line('skyler', 'My notes are ready. The annex backs every clause I signed.'),
          line('you', 'Take point now, or join late behind the notes.')
        ],
        choices: [
          { id: 'd2s5a', label: 'Lead statutory filing defence from the start', time: 2, energy: 2, work: 2, late: 0, trust: { bellamy: 6, emery: 4 },
            rule: { ifTrust: 'skyler', below: 48, then: { bellamy: -8, emery: -4 },
              note: 'Skyler flags an unvetted statutory sub-clause mid-session, derailing your defence before Bellamy.' },
            outcome: 'You take point on regulatory exposure from the opening minute.',
            reply: [line('bellamy', 'You take point from the opening minute. Lay it out plainly.'),
              line('emery', 'Milestones line up. The defence holds.')] },
          { id: 'd2s5b', label: 'Join 10 minutes late supporting Skyler\'s notes', time: 1, energy: 1, work: 1, late: 10, trust: { bellamy: 2, skyler: 4 },
            outcome: 'Your data annex backs up Skyler cleanly once you sit down.',
            reply: [line('skyler', 'The annex backs my notes. Thank you for sitting down with them.'),
              line('bellamy', 'Late start, clean support. The annex lands.')] },
          { id: 'd2s5c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { bellamy: -6, emery: -4 },
            outcome: 'Bellamy closes the folder coldly as you slip into a back chair.',
            reply: [line('bellamy', 'Twenty-five minutes late. The folder closes without you. That ends coldly.')] }
        ] },
      { id: 'd2s6', type: 'task', room: 'openOffice', with: ['calder', 'teagan', 'skyler'],
        title: 'Statutory filing submission',
        situation: 'The regulator portal locks at six sharp and final schedules must upload clean.',
        scene: [
          line('skyler', 'The portal locks at six sharp. Certified package, core disclosures, or a late window.'),
          line('teagan', 'Whatever we choose, it uploads clean before six. No grace after that.'),
          line('you', 'Full certified package, core filings with an addendum, or beg for a window.')
        ],
        choices: [
          { id: 'd2s6a', label: 'Submit complete certified regulatory package', time: 4, energy: 4, work: 8, late: 0, trust: { bellamy: 5, calder: 5, teagan: 4 },
            outcome: 'Confirmation receipts print ten minutes ahead of portal lock.',
            reply: [line('teagan', 'Receipts print ten minutes early. Clean upload before lock.'),
              line('calder', 'Package is through. The floor can breathe.')] },
          { id: 'd2s6b', label: 'File core disclosures with scheduled addendum', time: 2, energy: 2, work: 4, late: 0, trust: { skyler: 5, calder: 4, teagan: 4 },
            outcome: 'Core statutory forms clear cleanly within portal rules.',
            reply: [line('skyler', 'Core disclosures clear within portal rules. The addendum is scheduled.')] },
          { id: 'd2s6c', label: 'Request an emergency late-filing window', time: 0, energy: 0, work: 0, late: 0, trust: { bellamy: -7, emery: -5 },
            outcome: 'A formal late-filing notice hits Bellamy\'s inbox immediately.',
            reply: [line('bellamy', 'A late-filing notice hits my inbox. Immediately. That is a formal failure.')] }
        ] }
    ] },
    { slots: [
      clockIn(3, 'emery', 'Emery', 'Annual town hall and retention panel day fills the lobby with visiting leadership. How do you start?', [
        line('narrator', 'Town hall day. Visiting leadership fills the lobby and the retention panel waits all week.'),
        line('you', 'Everything I do today gets read twice. Start it clean.')
      ], [
        { reply: [line('narrator', 'You are at your desk before the visiting tiers arrive. A clean start.')] },
        { reply: [line('you', 'Lobby is packed with visitors. Five minute delay.'),
          line('emery', 'Appreciated. Your name stays off the missed list.')] },
        { reply: [line('narrator', 'You arrive at 9:20 through the visitor queue, having told nobody.')] }
      ]),
      { id: 'd3s2', type: 'task', room: 'breakRoom', with: ['merritt', 'peyton'],
        title: 'Town-hall Q&A prep',
        situation: 'Anxious teams across five units want honest turnaround answers today. Merritt and Peyton have draft cards.',
        scene: [
          line('merritt', 'Anxious teams want honest turnaround answers today. I have draft cards.'),
          line('peyton', 'Rehearse them with me, or trim the cards. Wing it and the floor notices.'),
          line('you', 'Full rehearsal, quick card review, or wing it.')
        ],
        choices: [
          { id: 'd3s2a', label: 'Rehearse town-hall Q&A with Merritt and Peyton', time: 3, energy: 2, work: 4, late: 0, trust: { merritt: 7, peyton: 7 },
            outcome: 'Your clear answers balance realism with practical momentum.',
            reply: [line('merritt', 'Answers are clear and realistic. Momentum without spin.'),
              line('peyton', 'Practical notes are in. The teams will trust this.')] },
          { id: 'd3s2b', label: 'Review summary cards with Merritt', time: 2, energy: 1, work: 3, late: 0, trust: { merritt: 5, peyton: 3 },
            outcome: 'Merritt trims tough questions down to three crisp cards.',
            reply: [line('merritt', 'Three crisp cards. The tough questions are trimmed.')] },
          { id: 'd3s2c', label: 'Wing town-hall remarks unprepped', time: 0, energy: 0, work: 0, late: 0, trust: {},
            outcome: 'You save energy while Merritt packs up the cards alone.',
            reply: [line('narrator', 'You wing it. Merritt packs up the cards alone while the floor waits.')] }
        ] },
      { id: 'd3s3', type: 'meeting', room: 'meetingRoom', with: ['emery', 'calder', 'wren', 'teagan'],
        title: 'Final punch-list stand-up',
        situation: 'Emery and Calder run one last operational check before final KPI sign-off.',
        scene: [
          line('emery', 'One last operational check before KPI sign-off. Close your punch-list items.'),
          line('calder', 'Every open blocker needs an owner before noon. That includes yours.'),
          line('you', 'Close items on time, or bring the burn-down count late.')
        ],
        choices: [
          { id: 'd3s3a', label: 'Close punch-list items on time', time: 2, energy: 2, work: 1, late: 0, trust: { emery: 5, calder: 5 },
            outcome: 'Every open blocker has a clear owner before noon.',
            reply: [line('emery', 'Every blocker has an owner. The punch-list is clean before noon.'),
              line('calder', 'The floor is squared away. Sign-off can proceed.')] },
          { id: 'd3s3b', label: 'Join 10 minutes late with burn-down count', time: 1, energy: 1, work: 1, late: 10, trust: { emery: 2, calder: 2 },
            outcome: 'Your burn-down count confirms remaining scope cleanly.',
            reply: [line('calder', 'Ten minutes late, but your burn-down count confirms the scope.'),
              line('emery', 'The count is clean. We move on.')] },
          { id: 'd3s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { emery: -4, calder: -5 },
            outcome: 'Calder had to close your items without confirmation.',
            reply: [line('calder', 'I closed your items without confirmation. That is the last time.')] }
        ] },
      { id: 'd3s4', type: 'task', room: 'openOffice', with: ['calder', 'wren', 'teagan'],
        title: 'Turnaround KPI verification',
        situation: 'Retention panel binders need verified three-day recovery metrics locked by mid-afternoon.',
        scene: [
          line('wren', 'Panel binders need verified metrics by mid-afternoon. Five streams or just the flagship.'),
          line('teagan', 'I can run the full verification or just the flagship line. Your call.'),
          line('you', 'All five streams, flagship only, or freeze the drafts unverified.')
        ],
        choices: [
          { id: 'd3s4a', label: 'Verify full five-stream KPIs with Wren and Teagan', time: 3, energy: 3, work: 5, late: 0, trust: { calder: 5, wren: 6, teagan: 6 },
            outcome: 'Verified turnaround gains lock cleanly across all five streams.',
            reply: [line('wren', 'Five streams verified and locked. Clean gains across the board.'),
              line('teagan', 'Full verification done. The binders can print.')] },
          { id: 'd3s4b', label: 'Verify flagship workstream with Teagan', time: 2, energy: 2, work: 3, late: 0, trust: { teagan: 5, calder: 4 },
            outcome: 'Flagship metrics check out with clear footnotes on secondary streams.',
            reply: [line('teagan', 'Flagship metrics check out. Secondary streams get clear footnotes.')] },
          { id: 'd3s4c', label: 'Freeze unverified draft counters', time: 0, energy: 0, work: 0, late: 0, trust: { calder: -4, wren: -3 },
            outcome: 'Provisional tags remain plastered across the summary charts.',
            reply: [line('wren', 'Provisional tags stay on every chart. Unverified counters do not lock.')] }
        ] },
      { id: 'd3s5', type: 'meeting', room: 'boardRoom', with: ['bellamy', 'emery', 'calder', 'merritt'],
        title: 'Annual town-hall briefing',
        situation: 'Bellamy hosts the cross-unit town hall in a packed boardroom ahead of final panel deliberations.',
        scene: [
          line('bellamy', 'Town hall in five. The turnaround section is yours. The tiers will watch.'),
          line('merritt', 'Cards are ready. Floor questions are drafted. Speak on time.'),
          line('you', 'Co-present on time, join late for Q&A, or arrive as it ends.')
        ],
        choices: [
          { id: 'd3s5a', label: 'Co-present turnaround progress on time', time: 2, energy: 2, work: 1, late: 0, trust: { bellamy: 5, emery: 4, calder: 4 },
            outcome: 'All three leadership tiers nod as your section lands cleanly.',
            reply: [line('bellamy', 'Clean landing across all three tiers. That is the agreement we wanted.'),
              line('merritt', 'The messaging lands. Nervous floors will calm.')] },
          { id: 'd3s5b', label: 'Join 10 minutes late for Q&A support', time: 1, energy: 1, work: 1, late: 10, trust: { bellamy: 2, emery: 2 },
            outcome: 'You handle two tough floor questions smoothly once seated.',
            reply: [line('bellamy', 'Ten minutes late, but the two floor questions were handled smoothly.'),
              line('emery', 'Q&A support landed. The section holds.')] },
          { id: 'd3s5c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { bellamy: -6, emery: -4, calder: -3 },
            outcome: 'Town hall ends just as you reach the doorway.',
            reply: [line('bellamy', 'You reach the doorway as it ends. The town hall moves on without you.')] }
        ] },
      { id: 'd3s6', type: 'task', room: 'directorOffice', with: ['bellamy', 'emery', 'calder'],
        title: 'Retention panel capstone',
        situation: 'Final review hour. Bellamy, Emery and Calder await your closing turnaround package in the director office.',
        scene: [
          line('bellamy', 'Final review hour. The closing package is yours. Present it across this desk.'),
          line('emery', 'Stage it through me and Calder if you prefer. Milestones need to hold.'),
          line('calder', 'Whatever you submit, make it real. The panel reads every line.'),
          line('you', 'Capstone, staged handover, or a thin memo and an exit.')
        ],
        choices: [
          { id: 'd3s6a', label: 'Deliver flagship turnaround capstone to Bellamy', time: 4, energy: 4, work: 8, late: 0, trust: { bellamy: 7, emery: 4, calder: 4 },
            rule: { ifTrust: 'emery', below: 55, then: { bellamy: -7, calder: -5 },
              note: 'Because Emery was not brought along, programme milestone disputes surface right in front of Bellamy.' },
            outcome: 'You present the full turnaround capstone across the director\'s desk.',
            reply: [line('you', 'The full capstone is laid out across the desk.'),
              line('bellamy', 'Lay it out. The panel reads every line.')] },
          { id: 'd3s6b', label: 'Submit staged handover jointly through Emery and Calder', time: 2, energy: 2, work: 5, late: 0, trust: { emery: 5, calder: 5, bellamy: 3 },
            outcome: 'Emery and Calder endorse your realistic staged handover before Bellamy.',
            reply: [line('emery', 'Staged handover is realistic. Milestones hold.'),
              line('calder', 'Endorsed. The floor can live with this plan.')] },
          { id: 'd3s6c', label: 'Submit a thin status memo and step out', time: 0, energy: 0, work: 0, late: 0, trust: { bellamy: -8, emery: -5, calder: -5 },
            outcome: 'Silence fills the director office as three bosses scan half a page.',
            reply: [line('bellamy', 'Half a page and an exit. The panel will read the silence as the answer.')] }
        ] }
    ] }
  ]
};
