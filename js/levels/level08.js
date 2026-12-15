// Level 8: Calendar Gridlock. Manager + supervisor, four colleagues, five decisions a day including two meetings.

const clockIn = (day, bossId, bossName, situation) => ({
  id: `d${day}s1`, type: 'clockIn', room: 'lobby', with: [],
  title: 'Lobby clock-in',
  situation,
  choices: [
    { id: `d${day}s1a`, label: 'Arrive early', time: 1, energy: 1, work: 0, late: 0, trust: {},
      outcome: 'You review today\'s packed room bookings before the agency floor wakes up.' },
    { id: `d${day}s1b`, label: `Notify ${bossName} of a 5-minute delay`, time: 0, energy: 1, work: 0, late: 5, trust: { [bossId]: 3 },
      outcome: `${bossName} sees your message and holds the morning rundown briefly.` },
    { id: `d${day}s1c`, label: 'Clock in 20 minutes late', time: 0, energy: 0, work: 0, late: 20, trust: {},
      outcome: 'Storyboards are already stacked outside the meeting room when you walk in.' }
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
      clockIn(1, 'lane', 'Lane', 'Couriers unload foam display boards in the lobby while lifts back up. How do you arrive?'),
      { id: 'd1s2', type: 'meeting', room: 'meetingRoom', with: ['lane', 'finley', 'reese'],
        title: 'Morning creative stand-up',
        situation: 'Lane opens morning critique on two competing campaign taglines in two minutes.',
        choices: [
          { id: 'd1s2a', label: 'Attend prepared with concept notes', time: 2, energy: 2, work: 1, late: 0, trust: { lane: 6, finley: 5 },
            outcome: 'Lane backs your concept direction and Finley appreciates your line edits.' },
          { id: 'd1s2b', label: 'Join 10 minutes late with moodboard notes', time: 1, energy: 1, work: 1, late: 10, trust: { lane: 2 },
            outcome: 'Your visual notes catch up quickly, though Lane marks the late entry.' },
          { id: 'd1s2c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { lane: -4 },
            outcome: 'Creative direction locked without you and Lane looks unimpressed.' }
        ] },
      { id: 'd1s3', type: 'task', room: 'openOffice', with: ['finley', 'reese'],
        title: 'Campaign deck build',
        situation: 'Taglines and key visuals still disagree between slides ahead of afternoon rehearsal.',
        choices: [
          { id: 'd1s3a', label: 'Co-build unified deck with Finley and Reese', time: 3, energy: 3, work: 6, late: 0, trust: { finley: 9, reese: 7 },
            outcome: 'Copy and art lock together seamlessly across every slide.' },
          { id: 'd1s3b', label: 'Trim existing slides with Reese', time: 2, energy: 2, work: 4, late: 0, trust: { reese: 6, finley: 4 },
            outcome: 'Reese tightens the layouts into a clean ten-slide sequence.' },
          { id: 'd1s3c', label: 'Leave draft copy unaligned', time: 0, energy: 0, work: 0, late: 0, trust: { lane: -3 },
            outcome: 'Mismatched headlines stay in the shared deck.' }
        ] },
      { id: 'd1s4', type: 'meeting', room: 'boardRoom', with: ['cameron', 'lane', 'marlow'],
        title: 'Boardroom pitch rehearsal',
        situation: 'Cameron runs a formal dry-run in the boardroom to test media spend numbers against creative.',
        choices: [
          { id: 'd1s4a', label: 'Rehearse full pitch on time', time: 2, energy: 2, work: 1, late: 0, trust: { cameron: 6, marlow: 5 },
            outcome: 'Cameron approves the pacing and Marlow validates every reach figure.' },
          { id: 'd1s4b', label: 'Join 10 minutes late with media sheet', time: 1, energy: 1, work: 1, late: 10, trust: { cameron: 2, marlow: 3 },
            outcome: 'Your media summary plugs the gap, though Cameron checks the clock.' },
          { id: 'd1s4c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { cameron: -5 },
            outcome: 'Rehearsal wrapped early without your section.' }
        ] },
      { id: 'd1s5', type: 'task', room: 'openOffice', with: ['cameron', 'reese'],
        title: 'Multi-channel pitch export',
        situation: 'Sponsor preview files must be rendered and packaged before evening.',
        choices: [
          { id: 'd1s5a', label: 'Export full multi-channel pitch kit', time: 4, energy: 4, work: 7, late: 0, trust: { cameron: 7, reese: 4 },
            outcome: 'Print, social and video previews land in Cameron\'s outbox on time.' },
          { id: 'd1s5b', label: 'Export hero storyboard only with Reese', time: 2, energy: 2, work: 4, late: 0, trust: { reese: 5, lane: 4, cameron: 2 },
            outcome: 'The flagship storyboard shines without burning out the studio.' },
          { id: 'd1s5c', label: 'Send low-res placeholder slides', time: 0, energy: 0, work: 0, late: 0, trust: { cameron: -6, lane: -3 },
            outcome: 'Watermarked placeholders embarrass both bosses.' }
        ] }
    ] },
    { slots: [
      clockIn(2, 'cameron', 'Cameron', 'VIP sponsor passes wait at reception as visitor badges slow the lobby gate. How do you clock in?'),
      { id: 'd2s2', type: 'meeting', room: 'meetingRoom', with: ['lane', 'reese', 'kit'],
        title: 'Morning asset check',
        situation: 'Lane checks final crop ratios and press embargoes before sponsors tour the floor.',
        choices: [
          { id: 'd2s2a', label: 'Verify crop and embargo list on time', time: 2, energy: 2, work: 1, late: 0, trust: { lane: 6, kit: 5 },
            outcome: 'Kit confirms embargo dates and Lane clears the display reels.' },
          { id: 'd2s2b', label: 'Join 10 minutes late with render status', time: 1, energy: 1, work: 1, late: 10, trust: { lane: 2 },
            outcome: 'Your quick render check keeps the morning reel intact.' },
          { id: 'd2s2c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { lane: -4 },
            outcome: 'Reese covered your missing status while Lane frowned.' }
        ] },
      { id: 'd2s3', type: 'task', room: 'breakRoom', with: ['finley', 'marlow'],
        title: 'Sponsor talking points',
        situation: 'Sponsors asked tough ROI questions at coffee. Finley and Marlow are comparing notes in the break room.',
        choices: [
          { id: 'd2s3a', label: 'Polish ROI script with Finley and Marlow', time: 3, energy: 3, work: 6, late: 0, trust: { finley: 9, marlow: 7 },
            outcome: 'Finley sharpens the hook while Marlow backs every claim with data.' },
          { id: 'd2s3b', label: 'Check placement figures with Marlow', time: 2, energy: 2, work: 4, late: 0, trust: { marlow: 6, finley: 4 },
            outcome: 'Marlow hands you a crisp benchmark card for afternoon questions.' },
          { id: 'd2s3c', label: 'Skip prep before the boardroom session', time: 0, energy: 0, work: 0, late: 0, trust: {},
            outcome: 'You save energy but walk toward the boardroom unbriefed.' }
        ] },
      { id: 'd2s4', type: 'meeting', room: 'boardRoom', with: ['cameron', 'lane', 'finley', 'marlow'],
        title: 'VIP sponsor boardroom review',
        situation: 'Visiting sponsors take their seats in the boardroom while your latest mock finishes exporting.',
        choices: [
          { id: 'd2s4a', label: 'Host sponsor review from the opening bell', time: 2, energy: 2, work: 1, late: 0, trust: { cameron: 7, lane: 4 },
            outcome: 'You greet sponsors on time and steer questions smoothly.' },
          { id: 'd2s4b', label: 'Join 10 minutes late with fresh mock export', time: 1, energy: 1, work: 1, late: 10, trust: { cameron: 3 },
            rule: { ifTrust: 'finley', below: 50, then: { cameron: -6 },
              note: 'Finley does not stall for you during the opening ten minutes, leaving Cameron stranded before VIP guests.' },
            outcome: 'You step in ten minutes after kickoff carrying the updated mock.' },
          { id: 'd2s4c', label: 'Arrive 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { cameron: -6, lane: -3 },
            outcome: 'Sponsors are already packing up folders when you open the door.' }
        ] },
      { id: 'd2s5', type: 'task', room: 'managerOffice', with: ['cameron', 'reese'],
        title: 'Sponsor revision pack',
        situation: 'Sponsors requested custom regional cuts before boarding evening flights.',
        choices: [
          { id: 'd2s5a', label: 'Deliver complete regional revision pack', time: 4, energy: 4, work: 8, late: 0, trust: { cameron: 7, reese: 4 },
            outcome: 'Sponsors receive every regional variant before reaching the airport.' },
          { id: 'd2s5b', label: 'Send core master cut with Reese', time: 2, energy: 2, work: 4, late: 0, trust: { reese: 6, lane: 4, cameron: 2 },
            outcome: 'The master cut ships spotless with regional specs scheduled cleanly.' },
          { id: 'd2s5c', label: 'Defer sponsor edits to next week', time: 0, energy: 0, work: 0, late: 0, trust: { cameron: -6 },
            outcome: 'Cameron fields frustrated sponsor emails all evening.' }
        ] }
    ] },
    { slots: [
      clockIn(3, 'cameron', 'Cameron', 'A leaked teaser image is trending online while staff hurry through the lobby. How do you start?'),
      { id: 'd3s2', type: 'meeting', room: 'meetingRoom', with: ['lane', 'finley', 'kit'],
        title: 'Emergency creative huddle',
        situation: 'Kit confirms an early press leak; Lane needs a message pivot agreed immediately.',
        choices: [
          { id: 'd3s2a', label: 'Co-lead pivot huddle on time', time: 2, energy: 2, work: 1, late: 0, trust: { lane: 6, kit: 6 },
            outcome: 'You and Kit frame a smart counter-angle that Lane endorses at once.' },
          { id: 'd3s2b', label: 'Join 10 minutes late with headline options', time: 1, energy: 1, work: 1, late: 10, trust: { lane: 2, kit: 3 },
            outcome: 'Your headline options slot straight into the response plan.' },
          { id: 'd3s2c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { lane: -5 },
            outcome: 'The creative team pivoted without you and Lane looks cold.' }
        ] },
      { id: 'd3s3', type: 'task', room: 'openOffice', with: ['kit', 'lane'],
        title: 'Press embargo pivot',
        situation: 'Press kits and creative frames must be realigned before afternoon sign-off.',
        choices: [
          { id: 'd3s3a', label: 'Rework press angle with Lane and Kit', time: 3, energy: 3, work: 6, late: 0, trust: { lane: 8, kit: 8 },
            outcome: 'Lane signs off on the new visuals and Kit preps friendly editors.' },
          { id: 'd3s3b', label: 'Patch quote sheet with Kit', time: 2, energy: 2, work: 4, late: 0, trust: { kit: 6, lane: 3 },
            outcome: 'Kit updates executive quotes cleanly for afternoon release.' },
          { id: 'd3s3c', label: 'Hold the outdated press release as is', time: 0, energy: 0, work: 0, late: 0, trust: { kit: -4, lane: -3 },
            outcome: 'Stale copy stays queued despite the morning leak.' }
        ] },
      { id: 'd3s4', type: 'meeting', room: 'boardRoom', with: ['cameron', 'lane', 'kit'],
        title: 'Final launch sign-off',
        situation: 'Cameron and Lane meet in the boardroom for final legal and brand clearance before launch.',
        choices: [
          { id: 'd3s4a', label: 'Present aligned launch sign-off on time', time: 2, energy: 2, work: 1, late: 0, trust: { cameron: 6, lane: 5 },
            outcome: 'Both bosses sign the release sheet without a single redline.' },
          { id: 'd3s4b', label: 'Join 10 minutes late with clearance checklist', time: 1, energy: 1, work: 1, late: 10, trust: { cameron: 2, lane: 2 },
            outcome: 'Your checklist closes open questions despite the late arrival.' },
          { id: 'd3s4c', label: 'Join 25 minutes late', time: 0, energy: 0, work: 0, late: 25, trust: { cameron: -5, lane: -4 },
            outcome: 'Sign-off stalled waiting for your files.' }
        ] },
      { id: 'd3s5', type: 'task', room: 'openOffice', with: ['cameron', 'lane', 'reese'],
        title: 'Embargo launch release',
        situation: 'The live press window opens at four and whatever ships defines the campaign.',
        choices: [
          { id: 'd3s5a', label: 'Ship full pivoted launch bundle', time: 4, energy: 4, work: 8, late: 0, trust: { cameron: 8, reese: 4 },
            rule: { ifTrust: 'lane', below: 50, then: { lane: -6, cameron: -3 },
              note: 'Lane disputes unapproved visual crops in your rush bundle, cooling Cameron\'s enthusiasm.' },
            outcome: 'The complete launch bundle hits press feeds right on the embargo bell.' },
          { id: 'd3s5b', label: 'Ship verified teaser subset with Lane and Reese', time: 2, energy: 2, work: 5, late: 0, trust: { lane: 6, reese: 5, cameron: 3 },
            outcome: 'Approved teaser assets land cleanly and press pickup turns positive.' },
          { id: 'd3s5c', label: 'Miss the afternoon embargo window', time: 0, energy: 0, work: 0, late: 0, trust: { cameron: -7, lane: -5 },
            outcome: 'Reporters run stories off the leak alone while your desk sits silent.' }
        ] }
    ] }
  ]
};
