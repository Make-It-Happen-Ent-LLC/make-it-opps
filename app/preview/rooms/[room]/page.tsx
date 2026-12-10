import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { roomAssistHref, roomsPreviewEnabled } from "@/lib/rooms-booking";
import { roomContent, roomOrder, type RoomId } from "./room-content";
import s from "./destination.module.css";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ room: string }> };
type Room = (typeof roomContent)[RoomId];
type Still = { path: string; alt: string; caption: string; position?: string };
const getRoom = (slug: string) => roomOrder.includes(slug as RoomId) ? roomContent[slug as RoomId] : null;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (!roomsPreviewEnabled(process.env.VERCEL_ENV, process.env.NODE_ENV)) notFound();
  const room = getRoom((await params).room);
  return { robots: { index: false, follow: false }, title: room ? `${room.edition} | DJ YS` : "Room not found", description: room?.intro };
}

function Arrow({ direction = "out" }: { direction?: "out" | "down" | "back" }) {
  const paths = { out: "M3 13 13 3M5 3h8v8", down: "M8 2v11m-5-5 5 5 5-5", back: "M14 8H3m5-5L3 8l5 5" };
  return <svg width="17" height="17" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d={paths[direction]} stroke="currentColor" strokeWidth="1.35"/></svg>;
}

function Photo({ shot, className, eager = false, mark, scroll = false }: { shot: Still; className?: string; eager?: boolean; mark?: string; scroll?: boolean }) {
  return <figure className={`${s.still} ${className ?? ""}`} data-motion={scroll ? "scene" : undefined}>
    <div className={s.mediaBox}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={shot.path} alt={shot.alt} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} style={shot.position ? { objectPosition: shot.position } : undefined}/>
    </div>
    <figcaption>{mark && <span>{mark}</span>}{shot.caption}</figcaption>
  </figure>;
}

function Film({ clip, mark, className, portrait = false }: { clip: Room["feature"]; mark: string; className?: string; portrait?: boolean }) {
  if (!clip.film) return null;
  return <figure className={`${s.film} ${className ?? ""}`} data-portrait={portrait ? "true" : undefined}>
    <video poster={clip.path} controls playsInline preload="none" aria-label={clip.alt}><source src={clip.film} type="video/mp4"/></video>
    <figcaption><span>{mark}</span>{clip.caption}</figcaption>
  </figure>;
}

function DetailList({ items }: { items: readonly (readonly [string, string])[] }) {
  return <ol className={s.details}>{items.map(([title, body], index) => <li key={title}><span>{String(index + 1).padStart(2, "0")}</span><div><h3>{title}</h3><p>{body}</p></div></li>)}</ol>;
}

function RoomNav({ room }: { room: Room }) {
  return <header className={s.navShell}>
    <Link className={s.home} href="/preview/rooms"><Arrow direction="back"/> <span>DJ YS <b> / </b> THE ROOMS</span></Link>
    <nav aria-label="The rooms">{roomOrder.map(id => <Link key={id} prefetch={false} href={`/preview/rooms/${id}`} aria-current={id === room.id ? "page" : undefined}><span>{roomContent[id].number}</span> {roomContent[id].label}</Link>)}</nav>
    <Link className={s.topCta} prefetch={false} href={`/booking?event=${room.event}`}>Check your date <Arrow/></Link>
  </header>;
}

function Reservation({ room, line }: { room: Room; line: string }) {
  return <section className={s.reservation} aria-labelledby="booking-title">
    <div><p className={s.label}>{room.edition} / inquiries</p><h2 id="booking-title">{room.inquiry}</h2><p className={s.bookingLine}>{line}</p></div>
    <div className={s.actionStack}><Link className={s.book} prefetch={false} href={`/booking?event=${room.event}`}>Check your date <Arrow/></Link><Link className={s.assist} prefetch={false} href={roomAssistHref(room.id)}>Need help choosing what to book?</Link></div>
  </section>;
}

function Arena({ room }: { room: Room }) {
  return <>
    <section className={s.arenaCover} aria-labelledby="room-title">
      <Photo shot={{ path: "/media/arena-hero-poster.jpg", alt: "DJ YS working the decks above the Minnesota Wild ice", caption: "MN WILD / GAME PRESENTATION", position: "67% 46%" }} eager scroll className={s.arenaPhoto} mark="01" />
      <div className={s.arenaType}><p className={s.label}>SPORTS & ARENA DJ <span> / </span> MINNESOTA</p><h1 id="room-title">Make the whole<br/><em>building move.</em></h1><a href="#behind-the-cues" className={s.chapterLink}>Behind the cues <Arrow direction="down"/></a></div>
    </section>
    <div className={s.scoreline}><span>THE RUN OF SHOW</span><span>WARMUP</span><span>PLAYER ENTRANCES</span><span>IN-GAME CUES</span></div>
    <section id="behind-the-cues" className={s.arenaControl} aria-labelledby="arena-story">
      <div className={s.arenaScript}><p className={s.label}>02 / BEHIND THE CUES</p><h2 id="arena-story">Read the game.<br/>Read the room.</h2><p>Jordan DJs for the Minnesota Wild and Minnesota Frost. His job is to know when the building needs a lift, when it needs a reset, and when to get out of the way.</p></div>
      <Film clip={room.feature} mark="GAME NIGHT" className={s.arenaFilm}/>
      <DetailList items={[["Before puck drop", "Build energy through warmups and land player entrances on cue."], ["Between plays", "Work with game presentation on timeouts, crowd moments and fast resets."], ["Before the doors open", "Confirm timing, handoffs and audio with the production team."]]}/>
    </section>
    <Reservation room={room} line="Send the venue, game date and the moments you want to hit."/>
  </>;
}

function Weddings({ room }: { room: Room }) {
  return <>
    <section className={s.weddingCover} aria-labelledby="room-title">
      <div className={s.weddingMast}><span>Make It Happen Entertainment</span><span>MINNESOTA · WEDDINGS</span></div>
      <h1 id="room-title">Your people.<br/><em>Your night.</em></h1>
      <p>Ceremony music, the first dance, and a floor full of people you love.</p>
      <Photo shot={{ ...room.hero, position: undefined }} className={s.weddingPrint} eager mark="I." />
      <a href="#the-reception" className={s.chapterLink}>How the night unfolds <Arrow direction="down"/></a>
    </section>
    <section id="the-reception" className={s.weddingSpread} aria-labelledby="wedding-story">
      <div className={s.weddingLetter}><p className={s.label}>II. / THE RECEPTION</p><h2 id="wedding-story">The music fits<br/><em>the moment.</em></h2><p>Tell us which songs have a story and which ones you never want to hear. We coordinate with your planner so the introductions, toasts, first dance and open floor each get their own moment.</p><DetailList items={[["The ceremony", "Processional, recessional and the cues in between."], ["The first dance", "Introductions, toasts and space for the song you chose."], ["The open floor", "Live mixing that follows your guests, not a fixed playlist."]]}/></div>
      <Film clip={room.feature} mark="THE FIRST DANCE" className={s.weddingFilm} portrait/>
    </section>
    <Reservation room={room} line="Share your date and venue, even if the song list isn’t ready."/>
  </>;
}

function Live({ room }: { room: Room }) {
  const decks = { path: "/media/redesign/live-booth-1280.webp", alt: "DJ YS at the decks in a separate live room", caption: "THE DECKS / DJ YS", position: "52% 48%" };
  return <>
    <section className={s.liveCover} aria-labelledby="room-title">
      <div className={s.liveType}><p className={s.label}>DJ YS / LIVE MUSIC & NIGHTLIFE</p><h1 id="room-title">Play the<br/>room<span>.</span></h1><p>Club sets, artist support and opening sets.</p><a href="#the-set" className={s.chapterLink}>See the set <Arrow direction="down"/></a></div>
      <Photo shot={room.hero} className={s.liveCrowd} mark="SIDE A" eager scroll/>
      <div className={s.liveSpine} aria-hidden="true">THE ROOM <span>•</span> THE BOOTH</div>
    </section>
    <section id="the-set" className={s.liveSpread} aria-labelledby="live-story">
      <Photo shot={decks} className={s.liveDecks} mark="SIDE B" scroll/>
      <div><p className={s.label}>THE DJ’S SIDE OF THE ROOM</p><h2 id="live-story">What happens<br/>between records.</h2><p>Sometimes the floor wants one more chorus. Sometimes it needs the song nobody saw coming. Jordan reads the room, works with the artist’s team, and decides in real time.</p><DetailList items={[["Clubs & late-night rooms", "Open the floor and build the set around the crowd."], ["Artist support", "Give the next artist a room that’s already with them."], ["Live sets & mic work", "Keep the energy between records and handoffs."]]}/></div>
    </section>
    <section className={s.liveSignal} aria-label="A live set at the Palace"><Film clip={room.feature} mark="LIVE CUT" portrait/><p><span className={s.label}>FROM THE ARCHIVE</span><strong>The Palace.</strong><span>Footage from an opening set.</span></p></section>
    <Reservation room={room} line="Send the venue, slot length and lineup so we can talk through the right set."/>
  </>;
}

function Corporate({ room }: { room: Room }) {
  return <>
    <section className={s.corpCover} aria-labelledby="room-title">
      <div className={s.corpMast}><p className={s.label}>MAKE IT HAPPEN ENTERTAINMENT</p><h1 id="room-title">Beyond the<br/><em>ballroom.</em></h1><div><p>DJ and show cues for brand activations, live programs and company events.</p><a href="#the-brief" className={s.chapterLink}>See what we handle <Arrow direction="down"/></a></div></div>
      <Photo shot={{ ...room.hero, position:"50% 39%" }} mark="01 / IN THE FIELD" className={s.corpTruck} eager scroll />
    </section>
    <section id="the-brief" className={s.corpBrief} aria-labelledby="corporate-story">
      <div className={s.corpCopy}><p className={s.label}>02 / THE PROGRAM</p><h2 id="corporate-story">Know the cues.<br/>Bring the energy.</h2><p>We work from your run of show so the launch, walk-ons and awards land on cue. When the program ends, the set can turn into a party without missing a beat.</p><DetailList items={[["Brand activations", "Music that serves the product moment, from show floors to outdoor events."], ["Awards & live programs", "Coordinate walk-ons, transitions and timing with the show caller."], ["Company parties & game shows", "Build energy for a team event or open up the dance floor."]]}/></div>
      <Photo shot={room.feature} mark="02 / SEPARATE FIELD PHOTO" className={s.corpDelta}/>
    </section>
    <Reservation room={room} line="Bring your run of show, an early brief, or just a date and venue."/>
  </>;
}

const layouts = { arena: Arena, weddings: Weddings, live: Live, corporate: Corporate };

export default async function RoomDestination({ params }: Props) {
  if (!roomsPreviewEnabled(process.env.VERCEL_ENV, process.env.NODE_ENV)) notFound();
  const room = getRoom((await params).room);
  if (!room) notFound();
  const Layout = layouts[room.id];
  const next = roomContent[roomOrder[(roomOrder.indexOf(room.id) + 1) % roomOrder.length]];
  return <main className={s.page} data-scene={room.id}>
    <RoomNav room={room}/>
    <Layout room={room}/>
    <footer className={s.footer}><Link href="/preview/rooms"><Arrow direction="back"/> All rooms</Link><Link href={`/preview/rooms/${next.id}`} prefetch={false}>Next: {next.label} <Arrow/></Link></footer>
  </main>;
}
