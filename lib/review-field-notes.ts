import { pickEditorialPosts, type EditorialCategory, type EditorialPost } from './djys-editorial.ts';
import { isIntegratedReview } from './review-navigation.ts';

type Source = { label: string; href: string };
type Passage = { title: string; text: string; source?: Source };
export type ReviewNote = EditorialPost & { category: EditorialCategory; draft: true; publishedAt: null; intro: string; sections: readonly Passage[]; takeaway: readonly string[]; sources: readonly Source[] };

const interview = 'https://sportplaylists.com/stadium-dj-of-the-week-71-jordan-townsend-minnesota-wild/';
const leagueRecap = 'https://www.thepwhl.com/en/news/2026/february/2/pwhl-celebrates-black-history-with-games-and-activations-across-the-league';
const boardwalk = 'https://www.boardwalkmn.com/events/dance-party-w-dj-ys';

const notes = [
  {
    slug: 'wedding-music-cues-to-write-down', category: 'weddings', draft: true, publishedAt: null,
    title: 'The wedding music cues worth writing down',
    excerpt: 'A short list for your planner and DJ: what starts each song, who calls it, and when to fade.',
    intro: 'A playlist names the songs. A cue sheet tells the person on sound when to press play. Make one for the moments that need precision and let the DJ read the dance floor once the party starts.',
    sections: [
      { title: 'Give the ceremony a visible cue', text: 'For each entrance, write the exact track and version, the person walking, and the signal that starts it. Decide whether the musician or DJ fades after the last person is in position, not at an arbitrary timestamp. For the recessional, agree whether it starts at the kiss, the announcement, or when you turn toward the aisle.' },
      { title: 'Plan the first dance with your photographer', text: 'A full song, a trimmed edit, and an early fade produce different moments for the couple and the camera. Agree on the version in advance. If guests should join halfway through, decide who invites them and which musical phrase makes that transition feel natural.' },
      { title: 'Protect the toasts', text: 'Put names and pronunciations on the same sheet as speaking order. Decide who hands over the mic and what to do if a speaker steps away. Ask the venue or planner where the mic will be tested and whether the ceremony and reception use separate audio setups.' },
    ],
    takeaway: ['Song and version, with a start point if it matters.', 'Visible cue and one named person who gives it.', 'How the music ends, and what happens immediately after.'],
    sources: [{ label: 'Make It Happen wedding planning process', href: '/weddings/planning-process' }],
  },
  {
    slug: 'run-of-show-for-company-events', category: 'corporate', draft: true, publishedAt: null,
    title: 'A run of show your DJ and emcee can actually use',
    excerpt: 'Write the music and microphone handoffs so a schedule change doesn’t strand a presenter onstage.',
    intro: 'The version of your schedule that goes to guests is not the version your show team needs. The cue version tells the DJ, emcee, and producer who is up next, what starts the music, and what to do if the previous speaker runs long.',
    sections: [
      { title: 'Write down who says “go”', text: 'Use one line for each award, walk-on, reveal, or break. Name the person who calls it and whether the operator listens on comms or watches for a visual signal. Include track name, clean version if required, start point, and fade or hard stop. A rehearsal makes those details much cheaper to fix.' },
      { title: 'Label the pieces that can move', text: 'A sponsor reveal or media playback may need a hard start. Walk-in music, a break, or the open dance floor can often flex. Mark the distinction on the schedule, and give the DJ a recovery plan if the doors open late or a presenter goes missing.' },
      { title: 'Agree where the show hands off to the party', text: 'Pick one clear transition after the final remarks: for example, emcee thank-you, clean applause bed, then a full track. If your event has a game show, identify the host, scoring lead, and production contact separately; they do not have to be the same person.' },
    ],
    takeaway: ['Cue name and one person calling it.', 'Exact audio action, plus a clean fallback.', 'Who has the room if the program drifts.'],
    sources: [{ label: 'Make It Happen corporate production services', href: '/corporate-events' }, { label: 'How Make It Happen coordinates an event', href: '/make-it-happen#company-process' }],
  },
  {
    slug: 'arena-warmups-stoppages-and-intermissions', category: 'sports', draft: true, publishedAt: null,
    title: 'Warmup, whistle, intermission: three different jobs',
    excerpt: 'An arena DJ needs different tools for player energy, quick stoppages, and a themed intermission.',
    intro: 'A warmup set can build over several songs. A short stoppage may only leave time for a hook. An intermission may carry a program of its own. Treating all three as one playlist makes it harder for the sound to serve the game.',
    sections: [
      { title: 'Ask what the players want for warmups', text: 'Jordan describes varying Minnesota Wild sets from game to game around what players request. For your own game, ask the team or producer for the musical direction before doors, then separate must-play cues from tracks the DJ can swap as the rink fills.', source: { label: 'Jordan’s Stadium DJ interview', href: interview } },
      { title: 'Give short cues an easy exit', text: 'Mark the start of a recognizable phrase, keep approved clean edits close at hand, and agree who can cut the music when play resumes. What sounds exciting at a full chorus may be the wrong choice if your next video, referee announcement, or crowd prompt starts in seconds.' },
      { title: 'Build the theme into the intermission brief', text: 'The PWHL’s recap of Minnesota’s January 2026 Black History Celebration notes that DJ YS curated an arena set celebrating Black artists. For a themed night, confirm the music brief, participating performers, and handoff lengths with game presentation before assembling cues.', source: { label: 'PWHL event recap', href: leagueRecap } },
    ],
    takeaway: ['Brief the warmup set and the live stoppage cues separately.', 'Write the cut signal and fallback before doors.', 'Confirm who owns each intermission handoff.'],
    sources: [{ label: 'Jordan’s first-person Stadium DJ interview', href: interview }, { label: 'PWHL recap of Minnesota’s Black History Celebration', href: leagueRecap }],
  },
  {
    slug: 'opening-dj-set-for-a-live-show', category: 'live', draft: true, publishedAt: null,
    title: 'How to brief the DJ opening a live show',
    excerpt: 'Give the opener a time, an energy target, and a clean handoff instead of a rigid playlist.',
    intro: 'An opening DJ has a different assignment from a closer: help people settle in, then leave the headliner somewhere to go. Start the conversation with the bill, the schedule, and the kind of crowd you expect.',
    sections: [
      { title: 'Share how the night is billed', text: 'A standalone dance party and a warmup for a touring artist are different briefs. Boardwalk’s June 2026 anniversary listing billed DJ YS as the night’s featured music. If you’re booking an opener instead, say plainly who follows and whether there are tracks, tempos, or signature records to save for that artist.', source: { label: 'Boardwalk’s official listing', href: boardwalk } },
      { title: 'Agree on the last five minutes', text: 'Ask whether the headliner wants a slow build, a mic introduction, or a clean stop. Set the hard-out time with stage management and decide how the DJ will get a cue if the headliner is delayed. If the DJ must also speak, confirm which mic and who controls its level.' },
      { title: 'Check the actual booth', text: 'Share the mixer or controller model, usable inputs, monitor placement, bedroom-to-stage gear changes, and whether a technician is available. If the booth is shared, fit the changeover into the schedule instead of expecting it to disappear between songs.' },
    ],
    takeaway: ['Who plays before and after, with hard start/end times.', 'What the dance floor should feel like just before the handoff.', 'Booth gear, mic assignment, and the person calling stage.'],
    sources: [{ label: 'Boardwalk Kitchen & Bar’s official DJ YS listing', href: boardwalk }, { label: 'DJ YS live and nightlife bookings', href: '/live' }],
  },
] as const satisfies readonly ReviewNote[];

export type PublicEditorialPost = EditorialPost & { draft?: boolean };
export function withReviewFieldNotes(
  published: readonly PublicEditorialPost[], category?: EditorialCategory, limit = 100,
  env = process.env.VERCEL_ENV, branch = process.env.VERCEL_GIT_COMMIT_REF,
  publishedSlugs: readonly string[] = [],
): PublicEditorialPost[] {
  const seen = new Set([...published.map(post => post.slug), ...publishedSlugs]);
  const catalog = isIntegratedReview(env, branch) ? notes.filter(note => !seen.has(note.slug)) : [];
  return pickEditorialPosts([...published, ...catalog], category, limit);
}

export function reviewFieldNote(slug: string, env = process.env.VERCEL_ENV, branch = process.env.VERCEL_GIT_COMMIT_REF): ReviewNote | undefined {
  return isIntegratedReview(env, branch) ? notes.find(note => note.slug === slug) : undefined;
}

export function reviewFieldNoteSlugs(category?: EditorialCategory, env = process.env.VERCEL_ENV, branch = process.env.VERCEL_GIT_COMMIT_REF) {
  return isIntegratedReview(env, branch) ? notes.filter(note => !category || note.category === category).map(note => note.slug) : [];
}

