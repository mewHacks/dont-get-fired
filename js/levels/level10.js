// Level 10: The Review Gauntlet. Director + manager + supervisor, five colleagues, six decisions a day including two meetings.

const clockIn = (day, bossId, bossName, situation) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Lobby clock-in',
  situation,
  choices: [
    { id: `d${day}s1a`, label: 'Arrive early', time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You step into the turnaround war room before the floor lights finish coming on.' },
    { id: `d${day}s1b`, label: `Notify ${bossName} of a 5-minute delay`, time: 0, energy: 1, work: 0, late: 5, trust: { [bossId]: 3 },
      outcome: `${bossName} logs your notice and keeps morning stand-up prep moving.` },
    { id: `d${day}s1c`, label: 'Clock in 20 minutes late', time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'Workstream boards are already covered in fresh red flags when you sit down.' }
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
      clockIn(1, 'calder', 'Calder', 'Five slipping workstreams flash amber on reception screens as lifts jam downstairs. How do you arrive?'),
      { id: 'd1s2', type: 'task', room: 'breakRoom', with: ['skyler', 'peyton'],
        title: 'Statutory scope pre-check',
        situation: 'The flagship programme is three weeks behind. Skyler flags statutory clauses while Peyton maps critical dependencies.',
        choices: [
          { id: 'd1s2a', label: 'Review statutory constraints with Skyler and Peyton', time: 3, energy: 2, work: 4, late: 0, trust: { skyler: 9, peyton: 6 },
            outcome: 'Skyler marks three non-negotiable clauses before you touch the schedule.' },
          { id: 'd1s2b', label: 'Map critical path slips with Peyton', time: 2, energy: 1, work: 3, late: 0, trust: { peyton: 6, skyler: 4 },
            outcome: 'Peyton isolates the two upstream bottlenecks stalling delivery.' },
          { id: 'd1s2c', label: 'Skim overnight emails alone', time: 0, energy: 0, work: 0, late: 0, trust: { calder: -3 },
            outcome: 'Hidden statutory constraints stay buried in unread threads.' }
        ] },
      { id: 'd1s3', type: 'meeting', room: 'meetingRoom', with: ['emery', 'calder', 'peyton', 'wren'],
        title: 'Operational burn-down stand-up',
        situation: 'Emery and Calder convene morning stand-up to cut scope without breaking KPI pipelines.',
        choices: [
          { id: 'd1s3a', label: 'Present phased scope cuts on time', time: 2, energy: 2, work: 1, late: 0, trust: { emery: 5, calder: 5, wren: 4 },
            outcome: 'Emery and Calder endorse your phased cut list on the spot.' },
          { id: 'd1s3b', label: 'Join 10 minutes late with dependency chart', time: 1, energy: 1, work: 1, late: 10, trust: { emery: 2, calder: 2 },
            outcome: 'Your dependency chart clarifies handoffs despite the late start.' },
          { id: 'd1s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { emery: -4, calder: -4 },
            outcome: 'Workstream targets closed before you reached the room.' }
        ] },
      { id: 'd1s4', type: 'task', room: 'openOffice', with: ['wren', 'teagan'],
        title: 'KPI baseline rebuild',
        situation: 'Turnaround metrics are pulling from stale tables ahead of afternoon charter review.',
        choices: [
          { id: 'd1s4a', label: 'Rebuild KPI pipeline with Wren and Teagan', time: 3, energy: 3, work: 5, late: 0, trust: { wren: 8, teagan: 7 },
            outcome: 'Live turnaround metrics stream cleanly across every workstream tile.' },
          { id: 'd1s4b', label: 'Patch headline counters with Teagan', time: 2, energy: 2, work: 3, late: 0, trust: { teagan: 6, wren: 4 },
            outcome: 'Teagan reconciles top-level figures in time for afternoon slides.' },
          { id: 'd1s4c', label: 'Leave stale dashboard running', time: 0, energy: 0, work: 0, late: 0, trust: { wren: -3 },
            outcome: 'Outdated numbers linger on the executive feed.' }
        ] },
      { id: 'd1s5', type: 'meeting', room: 'boardRoom', with: ['bellamy', 'emery', 'merritt'],
        title: 'Charter reset review',
        situation: 'Director Bellamy steps into the boardroom to test whether the reset charter holds water.',
        choices: [
          { id: 'd1s5a', label: 'Walk through reset charter from kickoff', time: 2, energy: 2, work: 1, late: 0, trust: { bellamy: 5, emery: 4, merritt: 4 },
            outcome: 'Bellamy nods at the tight milestones and Merritt captures clear messaging.' },
          { id: 'd1s5b', label: 'Join 10 minutes late with one-page brief', time: 1, energy: 1, work: 1, late: 10, trust: { bellamy: 2, merritt: 3 },
            outcome: 'Your concise brief lands well, though Bellamy glances at the clock.' },
          { id: 'd1s5c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { bellamy: -5, emery: -4 },
            outcome: 'Emery had to improvise answers while your chair stayed empty.' }
        ] },
      { id: 'd1s6', type: 'task', room: 'managerOffice', with: ['emery', 'calder'],
        title: 'Re-baselined roadmap lock',
        situation: 'Emery and Calder need the locked recovery roadmap circulated before night builds start.',
        choices: [
          { id: 'd1s6a', label: 'Deliver complete five-stream recovery roadmap', time: 4, energy: 4, work: 7, late: 0, trust: { emery: 6, calder: 5 },
            outcome: 'All five workstreams receive clear recovery dates before evening.' },
          { id: 'd1s6b', label: 'Lock Phase 1 milestones with Calder', time: 2, energy: 2, work: 4, late: 0, trust: { calder: 5, emery: 3 },
            outcome: 'Immediate sprint targets lock cleanly without overloading the floor.' },
          { id: 'd1s6c', label: 'Roll schedule slip forward unchanged', time: 0, energy: 0, work: 0, late: 0, trust: { emery: -6, calder: -4 },
            outcome: 'Slipping dates stay unresolved across every workstream board.' }
        ] }
    ] },
    { slots: [
      clockIn(2, 'emery', 'Emery', 'Statutory filing deadline day brings extra security checks across the lobby. How do you clock in?'),
      { id: 'd2s2', type: 'task', room: 'openOffice', with: ['skyler', 'wren'],
        title: 'Statutory annex verification',
        situation: 'Today\'s regulatory filing requires signed legal clauses matched against Wren\'s data annex.',
        choices: [
          { id: 'd2s2a', label: 'Verify every clause and annex row with Skyler and Wren', time: 3, energy: 2, work: 5, late: 0, trust: { skyler: 9, wren: 7 },
            outcome: 'Skyler signs the statutory checklist and Wren locks matching annex hashes.' },
          { id: 'd2s2b', label: 'Run quick data checksums with Wren', time: 2, energy: 1, work: 3, late: 0, trust: { wren: 5, skyler: 4 },
            outcome: 'Wren confirms table totals match yesterday\'s snapshot.' },
          { id: 'd2s2c', label: 'Skip pre-audit before midday', time: 0, energy: 0, work: 0, late: 0, trust: { skyler: -4 },
            outcome: 'Legal clauses sit unreviewed in the staging folder.' }
        ] },
      { id: 'd2s3', type: 'meeting', room: 'meetingRoom', with: ['calder', 'peyton', 'teagan'],
        title: 'Midday delivery checkpoint',
        situation: 'Calder checks whether filing prep is starving live turnaround tasks across the floor.',
        choices: [
          { id: 'd2s3a', label: 'Balance floor assignments on time', time: 2, energy: 2, work: 1, late: 0, trust: { calder: 5, peyton: 5, teagan: 5 },
            outcome: 'Peyton and Teagan split coverage cleanly and Calder approves.' },
          { id: 'd2s3b', label: 'Join 10 minutes late with queue split', time: 1, energy: 1, work: 1, late: 10, trust: { calder: 2, peyton: 3 },
            outcome: 'Your queue split keeps delivery moving despite the late entry.' },
          { id: 'd2s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { calder: -5 },
            outcome: 'Calder reassigned tasks without you and looks displeased.' }
        ] },
      { id: 'd2s4', type: 'task', room: 'managerOffice', with: ['emery', 'merritt'],
        title: 'Executive Q&A dry-run',
        situation: 'Emery and Merritt want sharp answers prepared before Bellamy grills the regulatory pack.',
        choices: [
          { id: 'd2s4a', label: 'Align full Q&A brief with Emery and Merritt', time: 3, energy: 3, work: 5, late: 0, trust: { emery: 7, merritt: 6 },
            outcome: 'Emery backs every answer and Merritt polishes risk phrasing.' },
          { id: 'd2s4b', label: 'Draft bullet talking points with Merritt', time: 2, energy: 2, work: 3, late: 0, trust: { merritt: 5, emery: 4 },
            outcome: 'Crisp bullet points cover the top three regulatory questions.' },
          { id: 'd2s4c', label: 'Skip dry-run before the summit', time: 0, energy: 0, work: 0, late: 0, trust: { emery: -3 },
            outcome: 'Emery walks toward the boardroom unsure of your numbers.' }
        ] },
      { id: 'd2s5', type: 'meeting', room: 'boardRoom', with: ['bellamy', 'emery', 'skyler'],
        title: 'Regulatory summit review',
        situation: 'Bellamy leads final executive scrutiny of the statutory filing in the boardroom.',
        choices: [
          { id: 'd2s5a', label: 'Lead statutory filing defence from the start', time: 2, energy: 2, work: 2, late: 0, trust: { bellamy: 6, emery: 4 },
            rule: { ifTrust: 'skyler', below: 48, then: { bellamy: -8, emery: -4 },
              note: 'Skyler flags an unvetted statutory sub-clause mid-session, derailing your defence before Bellamy.' },
            outcome: 'You take point on regulatory exposure from the opening minute.' },
          { id: 'd2s5b', label: 'Join 10 minutes late supporting Skyler\'s notes', time: 1, energy: 1, work: 1, late: 10, trust: { bellamy: 2, skyler: 4 },
            outcome: 'Your data annex backs up Skyler cleanly once you sit down.' },
          { id: 'd2s5c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { bellamy: -6, emery: -4 },
            outcome: 'Bellamy closes the folder coldly as you slip into a back chair.' }
        ] },
      { id: 'd2s6', type: 'task', room: 'openOffice', with: ['calder', 'teagan', 'skyler'],
        title: 'Statutory filing submission',
        situation: 'The regulator portal locks at six sharp and final schedules must upload clean.',
        choices: [
          { id: 'd2s6a', label: 'Submit complete certified regulatory package', time: 4, energy: 4, work: 8, late: 0, trust: { bellamy: 5, calder: 5, teagan: 4 },
            outcome: 'Confirmation receipts print ten minutes ahead of portal lock.' },
          { id: 'd2s6b', label: 'File core disclosures with scheduled addendum', time: 2, energy: 2, work: 4, late: 0, trust: { skyler: 5, calder: 4, teagan: 4 },
            outcome: 'Core statutory forms clear cleanly within portal rules.' },
          { id: 'd2s6c', label: 'Request an emergency late-filing window', time: 0, energy: 0, work: 0, late: 0, trust: { bellamy: -7, emery: -5 },
            outcome: 'A formal late-filing notice hits Bellamy\'s inbox immediately.' }
        ] }
    ] },
    { slots: [
      clockIn(3, 'emery', 'Emery', 'Annual town hall and retention panel day fills the lobby with visiting leadership. How do you start?'),
      { id: 'd3s2', type: 'task', room: 'breakRoom', with: ['merritt', 'peyton'],
        title: 'Town-hall Q&A prep',
        situation: 'Anxious teams across five units want honest turnaround answers today. Merritt and Peyton have draft cards.',
        choices: [
          { id: 'd3s2a', label: 'Rehearse town-hall Q&A with Merritt and Peyton', time: 3, energy: 2, work: 4, late: 0, trust: { merritt: 7, peyton: 7 },
            outcome: 'Your clear answers balance realism with practical momentum.' },
          { id: 'd3s2b', label: 'Review summary cards with Merritt', time: 2, energy: 1, work: 3, late: 0, trust: { merritt: 5, peyton: 3 },
            outcome: 'Merritt trims tough questions down to three crisp cards.' },
          { id: 'd3s2c', label: 'Wing town-hall remarks unprepped', time: 0, energy: 0, work: 0, late: 0, trust: {},
            outcome: 'You save energy while Merritt packs up the cards alone.' }
        ] },
      { id: 'd3s3', type: 'meeting', room: 'meetingRoom', with: ['emery', 'calder', 'wren', 'teagan'],
        title: 'Final punch-list stand-up',
        situation: 'Emery and Calder run one last operational check before final KPI sign-off.',
        choices: [
          { id: 'd3s3a', label: 'Close punch-list items on time', time: 2, energy: 2, work: 1, late: 0, trust: { emery: 5, calder: 5 },
            outcome: 'Every open blocker has a clear owner before noon.' },
          { id: 'd3s3b', label: 'Join 10 minutes late with burn-down count', time: 1, energy: 1, work: 1, late: 10, trust: { emery: 2, calder: 2 },
            outcome: 'Your burn-down count confirms remaining scope cleanly.' },
          { id: 'd3s3c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { emery: -4, calder: -5 },
            outcome: 'Calder had to close your items without confirmation.' }
        ] },
      { id: 'd3s4', type: 'task', room: 'openOffice', with: ['calder', 'wren', 'teagan'],
        title: 'Turnaround KPI verification',
        situation: 'Retention panel binders need verified three-day recovery metrics locked by mid-afternoon.',
        choices: [
          { id: 'd3s4a', label: 'Verify full five-stream KPIs with Wren and Teagan', time: 3, energy: 3, work: 5, late: 0, trust: { calder: 5, wren: 6, teagan: 6 },
            outcome: 'Verified turnaround gains lock cleanly across all five streams.' },
          { id: 'd3s4b', label: 'Verify flagship workstream with Teagan', time: 2, energy: 2, work: 3, late: 0, trust: { teagan: 5, calder: 4 },
            outcome: 'Flagship metrics check out with clear footnotes on secondary streams.' },
          { id: 'd3s4c', label: 'Freeze unverified draft counters', time: 0, energy: 0, work: 0, late: 0, trust: { calder: -4, wren: -3 },
            outcome: 'Provisional tags remain plastered across the summary charts.' }
        ] },
      { id: 'd3s5', type: 'meeting', room: 'boardRoom', with: ['bellamy', 'emery', 'calder', 'merritt'],
        title: 'Annual town-hall briefing',
        situation: 'Bellamy hosts the cross-unit town hall in a packed boardroom ahead of final panel deliberations.',
        choices: [
          { id: 'd3s5a', label: 'Co-present turnaround progress on time', time: 2, energy: 2, work: 1, late: 0, trust: { bellamy: 5, emery: 4, calder: 4 },
            outcome: 'All three leadership tiers nod as your section lands cleanly.' },
          { id: 'd3s5b', label: 'Join 10 minutes late for Q&A support', time: 1, energy: 1, work: 1, late: 10, trust: { bellamy: 2, emery: 2 },
            outcome: 'You handle two tough floor questions smoothly once seated.' },
          { id: 'd3s5c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { bellamy: -6, emery: -4, calder: -3 },
            outcome: 'Town hall ends just as you reach the doorway.' }
        ] },
      { id: 'd3s6', type: 'task', room: 'directorOffice', with: ['bellamy', 'emery', 'calder'],
        title: 'Retention panel capstone',
        situation: 'Final review hour. Bellamy, Emery and Calder await your closing turnaround package in the director office.',
        choices: [
          { id: 'd3s6a', label: 'Deliver flagship turnaround capstone to Bellamy', time: 4, energy: 4, work: 8, late: 0, trust: { bellamy: 7, emery: 4, calder: 4 },
            rule: { ifTrust: 'emery', below: 55, then: { bellamy: -7, calder: -5 },
              note: 'Because Emery was not brought along, programme milestone disputes surface right in front of Bellamy.' },
            outcome: 'You present the full turnaround capstone across the director\'s desk.' },
          { id: 'd3s6b', label: 'Submit staged handover jointly through Emery and Calder', time: 2, energy: 2, work: 5, late: 0, trust: { emery: 5, calder: 5, bellamy: 3 },
            outcome: 'Emery and Calder endorse your realistic staged handover before Bellamy.' },
          { id: 'd3s6c', label: 'Submit a thin status memo and step out', time: 0, energy: 0, work: 0, late: 0, trust: { bellamy: -8, emery: -5, calder: -5 },
            outcome: 'Silence fills the director office as three bosses scan half a page.' }
        ] }
    ] }
  ]
};
