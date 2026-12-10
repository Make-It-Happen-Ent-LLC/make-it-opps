export type RoomId = "arena" | "weddings" | "live" | "corporate";
type ImageReference = { path: `/media/${string}`; alt: string; caption: string };
type Room = {
  id: RoomId; label: string; edition: string; number: string;
  title: readonly [string, string]; intro: string;
  storyTitle: string; story: string; services: readonly [string, string, string];
  hero: ImageReference & { position: string };
  feature: ImageReference & { film?: `/media/${string}` };
  inquiry: string; event: "sports" | "wedding" | "nightlife" | "corporate";
};
export const roomOrder = ["arena", "weddings", "live", "corporate"] as const;

export const roomContent: Record<RoomId, Room> = {
  arena: {
    id: "arena", label: "Arena", edition: "Sports & arena", number: "01",
    title: ["Make the whole", "building move."],
    intro: "From the first warmup cue to the last horn. DJ YS works the spaces between the action without ever taking the focus off it.",
    storyTitle: "Read the game. Read the room.",
    story: "The music has a different job at every point in the game. Warmups need lift. A timeout needs a quick reset. The right cue can turn a crowd back into a home crowd. Jordan knows that rhythm from his work as a DJ for the Minnesota Wild and Minnesota Frost.",
    services: ["Warmups & player entrances", "In-game cues & crowd moments", "Game presentation team coordination"],
    hero: { path: "/media/dj-ys-wild-on-ice.jpeg", alt: "DJ YS on the ice in a Minnesota Wild arena", caption: "Minnesota Wild / on the ice", position: "50% 40%" },
    feature: { path: "/media/owner-selects/arena-jersey.jpeg", alt: "Jordan Townsend at the arena in a Minnesota Wild jersey", caption: "DJ YS / the arena", film: "/media/arena-hero-original-720.mp4" },
    event: "sports", inquiry: "Tell us what’s on the schedule."
  },
  weddings: {
    id: "weddings", label: "Weddings", edition: "Weddings", number: "02",
    title: ["Your people.", "Your night."],
    intro: "Keep the ceremony intimate, give the first dance its space, then open the floor in a way that feels like you.",
    storyTitle: "A night that sounds like you.",
    story: "Tell us the songs with history, what your friends grew up dancing to, and what should stay off the list. Make It Happen Entertainment builds the night around that. We’ll work through the handoffs with your planner so you’re not the one watching the clock.",
    services: ["Ceremony cues & reception sound", "Introductions, toasts & first dances", "Open-format reception sets"],
    hero: { path: "/media/redesign/wedding-first-dance-1280.webp", alt: "A couple shares a first dance at their wedding reception", caption: "Make It Happen / the first dance", position: "50% 55%" },
    feature: { path: "/media/redesign/wedding-first-dance-1280.webp", alt: "A wide view of the wedding reception during a first dance", caption: "Make Space for the Moment / dance floor footage", film: "/media/redesign/wedding-first-dance-silent.mp4" },
    event: "wedding", inquiry: "What do you want the night to feel like?"
  },
  live: {
    id: "live", label: "On Stage", edition: "Nightlife & live music", number: "03",
    title: ["Play the room.", "Not a script."],
    intro: "Warm up the doors, hold a dance floor, or give the next artist a room that’s already with them.",
    storyTitle: "What happens between records.",
    story: "A live set is a conversation. Sometimes the best move is to leave a record in for a little longer. Sometimes it’s the switch nobody saw coming. Jordan listens to the room and makes that call in real time.",
    services: ["Clubs & late-night events", "Artist support & opening sets", "Live DJ sets & mic work"],
    hero: { path: "/media/redesign/live-crowd-wide-1280.webp", alt: "A wide view of the crowd during a DJ YS live set", caption: "DJ YS / live room", position: "50% 30%" },
    feature: { path: "/media/selected/live-palace-opening-set-poster.jpg", alt: "Footage from a live opening set at the Palace", caption: "The Palace / opening set", film: "/media/selected/live-palace-opening-set.mp4" },
    event: "nightlife", inquiry: "Give us the room, the lineup and the time."
  },
  corporate: {
    id: "corporate", label: "Corporate", edition: "Brand & corporate events", number: "04",
    title: ["Beyond the", "ballroom."],
    intro: "Music for the launch, the walk-on, the show floor, and the point in the night when the agenda can finally go away.",
    storyTitle: "Know the cues. Bring the energy.",
    story: "A brand activation and an awards dinner don’t need the same set. Make It Happen Entertainment works from your run of show, gets the handoffs straight with production, and mixes live when the room calls for it.",
    services: ["Brand activations & trade shows", "Walk-ons, awards & transitions", "Corporate parties & team game shows"],
    hero: { path: "/media/selected/redbull-vehicle-original.jpeg", alt: "A Red Bull event vehicle at an outdoor brand activation", caption: "Red Bull / outdoor activation", position: "49% 50%" },
    feature: { path: "/media/selected/corporate-namm-booth-poster.jpg", alt: "DJ booth at a separate NAMM show-floor event", caption: "NAMM / separate show-floor assignment", film: "/media/selected/corporate-namm-booth.mp4" },
    event: "corporate", inquiry: "Show us the brief or the run of show."
  }
};
