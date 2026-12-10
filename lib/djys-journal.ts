export const journalEntries = [
  {
    slug: 'give-the-first-dance-room',
    category: 'Weddings',
    title: 'Give the first dance room.',
    description: 'A good first dance starts before the first note. A few small cues can give the couple a moment that feels entirely theirs.',
    image: '/media/owner-selects/wedding-couple-and-room.webp',
    alt: 'A newlywed couple dancing with guests around the floor',
    imagePosition: 'center 56%',
    href: '/weddings',
    related: 'Explore weddings',
    sections: [
      { heading: 'Give the room one clear cue.', copy: 'Decide who introduces the first dance, where the couple will enter, and what the photographer needs before the track starts. A short check with the planner, photographer, and DJ beats trying to coordinate it from three corners of the room.' },
      { heading: 'Choose the ending as well as the song.', copy: 'Pick the exact version and decide whether to play it in full, fade at a particular lyric, or bring guests onto the floor. A planned ending gives everyone something to respond to instead of guessing when to applaud or move.' },
      { heading: 'Leave a beat before the next thing.', copy: 'Once the song ends, let the room react. A few seconds for applause, a hug, or an unplanned photo can do more for the moment than rushing straight into the next announcement.' },
    ],
  },
  {
    slug: 'what-an-arena-cue-has-to-do',
    category: 'Sports & arenas',
    title: 'What an arena cue has to do.',
    description: 'In a room that big, the choice is only half the job. The other half is when it lands.',
    image: '/media/owner-selects/arena-jersey.jpeg',
    alt: 'DJ YS looking out over the ice arena',
    imagePosition: 'center 42%',
    href: '/sports',
    related: 'Explore sports & arenas',
    sections: [
      { heading: 'Give each cue one job.', copy: 'A walk-on, a time-out, and a sponsor read do not need the same kind of energy. Decide whether the moment should build anticipation, invite participation, or leave the announcer room to speak.' },
      { heading: 'Know the handoff.', copy: 'Agree on who calls the cue, what confirms it, and when it should end. A short, clear handoff matters more than choosing a track with the perfect long intro.' },
      { heading: 'Have an exit ready.', copy: 'Live schedules move. Pick an edit that can land quickly and know where to cut or fade if the next cue comes early. Silence, used deliberately, is a tool too.' },
    ],
  },
  {
    slug: 'start-with-the-run-of-show',
    category: 'Corporate & live',
    title: 'Start with the run of show.',
    description: 'The easiest way to make a room feel loose is to get the important transitions right first.',
    image: '/media/owner-selects/redbull-vehicle.jpeg',
    alt: 'DJ YS at a branded event beside a Red Bull vehicle',
    imagePosition: 'center 45%',
    href: '/corporate-events',
    related: 'Explore corporate events',
    sections: [
      { heading: 'Mark what cannot move.', copy: 'Start with hard times: doors, remarks, awards, and venue curfew. Then mark the windows where the team can extend a song, shorten a break, or hold the room while a speaker gets into position.' },
      { heading: 'Write the transitions down.', copy: 'Identify who has the mic, who gives the go-ahead, and what the audience should hear or see immediately after each change. A useful run of show tells people what happens between agenda items, not just what starts at 7:30.' },
      { heading: 'Rehearse the awkward part.', copy: 'Spend the soundcheck on the first walk-on, the busiest handoff, and the backup plan for a late speaker. Those are the moments most likely to benefit from a thirty-second rehearsal.' },
    ],
  },
] as const;

export type JournalEntry = (typeof journalEntries)[number];
