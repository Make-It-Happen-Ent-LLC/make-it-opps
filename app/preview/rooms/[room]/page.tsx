import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { roomAssistHref, roomsPreviewEnabled } from "@/lib/rooms-booking";

export const dynamic = "force-dynamic";
import { roomContent, roomOrder, type RoomId } from "./room-content";
import s from "./destination.module.css";

type Props = { params: Promise<{ room: string }> };
const getRoom = (slug: string) => roomOrder.includes(slug as RoomId) ? roomContent[slug as RoomId] : null;

const metadata: Metadata = { robots: { index: false, follow: false } };
export async function generateMetadata({params}: Props): Promise<Metadata> {
  if (!roomsPreviewEnabled(process.env.VERCEL_ENV, process.env.NODE_ENV)) notFound();
  const room = getRoom((await params).room);
  return { ...metadata, title: room ? `${room.edition} | DJ YS` : "Room not found | DJ YS", description: room?.intro };
}

export function generateStaticParams() {
  return roomOrder.map(room => ({room}));
}

function Arrow({down = false}: {down?: boolean}) {
  return <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d={down ? "M8 2v11M3 8l5 5 5-5" : "M3 13 13 3M4 3h9v9"} stroke="currentColor" strokeWidth="1.3"/>
  </svg>;
}

export default async function RoomDestination({params}: Props) {
  if (!roomsPreviewEnabled(process.env.VERCEL_ENV, process.env.NODE_ENV)) notFound();
  const room = getRoom((await params).room);
  if (!room) notFound();
  const next = roomContent[roomOrder[Number(room.number) % roomOrder.length]];
  const bookingLink = `/booking?event=${room.event}`;
  const studio = room.id === "weddings" || room.id === "corporate" ? "MAKE IT HAPPEN" : "DJ YS";
  return <main className={s.page} data-scene={room.id}>
    <header className={s.header}>
      <Link href="/preview/rooms" className={s.logo}>DJ<span>YS</span><span className={s.pipe}>/</span> THE ROOMS</Link>
      <nav aria-label="The rooms" className={s.nav}>
        {roomOrder.map(id => <Link key={id} href={`/preview/rooms/${id}`} aria-current={id === room.id ? "page" : undefined}>{roomContent[id].label}</Link>)}
      </nav>
      <Link href={bookingLink} className={s.headerBooking}>Book this room <Arrow/></Link>
    </header>

    <section className={s.hero} aria-labelledby="hero-title">
      <div className={s.heroCopy}>
        <p className={s.eyebrow}><span>ROOM {room.number} / 04</span>{room.edition}</p>
        <h1 id="hero-title">{room.title[0]}<br/><em>{room.title[1]}</em></h1>
        <p className={s.intro}>{room.intro}</p>
        <a href="#field-notes" className={s.down}>Into the room <Arrow down/></a>
      </div>
      <figure className={s.heroFigure}>
        {/* Same-origin originals. Use native asset URLs handled by the media route. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={room.hero.path} alt={room.hero.alt} fetchPriority="high" style={{objectPosition: room.hero.position}}/>
        <figcaption><span>01</span> {room.hero.caption}</figcaption>
      </figure>
    </section>

    <section id="field-notes" className={s.story} aria-labelledby="story-title">
      <div className={s.storyLabel}><span>FIELD NOTES</span><span>{studio} / {room.number}</span></div>
      <div className={s.editorial}>
        <h2 id="story-title">{room.storyTitle}</h2>
        <p>{room.story}</p>
      </div>
      <figure className={s.feature}>
        {room.feature.film ?
          <video poster={room.feature.path} controls playsInline preload="none" aria-label={room.feature.alt}><source src={room.feature.film} type="video/mp4"/></video>
          : /* eslint-disable-next-line @next/next/no-img-element */
          <img src={room.feature.path} alt={room.feature.alt} loading="lazy"/>}
        <figcaption><span>02</span> {room.feature.caption}</figcaption>
      </figure>
      <div className={s.services}>
        <h3>In the booth</h3>
        <ol>{room.services.map((service, i) => <li key={service}><span>0{i+1}</span>{service}</li>)}</ol>
      </div>
    </section>

    <section className={s.booking} aria-labelledby="booking-title">
      <div><p className={s.eyebrow}>BOOKING / {room.edition}</p><h2 id="booking-title">{room.inquiry}</h2><Link href={roomAssistHref(room.id)} className={s.assistLink}>Not sure which booking fits?</Link></div>
      <Link href={bookingLink} className={s.bookingButton}>Check your date <Arrow/></Link>
    </section>
    <footer className={s.footer}>
      <Link href="/preview/rooms">← All rooms</Link>
      <Link href={`/preview/rooms/${next.id}`}>Next: {next.label} <Arrow/></Link>
    </footer>
  </main>;
}
