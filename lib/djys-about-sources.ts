// Specific, source-linked moments for the protected About treatment. Do not infer
// booking titles, exclusivity, first-tour ranking, or the date the camera fired.
export const careerSources = {
  archives: 'https://www.instagram.com/dj_ys/',
  sportInterview: 'https://sportplaylists.com/stadium-dj-of-the-week-71-jordan-townsend-minnesota-wild/',
  frostTeam: 'https://www.thepwhl.com/en/teams/minnesota-frost/community/black-history-celebration/2026',
  frostRecap: 'https://www.thepwhl.com/en/news/2026/february/2/pwhl-celebrates-black-history-with-games-and-activations-across-the-league',
  boardwalk: 'https://www.boardwalkmn.com/events/dance-party-w-dj-ys',
} as const;

export const documentedCareer = [
  { time: '2020', date: '2020', title: 'Minnesota Wild game nights', copy: 'Jordan says he started with the Wild in 2020. In the same interview he describes building game-night sets around what players ask for.', sources: [{ href: careerSources.sportInterview, label: 'Jordan’s Stadium DJ interview' }] },
  { time: 'Jan 21, 2026', date: '2026-01-21', title: 'Minnesota Frost Unity Game', copy: 'At the Black History Celebration, DJ YS curated an arena set celebrating Black artists.', sources: [{ href: careerSources.frostTeam, label: 'Official Minnesota Frost event page' }, { href: careerSources.frostRecap, label: 'PWHL event recap' }] },
  { time: 'Jun 13, 2026', date: '2026-06-13', title: 'Boardwalk anniversary in Shakopee', copy: 'Boardwalk Kitchen & Bar listed DJ YS at The Stable for its one-year anniversary dance party.', sources: [{ href: careerSources.boardwalk, label: 'Boardwalk’s official event listing' }] },
] as const;

