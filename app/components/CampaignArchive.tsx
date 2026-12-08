import Image from 'next/image';

const REELS: Record<string, { image: string; width: number; height: number; alt: string; place: string; title: string; description: string }> = {
  'corporate-events':{image:'yahoo',width:1260,height:847,alt:'Jordan in a yellow shirt at the decks at a Yahoo event',place:'Yahoo event / From the archive',title:'When the brand has a room.',description:'The setting changes. The music still has to fit the people, the program, and the moment.'},
  sports:{image:'frozen-fest',width:1099,height:1320,alt:'Jordan at his workstation with the NCAA Frozen Fest sign behind him',place:'Frozen Fest / From the archive',title:'The energy outside the rink.',description:'Arena work also happens off the ice, from fan events to the moments around the game.'},
  live:{image:'palace',width:743,height:1320,alt:'Crowd and DJ booth under magenta lights in the Palace Theatre archive clip',place:'The Palace / From the archive',title:'From the booth, not the balcony.',description:'A real view of what the room feels like from behind the decks.'},
  music:{image:'mission',width:743,height:1320,alt:'Crowd beyond an illuminated mixing desk in the Mission clip',place:'Mission / From the archive',title:'Music is live here.',description:'The set answers the crowd. The crowd answers back.'},
  about:{image:'x-games',width:1260,height:709,alt:'Jordan wearing headphones and mixing behind the decks at the X Games',place:'X Games, Ventura / From the archive',title:'Jordan, in his element.',description:'Headphones on, hands at the controls, and one eye on the room.'},
};

export function CampaignArchive({ routeKey }: { routeKey: string }) {
  const reel=REELS[routeKey];
  if (!reel) return null;
  return <section className="finish-archive" aria-label="From the DJ YS archive">
    <figure><Image src={'/media/campaign/'+reel.image+'.webp'} width={reel.width} height={reel.height} alt={reel.alt}
      unoptimized loading="lazy" fetchPriority="low" sizes="(max-width: 760px) 100vw, 60vw"/><figcaption>{reel.place}</figcaption></figure>
    <div className="finish-archive-details"><p className="st-label">From the real room</p><h2>{reel.title}</h2><p>{reel.description}</p></div>
  </section>;
}
