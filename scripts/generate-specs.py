import json,os
prev='/home/hatch/workspace/djys-json-render/preview'
FIELDS=["eyebrow","headline","body","mediaSrc","mediaAlt","poster","ctaLabel","ctaHref","items","variant","direction","tone","kind","context","routeKey","initialEventType","eventLabel","activePath","brand","label","captions","mobileSrc","category","showCredentialAssets","progress"]
def P(**kw):
 d={k:None for k in FIELDS}; d.update(kw); return d
def item(t,b=None,href=None,img=None,alt=None): return {"title":t,"body":b,"href":href,"image":img,"imageAlt":alt}
def M(p): return "/media-files"+p
def spec(els):
 # els list of (key,type,props) under root layout with header/footer
 elements={"root":{"type":"RootLayout","props":P(),"children":["header"]+[e[0] for e in els]+["footer"]},
  "header":{"type":"SiteHeader","props":P(activePath="/"),"children":[]},
  "footer":{"type":"SiteFooter","props":P(),"children":[]}}
 for k,t,p in els: elements[k]={"type":t,"props":p,"children":[]}
 return {"root":"root","elements":elements}
def doc(slug,title,route,s):
 json.dump({"slug":slug,"title":title,"route":route,"versions":[{"version":1,"status":"published","spec":s,"updatedAt":"2026-12-30T00:00:00.000Z","note":"initial local preview spec from source copy"}]},open(f"{prev}/specs/{slug}.json","w"),indent=2)

doc("home","Home","/",spec([
 ("hero","CinemaHome",P(eyebrow="DJ YS / MAKE IT HAPPEN ENTERTAINMENT",headline="One instinct. Every room.",body="Jordan Townsend first performed as DJ YoungStar and now performs as DJ YS. Based in the Twin Cities, his work moves between arena nights, live stages, nightlife and personal celebrations.",mediaSrc=M("/media/arena-hero-original-720.mp4"),poster=M("/media/arena-hero-poster.jpg"),mediaAlt="DJ YS arena hero film",ctaLabel="Check your date",ctaHref="/booking")),
 ("worlds","WorldSelector",P(headline="Choose your room",items=[item("Weddings","A packed floor. A night that still feels like you.","/weddings",M("/media/weddings/owner/first-dance-dip-1600.webp"),"First dance dip"),item("Corporate","Hit every cue. Move the room.","/corporate",M("/media/redesign/corporate-ces-wide-1280.webp"),"Corporate event"),item("Media","Live footage and the performance archive.","/media",M("/media/archive/ys-packed-room.webp"),"Packed room")])),
 ("creds","CredentialMarquee",P(headline="Credentials",items=[item("Arena nights"),item("Weddings"),item("Corporate galas"),item("Live stages"),item("Twin Cities")])),
 ("gallery","PhotoGallery",P(headline="From the floor",items=[item("Packed room",img=M("/media/archive/ys-packed-room.webp"),alt="Packed dance floor"),item("Arena proof",img=M("/media/arena-jersey-proof.webp"),alt="Arena crowd"),item("Private event",img=M("/media/archive/ys-private-event.webp"),alt="Private event")])),
 ("shader","ShaderField",P(headline="Atmosphere",tone="gold",mediaSrc=M("/media/upgrade/booth-plate.webp"),mediaAlt="DJ booth plate")),
 ("book","CompactPublicInquiry",P(headline="Check your date",body="Share the date and room. Availability is confirmed by reply, never guaranteed by a form.",ctaLabel="Check your date")),
]))
doc("weddings","Weddings","/weddings",spec([
 ("hero","WeddingsContent",P(eyebrow="MAKE IT HAPPEN ENTERTAINMENT / WEDDINGS",headline="A packed floor. A night that still feels like you.",body="Wedding DJ and emcee services in Minneapolis and the Twin Cities, shaped around your people by Make It Happen Entertainment and DJ YS.",mediaSrc=M("/media/redesign/wedding-first-dance-silent.mp4"),poster=M("/media/redesign/wedding-first-dance-1280.webp"),mediaAlt="Wedding first dance",ctaLabel="Check your wedding date",ctaHref="/booking?event=wedding")),
 ("exp","WeddingExperience",P(headline="Personal music architecture",body="The music plan starts with the people in the room—not a recycled wedding playlist.",items=[item("Must-plays and do-not-plays"),item("Cultural and generational context"),item("Special moments and transitions"),item("Live reading of the room")])),
 ("run","WeddingCreative",P(headline="A clean run of show",body="DJ YS coordinates with the planner, venue, photographer, and key vendors so announcements and moments land on time.",mediaSrc=M("/media/review/djys/weddings/ceremony.jpg"),mediaAlt="Wedding ceremony")),
 ("reviews","MIHServicesReviews",P(headline="The dance floor result",body="Arena instincts become personal-event control: deliberate pacing, responsive choices, and a final hour that feels earned.",context="wedding")),
 ("book","AvailabilityForm",P(headline="Check your wedding date",initialEventType="wedding",ctaLabel="Check your wedding date")),
]))
doc("corporate","Corporate","/corporate",spec([
 ("hero","CorporateContent",P(eyebrow="CORPORATE AND SPECIAL EVENTS",headline="Hit every cue. Move the room.",body="DJ and emcee for Twin Cities galas, brand events and company celebrations. Share your run of show and I’ll plan the music and mic cues around it.",mediaSrc=M("/media/redesign/corporate-ces-wide-1280.webp"),mediaAlt="Corporate event stage",ctaLabel="Check your event date",ctaHref="/booking?event=corporate")),
 ("campaign","CorporateCampaign",P(headline="Galas and company celebrations",items=[item("Galas and company celebrations"),item("Brand activations and event receptions"),item("A brief your production team can use")])),
 ("videos","OfficialVideoSelections",P(headline="Corporate film",kind="corporate",mediaSrc=M("/media/selected/corporate-namm-booth.mp4"),poster=M("/media/selected/corporate-namm-booth-poster.jpg"),mediaAlt="Corporate booth film")),
 ("reviews","MIHServicesReviews",P(headline="Production-ready",body="Sound, show cues, and planning for live events.",context="corporate")),
 ("book","AvailabilityForm",P(headline="Check your event date",initialEventType="corporate",ctaLabel="Check your event date")),
]))
doc("media","Media","/media",spec([
 ("hero","MediaPage",P(eyebrow="DJ YS MIXES AND PERFORMANCE ARCHIVE",headline="The room changes. The instinct stays.",body="A full-length house session from DJ YS. Press play, spend some time with the selection, and hear where the next record takes it.")),
 ("archive","MediaArchive",P(headline="Archive",items=[item("Arena hero",img=M("/media/arena-hero-poster.jpg"),alt="Arena"),item("Packed room",img=M("/media/archive/ys-packed-room.webp"),alt="Packed room"),item("Wild on ice",img=M("/media/dj-ys-wild-on-ice.webp"),alt="DJ YS on ice"),item("Live smile",img=M("/media/dj-ys-live-smile.webp"),alt="DJ YS live")])),
 ("film","MediaVideo",P(headline="Live film",mediaSrc=M("/media/selected/live-palace-opening-set.mp4"),poster=M("/media/selected/live-palace-opening-set-poster.jpg"),mediaAlt="Opening set film")),
 ("gallery","PhotoGallery",P(headline="Stills",items=[item("Booth",img=M("/media/field-notes/arena-booth.webp"),alt="Arena booth"),item("First Avenue",img=M("/media/field-notes/first-avenue.webp"),alt="First Avenue"),item("Packed club",img=M("/media/field-notes/packed-club.webp"),alt="Packed club")])),
]))
posts=[item("The wedding music cues worth writing down","A short list for your planner and DJ: what starts each song, who calls it, and when to fade.","/blog/wedding-music-cues-to-write-down",M("/media/field-notes/packed-club.webp"),"Packed club"),
 item("Run of show for company events","Cues, owners, and handoffs for corporate production.","/blog",M("/media/field-notes/arena-booth.webp"),"Arena booth"),
 item("Arena warmups, stoppages and intermissions","Music and timing from behind the decks.","/blog",M("/media/field-notes/soundset-stage.webp"),"Stage")]
doc("blog","Blog","/blog",spec([
 ("hero","BlogIndexPage",P(eyebrow="FIELD NOTES",headline="Notes from the booth",body="Ceremony cues, first dances, game presentation, and the moments in between.")),
 ("list","VerticalEditorial",P(headline="Latest",category="weddings",items=posts)),
]))
doc("blog-wedding-music-cues","Blog post: wedding music cues","/blog/wedding-music-cues-to-write-down",spec([
 ("post","BlogPostPage",P(eyebrow="THE WEDDING JOURNAL",headline="The wedding music cues worth writing down",body="A playlist names the songs. A cue sheet tells the person on sound when to press play. Make one for the moments that need precision and let the DJ read the dance floor once the party starts.",mediaSrc=M("/media/weddings/owner/dancefloor-disco-1600.webp"),mediaAlt="Wedding dance floor",items=[
   item("Give the ceremony a visible cue","For each entrance, write the exact track and version, the person walking, and the signal that starts it."),
   item("Plan the first dance with your photographer","A full song, a trimmed edit, and an early fade produce different moments for the couple and the camera."),
   item("Protect the toasts","Put names and pronunciations on the same sheet as speaking order.")])),
 ("cta","CompactPublicInquiry",P(headline="Planning a wedding?",initialEventType="wedding",ctaLabel="Check your wedding date")),
]))
doc("booking","Booking","/booking",spec([
 ("hero","RoomsAssistPage",P(eyebrow="BOOKING",headline="Check your date",body="Share the date, venue and the moments you want music to carry. Jordan reviews availability and fit before any commitment.")),
 ("assist","BookingDecisionAssist",P(headline="What are you planning?",items=[item("Wedding",href="/booking?event=wedding"),item("Corporate",href="/booking?event=corporate"),item("Live / arena",href="/booking?event=live")])),
 ("form","AvailabilityForm",P(headline="Availability",ctaLabel="Check your date")),
]))
print(os.listdir(prev+'/specs'))
