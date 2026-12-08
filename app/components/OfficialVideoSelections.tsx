'use client';
import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
const videos={
 corporate:[
  {id:'SQJx8i9Y0SM',title:'FOX 9 at the Minnesota State Fair',original:'Best compliment ever by Fox 9 News anchor Timothy Blotz !!',date:'September 8, 2016',length:'5:17',copy:'A DJ YS appearance for FOX 9, shared on Jordan’s own channel.'},
  {id:'wGhA6IKZxg8',title:'H&M Grand Opening Woodbury Lake',original:'H&M Grand Opening Woodbury Lake',date:'January 15, 2019',length:'0:44',copy:'A retail opening, in the mix. Footage published by DJ YS.'}
 ],
 mix:[{id:'BppoPMhrifA',title:'I just wanna SHUFFLE (House Mix)',original:'I just wanna SHUFFLE (House Mix)',date:'December 14, 2020',length:'31:40',copy:'A full-length house mix from DJ YS. Press play and settle into the selection.'}]
};
export function OfficialVideoSelections({kind}:{kind:'corporate'|'mix'}){
 const [loaded,setLoaded]=useState<string[]>([]);
 if(kind==='corporate')return <section className="ys-official-videos ys-corporate-sources" aria-label="Corporate event sources"><header><p>FROM DJ YS’S OFFICIAL CHANNEL</p><h2>Event appearances.</h2></header><div className="ys-official-video-grid">{videos.corporate.map(video=><article key={video.id}><p className="ys-official-date">{video.date}</p><h3>{video.title}</h3><p>{video.copy}</p><a href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noopener noreferrer">Watch the source on YouTube <ArrowUpRight aria-hidden="true"/></a></article>)}</div></section>;
 return <section data-media-slot="music-house-mix" className={`ys-official-videos ys-official-${kind}`} aria-label="In the mix with DJ YS"><header><p>DJ YS / FROM THE OFFICIAL CHANNEL</p><h2>The house session.</h2><span>One DJ. A full-length session.</span></header><div className="ys-official-video-grid">{videos[kind].map(video=><article key={video.id}><div className="ys-official-player" style={{aspectRatio:"16 / 9"}}>{loaded.includes(video.id)?<iframe src={`https://www.youtube-nocookie.com/embed/${video.id}?rel=0`} title={video.original} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>:<button type="button" onClick={()=>setLoaded(current=>[...current,video.id])} aria-label={`Load YouTube player: ${video.title}`}><span className="ys-official-play" aria-hidden="true">▶</span><strong>{video.title}</strong><small>Load player · {video.length}</small></button>}</div><p className="ys-official-date">DJ YS · {video.date}</p><h3>{video.title}</h3><p>{video.copy}</p><a href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noopener noreferrer">Watch on YouTube <ArrowUpRight aria-hidden="true"/></a></article>)}</div><p className="ys-official-disclosure">Players connect to YouTube only when you choose to load them. If a player is unavailable, use the YouTube link.</p></section>
}
