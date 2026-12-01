const pager = (line: string): string => `Pager: "${line}"`;

export const STORY = {
  title: 'One Quiet Sunset',
  premise:
    'Pixel, a small white goat, is on call. It wants to see one sunset without being paged, but every ledge of the mountain has an incident.',
  alert: 'Good morning! 1 alert.',
  look: 'Look at the summit',
  skip: 'Skip the story',
  waiting: (camp: string, height: string, fixed: number, all: number): string =>
    `Pixel is waiting at ${camp}, ${height}. ${fixed} of ${all} fixed.`,
  resume: 'Continue the climb',
  anew: 'Start a new climb',
  looked: 'Pixel looks at the summit. The summit is far.',
  correction: (alerts: number): string => `Correction. ${alerts}.`,
  rulesTitle: 'How to climb',
  rules: [
    'Fix the incident, and Pixel hops up one ledge.',
    'Each question has three attempts. Use them all and Pixel loses one of five lives. Out of lives, it starts the camp again.',
    'Stuck? Eat hay. Every level has three bales, and the third one shows the answer but costs a life.',
  ],
  start: 'Start climbing',
  route: {
    title: 'Choose your route',
    length: 'How long?',
    lengths: { 2: 'Short', 4: 'Medium', 6: 'Long' },
    count: (n: number): string => `${n} per camp`,
    camps: 'Which camps?',
    total: (n: number): string => `${n} ${n === 1 ? 'question' : 'questions'} to the summit.`,
    none: 'Pick at least one camp.',
    change: 'Choose another route',
  },
  pager,
  pagerLines: [
    "Disk is 81% full. I thought you'd like to worry.",
    'A developer says nothing changed.',
    'The backup succeeded. The restore has never been asked.',
    "Someone typed 'quick question' in chat.",
    'It is Friday. A deployment has begun.',
    'The dashboard is green. The dashboard is also down.',
  ],
  picnic: {
    title: 'Silence',
    arrive: 'The keepers arrive one by one, with a picnic. Old Marmot brings the hay stories.',
    /** From no hay left to nearly all of it. */
    spreads: [
      'No hay left at all. The keepers share theirs.',
      'A small spread. Nobody is counting. Cumulus is counting.',
      'A proper picnic. There is pie.',
      'A feast. Even the badger says thanks.',
    ],
  },
  summit: {
    title: 'The sky is gold',
    intro: 'The Pager buzzes one last time.',
    alert: 'CRITICAL: disk will be full in 4,000 days.',
    choices: [
      { label: 'Acknowledge', said: 'See you in eleven years.', reply: pager('See you in eleven years.'), flies: false },
      { label: 'Escalate', said: 'Nope.', reply: 'Old Marmot, far below: "Nope."', flies: false },
      {
        label: 'Headbutt',
        said: 'the Pager sails off the mountain in a lovely arc',
        reply: 'The Pager sails off the mountain in a lovely arc.',
        flies: true,
      },
    ],
    silence: 'Enjoy the silence',
    watch: 'Watch the sunset',
    beep: "A very distant beep. Pixel's ear twitches. Pixel does not turn around.",
  },
} as const;
