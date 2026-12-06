/* eslint-disable @next/next/no-img-element -- Explicit native srcsets retain local original-derived files without a second image service. */
export type StudioPhotoName='performance'|'corporate'|'artist-smile'|'live-stage'|'wedding';
const widths:Record<StudioPhotoName,number[]>={performance:[768,1600,2400,2800],corporate:[768,1600,2400,2800],'artist-smile':[768,1600,2400],'live-stage':[768,1600,2400,2800],wedding:[768,1600,2400,2800]};
/** Width variants are downsampled from inspected camera originals; never enlarged. */
export function StudioPhoto({name,alt,sizes='100vw',priority=false,position='center'}:{name:StudioPhotoName;alt:string;sizes?:string;priority?:boolean;position?:string}){
 const variants=widths[name];
 return <img className="st-original-image" src={`/media/studio-originals/${name}-${variants.at(-1)}.webp`} srcSet={variants.map(width=>`/media/studio-originals/${name}-${width}.webp ${width}w`).join(', ')} sizes={sizes} alt={alt} loading={priority?'eager':'lazy'} fetchPriority={priority?'high':undefined} decoding="async" style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',objectPosition:position}}/>;
}
