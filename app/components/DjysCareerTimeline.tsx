const moments = [
  { date: '2020', label: '2020', title: 'Game nights with the Wild',
    copy: 'Jordan began working Minnesota Wild game nights in 2020.',
    source: 'https://sportplaylists.com/stadium-dj-of-the-week-71-jordan-townsend-minnesota-wild/',
    sourceLabel: 'Jordan’s Stadium DJ interview' },
  { date: '2026-01-21', label: 'Jan 2026', title: 'Minnesota Frost Unity Game',
    copy: 'Curated an arena set celebrating Black artists.',
    source: 'https://www.thepwhl.com/en/news/2026/february/2/pwhl-celebrates-black-history-with-games-and-activations-across-the-league',
    sourceLabel: 'PWHL event recap' },
  { date: '2026-10', label: 'Oct 2026', title: 'After dark at the Boardwalk',
    copy: 'On the lineup for Terror on the Track in Shakopee.',
    source: 'https://www.fox9.com/news/things-do-minnesota-5-things-do-weekend-oct-30-nov-1',
    sourceLabel: 'FOX 9 event listing' },
] as const;

export function DjysCareerTimeline() {
  return <section aria-labelledby="djys-career-title" className="djys-career mh-wrap">
    <header><p className="mh-mono">DJ YS / The artist</p><h2 id="djys-career-title">A few rooms that made me.</h2><p>Official DJ for the Minnesota Wild and Minnesota Frost. Lead DJ for <a href="https://www.instagram.com/1bdifferent/">Be Different</a>.</p></header>
    <ol>{moments.map(moment => <li key={moment.date}>
      <time dateTime={moment.date}>{moment.label}</time>
      <h3>{moment.title}</h3>
      <p>{moment.copy}</p>
      <a href={moment.source}>{moment.sourceLabel}</a>
    </li>)}</ol>
  </section>;
}
