const scenes = [
 ['04-reception-reveal','A room with presence'],
 ['13-outdoor-tent','Under the evening sky'],
 ['15-integrated-dj-booth','Music belongs in the room'],
];
export function WeddingCreative(){return <section className="ys-wedding-library" id="wedding-possibilities"><p>MAKE IT HAPPEN ENTERTAINMENT / THE POSSIBILITIES</p><h2>Set the mood.<br/>Make the moment.</h2><p>Music, lighting and the room work together. Start with the feeling you want, then shape the details around your celebration.</p><p className="creative-note">Illustrative wedding creative. These generated scenes explore atmosphere and are not photographs of real DJ YS events.</p><div className="ys-wedding-library-grid">{scenes.map(([id,title])=><figure key={id}><picture><source media="(max-width:760px)" srcSet={`/media/weddings/creative/${id}-640.webp`}/><img src={`/media/weddings/creative/${id}-1280.webp`} alt={`AI-generated wedding concept: ${title.toLowerCase()}`} width={1280} height={853} loading="lazy"/></picture><figcaption>{title}</figcaption></figure>)}</div></section>}
