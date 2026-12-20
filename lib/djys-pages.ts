export type DjYsPage = {
  title: string;
  description: string;
  label: string;
  headline: string;
  intro: string;
  proof: string;
  sections: Array<{ title: string; body: string; points?: string[] }>;
  cta: string;
  ctaHref: string;
  theme: 'wedding' | 'corporate' | 'live' | 'editorial' | 'legal';
  noindex?: boolean;
};

export const djYsPages: Record<string, DjYsPage> = {
  "weddings": {
    "title": "Wedding DJ Experience",
    "description": "Wedding DJ and emcee services in the Twin Cities, with music, key moments and a dance floor planned around your people.",
    "label": "MAKE IT HAPPEN ENTERTAINMENT / WEDDINGS",
    "headline": "A packed floor. A night that still feels like you.",
    "intro": "Wedding DJ and emcee services in Minneapolis and the Twin Cities, shaped around your people by Make It Happen Entertainment and DJ YS.",
    "proof": "The best dance floors are not copied from another couple. They are planned with context, then shaped live as the room changes.",
    "sections": [
      {
        "title": "Personal music architecture",
        "body": "The music plan starts with the people in the room—not a recycled wedding playlist.",
        "points": [
          "Must-plays and do-not-plays",
          "Cultural and generational context",
          "Special moments and transitions",
          "Live reading of the room"
        ]
      },
      {
        "title": "A clean run of show",
        "body": "DJ YS coordinates with the planner, venue, photographer, and key vendors so announcements and moments land on time.",
        "points": [
          "Timeline collaboration",
          "Name pronunciation and cue review",
          "Backup and technical planning",
          "Clear event-week confirmation"
        ]
      },
      {
        "title": "The dance floor result",
        "body": "Arena instincts become personal-event control: deliberate pacing, responsive choices, and a final hour that feels earned."
      }
    ],
    "cta": "Check your wedding date",
    "ctaHref": "/booking?event=wedding",
    "theme": "wedding"
  },
  "weddings/planning-process": {
    "title": "Wedding Planning Process",
    "description": "A clear DJ YS planning process from inquiry through the last song.",
    "label": "PLANNING PROCESS",
    "headline": "Your people. Your music. A clear plan.",
    "intro": "Start with what you know. As the booking moves forward, bring the music, people and event-day details into one shared plan.",
    "proof": "One clear planning path keeps the couple, planner, venue, music, timeline, and final decisions aligned.",
    "sections": [
      {
        "title": "Start with what matters",
        "body": "Share your date, venue and the moments you want music to carry. Still choosing a space or setting a budget? Tell us what is open. Jordan reviews availability and fit before any commitment.",
        "points": [
          "Ceremony, reception or both",
          "Guest count and musical priorities",
          "Planner contact, if you have one"
        ]
      },
      {
        "title": "Agree on the scope",
        "body": "Review the proposed DJ and emcee coverage, timing, audio and lighting needs together. The proposal and agreement define what is included; an inquiry alone does not reserve your date."
      },
      {
        "title": "Make it sound like you",
        "body": "After your booking is accepted, invited clients use the private planning space for music, timeline details and vendor contacts.",
        "points": [
          "Must-play and do-not-play songs",
          "Entrances, first dance and family moments",
          "Names, pronunciations and microphone preferences"
        ]
      },
      {
        "title": "Bring the plan together",
        "body": "Review the final cue sheet, venue requirements and contact list with Jordan. Confirm who can approve a timing change so the planner, photographer and DJ can stay aligned when the day moves."
      }
    ],
    "cta": "Check your wedding date",
    "ctaHref": "/booking?event=wedding",
    "theme": "wedding"
  },
  "weddings/planners-and-venues": {
    "title": "Wedding Planners and Venues",
    "description": "A clear working path for wedding planners and venues: timeline cues, sound requirements, access and one point of contact.",
    "label": "PLANNERS + VENUES",
    "headline": "A talent partner who protects the timeline.",
    "intro": "Share the working timeline and venue requirements early. Jordan can then plan the music, microphones and handoffs around the people responsible for the day.",
    "proof": "The planning process is designed to reduce scattered decisions, protect key cues, and make event-week coordination calm.",
    "sections": [
      {
        "title": "Send one useful brief",
        "body": "A date, venue and planning contact are enough to begin. Include the details you have, flag decisions still open and tell us when you need a proposal. We can confirm what is feasible before the timeline is final.",
        "points": [
          "Date, venue, guest count and planner contact",
          "Ceremony and reception spaces",
          "Load-in access, power and sound limits",
          "Proposal deadline and approval contact"
        ]
      },
      {
        "title": "Confirm the room requirements",
        "body": "Send outside-vendor rules and insurance requirements for review, along with load-in and teardown windows, power locations and sound limits, before the scope is agreed. If the ceremony and reception use different spaces, identify each setup and the time available to move between them. Coverage, equipment and venue approval are confirmed for the specific event."
      },
      {
        "title": "Give every cue an owner",
        "body": "Name the person who releases each entrance, confirms the photographer is ready and approves a change to the running order. Keep names, pronunciations, microphone handoffs and the final song on one working timeline. A shared cue sheet gives the planner, venue and DJ a clear place to check the next move."
      }
    ],
    "cta": "Check your date",
    "ctaHref": "/booking?event=wedding",
    "theme": "wedding"
  },
  "corporate-events": {
    "title": "Corporate and Special Events",
    "description": "Twin Cities DJ and emcee services for company celebrations, galas and brand events, with music shaped around the audience and run of show.",
    "label": "CORPORATE EVENTS / DJ YS",
    "headline": "Hit every cue. Move the room.",
    "intro": "DJ and emcee for Twin Cities galas, brand events and company celebrations. Share your run of show and I’ll plan the music and mic cues around it.",
    "proof": "High energy only works when the program, stakeholders, production team, and room stay in sync.",
    "sections": [
      {
        "title": "Galas and company celebrations",
        "body": "Give the formal program and the dance floor their own pace. Plan music around arrivals, dinner, recognition and the point when guests can let go.",
        "points": [
          "Audience tastes and content guidelines",
          "Speaker, award and microphone cues",
          "A deliberate transition into the celebration"
        ]
      },
      {
        "title": "Brand activations and event receptions",
        "body": "A retail opening, booth or networking reception needs music that supports conversation as well as attention. Align the sound, volume and announcements with the audience and the purpose of the space."
      },
      {
        "title": "A brief your production team can use",
        "body": "Share the run of show, AV contact and decision deadline. Clarify DJ and emcee coverage, technical responsibilities, sponsor cues and media permissions before the scope is agreed.",
        "points": [
          "Organization and event objective",
          "Venue, audience and production contact",
          "Single-day, multi-day or travel requirements",
          "Proposal deadline and purchasing process"
        ]
      }
    ],
    "cta": "Send an event brief",
    "ctaHref": "/booking?event=corporate",
    "theme": "corporate"
  },
  "live": {
    "title": "DJ YS Live",
    "description": "Watch DJ YS in live rooms and send a booking brief for club, stage, artist support or nightlife dates.",
    "label": "LIVE + NIGHTLIFE",
    "headline": "See DJ YS live.",
    "intro": "Live footage, room instincts and a clear route for promoters and talent buyers. Send the date, venue and production context to start the conversation.",
    "proof": "Live rooms move fast. The audience, production, timing, and recovery plan all have to move together.",
    "sections": [
      {
        "title": "Live formats",
        "body": "Clubs, stages, artist support, and large rooms each demand a different pace while keeping the audience connected."
      },
      {
        "title": "Production collaboration",
        "body": "DJ YS works with the real schedule, technical environment, stage team, and room—not an imaginary ideal setup."
      },
      {
        "title": "A useful booking brief",
        "body": "Send the date, venue, expected audience and performance format. Add the production contact, travel needs, media permissions and your decision timeline so the next conversation can be specific.",
        "points": ["Date, venue and set format", "Technical contact and stage schedule", "Travel, media rights and decision deadline"]
      }
    ],
    "cta": "Send an event brief",
    "ctaHref": "/booking?event=nightlife",
    "theme": "live"
  },
  "music": {
    "title": "DJ YS Mixes and Performance Archive",
    "description": "Hear a full-length DJ YS house mix and explore real performance footage from live, wedding, corporate and sports rooms in the Twin Cities and beyond.",
    "label": "MUSIC",
    "headline": "The room changes. The instinct stays.",
    "intro": "A full-length house session from DJ YS. Press play, spend some time with the selection, and hear where the next record takes it.",
    "proof": "A house session is one side of DJ YS. Each event gets its own music direction, shaped around the people and the occasion.",
    "sections": [
      {
        "title": "Bring the energy into your room",
        "body": "A club, a wedding and a company celebration each call for a different set. Share the audience, the atmosphere and what you want music to do for your event."
      }
    ],
    "cta": "Check your date",
    "ctaHref": "/booking?event=nightlife",
    "theme": "live"
  },
  "about": {
    "title": "About DJ YS",
    "description": "Meet Jordan Townsend, formerly DJ YoungStar and now DJ YS, a Twin Cities DJ working across arenas, live stages, weddings and corporate events.",
    "label": "JORDAN TOWNSEND / DJ YS",
    "headline": "One instinct. Every room.",
    "intro": "Jordan Townsend first performed as DJ YoungStar and now performs as DJ YS. Based in the Twin Cities, his work moves between arena nights, live stages, nightlife and personal celebrations.",
    "proof": "The scale changes from room to room. The discipline does not: prepare deeply, listen closely, and make the next decision count.",
    "sections": [
      {
        "title": "A feel for the room",
        "body": "The preparation starts with why people are coming together. Music, timing and microphone presence follow from that. When the event begins, listening to the room remains part of the work."
      },
      {
        "title": "Experience in context",
        "body": "In his Stadium DJ of the Week interview, Jordan describes his Minnesota Wild game-night work beginning in 2020. His published talent profile documents his wider performance background."
      },
      {
        "title": "The sound",
        "body": "Open-format, ears first. House and disco when the set is mine; hip-hop, R&B, throwbacks, dance, afrobeats, Latin and top 40 when the room asks for it. I read the floor and let the next record follow the people in front of me."
      },
      {
        "title": "Your event, with Jordan",
        "body": "Start with the date, the room and the people. Wedding and corporate services are presented through Make It Happen Entertainment. Together, the conversation shapes a clear event scope and music direction."
      }
    ],
    "cta": "Check your date",
    "ctaHref": "/booking",
    "theme": "editorial"
  },
  "make-it-happen": {
    "title": "Make It Happen Entertainment",
    "description": "Meet the Twin Cities company behind DJ YS’s wedding and corporate event services. Plan music, sound, emcee cues and venue handoffs with one point of contact.",
    "label": "THE COMPANY / TWIN CITIES",
    "headline": "Make It Happen Entertainment",
    "intro": "DJ and emcee services for weddings and company events. We plan the music, sound and handoffs with the people running your event, so Jordan can read the room when it’s time to play.",
    "proof": "From the first brief to the final cue, you know who’s handling the music and what happens next.",
    "sections": [
      {
        "title": "Start with the room",
        "body": "Tell us the date, venue, audience and what the music needs to do. We review fit and availability before discussing scope."
      },
      {
        "title": "Build a timeline together",
        "body": "Agree on the music direction, names and microphone moments. Coordinate sound, setup, announcements and handoffs with your planner, venue or production contact."
      },
      {
        "title": "Give the live set room to move",
        "body": "Jordan handles the music and microphone on the day. The timeline keeps the key moments in place while the live set follows your guests."
      }
    ],
    "cta": "Start your event brief",
    "ctaHref": "/booking",
    "theme": "editorial"
  },
  "press": {
    "title": "Press and Booking Information",
    "description": "Find the DJ YS biography, published career sources and the right contact for current press materials, event information and bookings in the Twin Cities.",
    "label": "PRESS + BOOKING",
    "headline": "DJ YS / Press & booking.",
    "intro": "Biography, selected sources and a route to current press imagery or booking information.",
    "proof": "The person behind the music. The sources behind the story.",
    "sections": [
      {
        "title": "Short biography",
        "body": "Jordan Townsend, known as DJ YS, is a Twin Cities DJ working across arena events, live stages, nightlife, weddings and corporate celebrations. Wedding and corporate services are presented through Make It Happen Entertainment."
      },
      {
        "title": "Press images & logos",
        "body": "Approved portraits, the DJ YS logo and the Make It Happen Entertainment mark are available for editorial use. Include your outlet, the intended use and your deadline. Press photos and the logo pack are available on request."
      },
      {
        "title": "Request materials",
        "body": "For portraits, logos, a biography, interview requests or technical information, choose Other in the contact form. Include your outlet or project, the materials you need and your deadline."
      },
      {
        "title": "For bookings",
        "body": "Include the date, venue, audience, event format, production contact, travel requirements, media usage and decision deadline."
      }
    ],
    "cta": "Request press materials",
    "ctaHref": "/booking?event=other",
    "theme": "editorial"
  },
  "contact": {
    "title": "Contact DJ YS",
    "description": "Contact DJ YS for weddings, corporate events, private events, live appearances, and talent booking.",
    "label": "CHECK YOUR DATE",
    "headline": "Tell us about the night.",
    "intro": "Start with what you know: the date, event, place, people, and the feeling you want the room to have.",
    "proof": "Your request enters the real review queue for a human response. It does not automatically guarantee a date or price.",
    "sections": [
      {
        "title": "Weddings",
        "body": "Share your date, venue, guest count, planning team, and priorities."
      },
      {
        "title": "Corporate",
        "body": "Include organization, event objective, audience, production environment, procurement deadline, and proposal due date."
      },
      {
        "title": "Live",
        "body": "Include venue, audience fit, current media, production, travel, rider, and hold process."
      }
    ],
    "cta": "Send request",
    "ctaHref": "#availability",
    "theme": "editorial"
  },
  "privacy": {
    "title": "Privacy",
    "description": "DJ YS website privacy notice.",
    "label": "LEGAL",
    "headline": "Privacy notice.",
    "intro": "DJ YS uses inquiry and event information only to review requests, communicate, plan, deliver events, and support authorized client collaboration.",
    "proof": "Private planning information and documents are restricted to authorized team members and invited event participants.",
    "sections": [
      {
        "title": "Information collected",
        "body": "Contact details, event details, referral information, messages, planning responses, music requests, documents, and contract or payment-status metadata."
      },
      {
        "title": "How it is used",
        "body": "To review inquiries, respond, prepare proposals, administer bookings, plan events, track agreed milestones, and maintain an accurate history of important actions."
      },
      {
        "title": "Retention and access",
        "body": "Inquiry and planning records are stored in the site’s database (Cloudflare D1 / Neon Postgres, depending on deployment). Authorized team members and invited event participants have role-based access. No automatic deletion schedule is currently configured; contact the team to request access or deletion, subject to legal and business record needs."
      },
      {
        "title": "Site interactions and external media",
        "body": "The site records page views, booking starts, completed bookings, booking-link clicks and media plays with the event name, page path and selected room only — no names, emails, or other personal details — without analytics cookies. Vercel Web Analytics counts aggregate page views and the same custom event names without cookies or cross-site identifiers, and is filtered to public routes only: events from private routes (proposals, admin, client portal, account, sign-in and sign-up, and thank-you pages) are dropped before they are sent, and query strings are never included. If email delivery is configured, the inquiry details are sent through the email provider to the team and a receipt to you. Playing externally hosted media may connect to its provider."
      }
    ],
    "cta": "Contact the team",
    "ctaHref": "/booking",
    "theme": "legal"
  },
  "accessibility": {
    "title": "Accessibility",
    "description": "DJ YS website accessibility statement.",
    "label": "ACCESSIBILITY",
    "headline": "Built for access, not just impact.",
    "intro": "We aim to make the site and planning tools usable with a keyboard, readable on different screens, and respectful of reduced-motion preferences.",
    "proof": "Core copy, forms, navigation, scheduling details, and client workflows remain usable without decorative motion or autoplay audio.",
    "sections": [
      {
        "title": "Interaction",
        "body": "Keyboard navigation, visible focus, practical target sizes, labeled controls, error summaries, and managed dialog focus are required across critical paths."
      },
      {
        "title": "Media and motion",
        "body": "Meaningful video should receive captions or transcripts. Persistent motion can be paused, and reduced-motion preferences disable nonessential animation."
      },
      {
        "title": "Feedback",
        "body": "Accessibility issues should be sent through the contact route with the page, device, browser, and task that was blocked."
      }
    ],
    "cta": "Report an access issue",
    "ctaHref": "/booking",
    "theme": "legal"
  },
  "terms": {
    "title": "Terms",
    "description": "DJ YS website terms.",
    "label": "LEGAL",
    "headline": "Website terms.",
    "intro": "Public availability, package descriptions, credentials, and event information are informational until confirmed in an approved proposal and contract.",
    "proof": "No public page, form, calendar view, or automated message can independently promise availability, price, contract acceptance, or payment terms.",
    "sections": [
      {
        "title": "No automatic commitment",
        "body": "An inquiry or date request is not a reservation. Commercial commitments require staff review and the documented booking workflow."
      },
      {
        "title": "Content and credentials",
        "body": "Claims, logos, media, and relationship wording remain subject to evidence, rights, and approval controls."
      },
      {
        "title": "Payments and documents",
        "body": "Payment schedules and provider status are recorded here, while payment collection occurs through an approved external processor. Private files require authorized access."
      }
    ],
    "cta": "Return home",
    "ctaHref": "/",
    "theme": "legal"
  },
  "booking": {
    "title": "Book DJ YS",
    "description": "Contact DJ YS for weddings, corporate events, private events, live appearances, and talent booking.",
    "label": "BOOK DJ YS",
    "headline": "Tell us about the night.",
    "intro": "Start with what you know: the date, event, place, people, and the feeling you want the room to have.",
    "proof": "Your request enters the real review queue for a human response. It does not automatically guarantee a date or price.",
    "sections": [
      {
        "title": "Weddings",
        "body": "Share your date, venue, guest count, planning team, and priorities."
      },
      {
        "title": "Corporate",
        "body": "Include organization, event objective, audience, production environment, procurement deadline, and proposal due date."
      },
      {
        "title": "Live",
        "body": "Include venue, audience fit, current media, production, travel, rider, and hold process."
      }
    ],
    "cta": "Send request",
    "ctaHref": "#availability",
    "theme": "editorial"
  },
  "live-music": {
    "title": "Artists, Live + Nightlife",
    "description": "DJ YS artist support, festival appearances and live performance booking.",
    "label": "Artists & festivals",
    "headline": "An artist. A stage. A shared pulse.",
    "intro": "DJ YS for artist support, festival appearances and live-stage collaboration. Start with the performance, then plan the transitions, playback and production around it.",
    "proof": "A live set belongs to the artist and the audience. The preparation makes space for their connection.",
    "sections": [
      {
        "title": "Build around the performance",
        "body": "Start with the artist, set length and show format. Clarify where DJ support, transitions and microphone work belong in the performance."
      },
      {
        "title": "Connect with the stage team",
        "body": "Advance the playback setup, inputs, monitoring and changeover with the production contact. Confirm responsibilities against the actual stage and schedule."
      },
      {
        "title": "Make the booking brief specific",
        "body": "Send the artist or event name, date, location, set format and production contact. Include rehearsal needs, travel details, media usage and the deadline for a decision."
      }
    ],
    "cta": "Discuss a live appearance",
    "ctaHref": "/booking?event=artist",
    "theme": "live"
  },
  "sports": {
    "title": "Sports + Arena",
    "description": "Inside DJ YS’s documented Minnesota Wild game-night work.",
    "label": "SPORTS / ARENA",
    "headline": "A whole building. One next record.",
    "intro": "Sports and arena events bring the action, the audience and the production team into the same moment. Explore DJ YS’s Minnesota Wild game-night experience and start a conversation about your event.",
    "proof": "In his Stadium DJ of the Week interview, Jordan describes starting with the Minnesota Wild in 2020 and learning to shape the game-night atmosphere.",
    "sections": [
      {
        "title": "The game sets the pace",
        "body": "Music works around the action: player preferences, building energy, intermission windows and precise cues."
      },
      {
        "title": "Production is a team sport",
        "body": "Every cue sits inside a larger live program. Preparation and communication matter as much as the next track."
      },
      {
        "title": "Take the instinct into your room",
        "body": "An arena and a personal celebration have different stakes and different rhythms. Both start with paying attention to the people."
      }
    ],
    "cta": "Discuss a sports event",
    "ctaHref": "/booking?event=sports",
    "theme": "live"
  },
  "private-events": {
    "title": "Private Event DJ — Birthdays, Proms & School Dances",
    "description": "Private event DJ and emcee in the Twin Cities for birthdays, family parties, school dances, proms and game shows.",
    "label": "PRIVATE EVENTS",
    "headline": "Your room. Your people. Your night.",
    "intro": "Birthdays, family parties, school dances, proms and game shows across the Twin Cities. Tell us what you want the room to feel like, and we’ll build the music and timing around it.",
    "proof": "The guest list changes the set. A sweet sixteen, a 50th and a school dance each need their own pace.",
    "sections": [
      {
        "title": "Birthdays & family parties",
        "body": "Milestone birthdays, anniversaries, graduations and family gatherings. We cover the cues that matter — toasts, entrance, cake, the song that gets everyone up — and let the rest follow the room.",
        "points": [
          "All-ages and multi-generational floors",
          "Must-plays and do-not-plays",
          "Emcee announcements when you want them"
        ]
      },
      {
        "title": "School dances, proms & game shows",
        "body": "School dances, proms, homecomings and game-show nights. Clean versions only, with content and volume approved by the advisor in advance.",
        "points": [
          "Clean versions only",
          "Advisor-approved content and volume",
          "Load-in and curfew coordination"
        ]
      },
      {
        "title": "The details that make it run",
        "body": "Share the date, venue, guest count and what the event is for. We’ll confirm what equipment is needed, coordinate with the venue, and build a simple run of show.",
        "points": [
          "Sound and microphone coverage",
          "Venue load-in and sound limits",
          "Backup and event-week confirmation"
        ]
      }
    ],
    "cta": "Plan a private event",
    "ctaHref": "/booking?event=private",
    "theme": "wedding"
  }
};
