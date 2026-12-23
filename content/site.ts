import type { Area, City, Instrument, MiniLesson, Policies, Pricing, Program, Settings, Testimonial } from "@/lib/types";

/* Seed content copied from yourplacemusic.ca on 23 December 2026.
   Once Sanity is connected these files are only used to fill it the first time. */

export const settings: Settings = {
  name: "YourPlace Music School",
  phone: "778-400-8570",
  email: "lessons@yourplacemusic.ca",
  hours: { days: "7 days a week", opens: "09:00", closes: "20:00", label: "9 am to 8 pm" },
  facebook: "https://facebook.com/yourPlaceMusicSchool",
  reviewsUrl: "https://www.google.com/search?q=yourplace+music+school+victoria+reviews",
  portalUrl: "https://app.mymusicstaff.com/",
  /** How soon the school really replies, for example "within one business day". Shown after a trial request once set. */
  replyTime: null,
  since: 2019,
  fundingProviders: [
    "South Island Distance Education School (SIDES)",
    "North Island Distance Education School (NIDES)",
    "Regent Christian Online Academy (RCOA)",
  ],
  announcement: null,
};

export const instruments: Instrument[] = [
  { slug: "piano", name: "Piano", primary: true, legacyPath: "/piano" },
  { slug: "guitar", name: "Guitar", primary: true, legacyPath: "/guitar" },
  { slug: "voice", name: "Voice", primary: true, legacyPath: "/voice" },
  { slug: "ukulele", name: "Ukulele", primary: true, legacyPath: "/ukulele" },
  { slug: "violin", name: "Violin", primary: true, legacyPath: "/violin" },
  { slug: "bass", name: "Bass", primary: false, legacyPath: "/bass" },
  { slug: "drums", name: "Drums", primary: false, legacyPath: "/instrument/37/view" },
  { slug: "flute", name: "Flute", primary: false, legacyPath: "/instrument/351/view" },
  { slug: "saxophone", name: "Saxophone", primary: false, legacyPath: "/instrument/39/view" },
  { slug: "viola", name: "Viola", primary: false, legacyPath: "/viola" },
  { slug: "music-production", name: "Digital music production", primary: false, legacyPath: "/instrument/41/view" },
  { slug: "songwriting", name: "Songwriting", primary: false, legacyPath: "/songwriting" },
  { slug: "improvisation", name: "Improvisation", primary: false, legacyPath: "/improvisation" },
  { slug: "music-theory", name: "Music theory", primary: false, legacyPath: "/theory" },
  { slug: "foundational-piano", name: "Foundational piano", primary: false, legacyPath: "/instrument/30/view" },
  { slug: "foundational-guitar", name: "Foundational guitar", primary: false, legacyPath: "/instrument/34/view" },
];

export const cities: City[] = [
  {
    slug: "victoria", name: "Victoria", region: "Greater Victoria", status: "live",
    heading: "Music lessons at your place in Victoria",
    lede: "Our teachers drive to homes across Greater Victoria. Pick your neighbourhood to see who teaches there.",
  },
  {
    slug: "kelowna", name: "Kelowna", region: "Kelowna", status: "draft",
    heading: "Music lessons at your place, soon in Kelowna",
    lede: "We've brought teachers to homes in Victoria since 2019. Kelowna is next. Tell us where you are and what you'd like to learn.",
  },
];

export const areas: Area[] = [
  { slug: "gordon-head", city: "victoria", name: "Gordon Head", sentenceName: "Gordon Head", legacyIds: [1] },
  { slug: "oak-bay-fairfield", city: "victoria", name: "Oak Bay and Fairfield", sentenceName: "Oak Bay and Fairfield", legacyIds: [2] },
  { slug: "james-bay-downtown", city: "victoria", name: "James Bay and Downtown", sentenceName: "James Bay and Downtown", legacyIds: [3] },
  { slug: "uptown-swan-lake", city: "victoria", name: "Uptown and Swan Lake", sentenceName: "Uptown and Swan Lake", legacyIds: [5] },
  { slug: "esquimalt-vic-west", city: "victoria", name: "Esquimalt and Vic West", sentenceName: "Esquimalt and Vic West", legacyIds: [6] },
  { slug: "view-royal", city: "victoria", name: "View Royal", sentenceName: "View Royal", legacyIds: [7] },
  { slug: "royal-oak-cordova-bay", city: "victoria", name: "Royal Oak, Cordova Bay and High Quadra", sentenceName: "Royal Oak and Cordova Bay", legacyIds: [8, 4] },
  { slug: "gorge-tillicum", city: "victoria", name: "Gorge and Tillicum", sentenceName: "Gorge and Tillicum", legacyIds: [9] },
  { slug: "langford", city: "victoria", name: "Langford", sentenceName: "Langford", legacyIds: [11] },
  { slug: "north-saanich", city: "victoria", name: "North Saanich", sentenceName: "North Saanich", travelNote: "Some teachers may charge a travel fee to reach North Saanich.", legacyIds: [10] },
  { slug: "cobble-hill", city: "victoria", name: "Cobble Hill", sentenceName: "Cobble Hill", legacyIds: [12, 14] },
  { slug: "duncan", city: "victoria", name: "Duncan", sentenceName: "Duncan", legacyIds: [13] },
];

export const pricing: Pricing = {
  effective: "2026 prices",
  peakHours: "Monday to Thursday, 3 to 7 pm",
  offPeak: "Every other time and all online lessons",
  rows: [
    { minutes: 30, off: 38, peak: 44 },
    { minutes: 45, off: 55, peak: 61 },
    { minutes: 60, off: 67, peak: 74 },
    { minutes: 90, off: 98, peak: 104 },
  ],
  groupPerExtraStudentPerHour: 20,
  approved: false,
};

export const testimonials: Testimonial[] = [
  { featured: true, name: "Daphna G", quote: "We are two busy adults who decided to finally take piano lessons, and YourPlace makes it possible - the teacher comes to us, and our kids run around in the background during the lessons. It is totally stress-free." },
  { featured: true, name: "Claire", quote: "They take their lessons, I make dinner in peace Lol... win win!" },
  { featured: true, name: "Rob H", quote: "Our son has fallen in love with the piano, practices on his own and looks forward to his lessons." },
  { featured: true, name: "Melanie G", quote: "He has learned a lot and loves getting to play his favourite video game and Star Wars music on his ukulele!" },
  { featured: false, name: "Kambria", quote: "Very reliable. Really enjoy the extra time he takes to write a lesson summary and provide a plan for the upcoming week." },
  { featured: false, name: "Alex H", quote: "Super convenient to have teachers come to your home. Would not hesitate to recommend." },
];

export const policies: Policies = {
  reviewedOn: null,
  sections: [
    { id: "payment", title: "Paying for lessons", summary: "Lessons are prepaid by the month.", points: [
      "We email your invoice 5 days before the 1st of the month. You can adjust it before the month starts.",
      "Payment is due on the 1st. If you start partway through a month, this doesn't apply to that first month.",
      "We send a reminder on the 5th if payment is late. A $15 late fee is added on the 10th.",
      "You can pay by automatic e-transfer, by cheque, or by credit card through our student portal (MMS).",
      "Paying for lessons means you agree to these policies.",
    ] },
    { id: "cancelling", title: "Cancelling a lesson", summary: "Tell us before the month starts and you won't pay for it.", points: [
      "Going away? Remove those lessons from your invoice before the month starts.",
      "Once the month has started, its lessons are locked in and charged whether or not you attend.",
      "Cancel with at least 24 hours' notice and you get a makeup credit.",
      "If someone is suddenly ill, your teacher may still offer a makeup. That's up to them.",
      "We do this so teachers have a predictable income, and because regular lessons are what make progress happen.",
    ] },
    { id: "credits", title: "Makeup credits", summary: "Credits last 60 days.", points: [
      "Use a makeup credit outside your normal lesson time. It's up to you to arrange it with your teacher.",
      "Unused credits expire after 60 days.",
    ] },
    { id: "teacher-absence", title: "If your teacher can't make it", summary: "You choose a substitute, a makeup or a credit.", points: [
      "Our teachers are working musicians, so tours, gigs and school sometimes take them away. They give 24 hours' notice, except when they're ill.",
      "You can have a substitute teacher at your usual time, a makeup lesson at a time that suits you both, or the balance carried to your next invoice.",
      "If a teacher misses a lesson without notice, your next lesson is free.",
    ] },
    { id: "attendance", title: "Lesson times", summary: "Allow 10 minutes either side.", points: [
      "Traffic happens, and sometimes a student is halfway to getting something. Please allow a 10-minute grace period before and after your lesson.",
      "Whenever the lesson starts, you always get the full time.",
    ] },
    { id: "pausing", title: "Pausing or stopping", summary: "Give us one month's notice.", points: [
      "Email us at least one month before your last lesson. Lessons are paid up to the end date.",
      "Any prepaid lessons left can be taken at your regular time, given to another student, or held as a balance for up to 3 months.",
      "In July and August you can hold your spot for September with no deposit or fee. Confirm by August 25 or it goes to a new student.",
    ] },
    { id: "holidays", title: "Holidays", summary: "We close on Christmas Day and after 4 pm on Halloween.", points: [
      "Families celebrate different holidays, so we don't close for a long list of dates. Remove the lessons you'll miss from your invoice before the month starts.",
      "We check each teacher's time off before invoices go out.",
    ] },
    { id: "respect", title: "Respect", summary: "Everyone is treated with respect, in every home.", points: [
      "We don't accept harassment of any kind: physical, psychological or verbal. That includes insults, unwelcome comments, unwanted touching, and romantic or racial remarks, even as jokes.",
      "This applies to staff, contractors, parents, students and visitors.",
    ] },
  ],
};

export const program: Program = {
  status: "unconfirmed",
  title: "YourTunes Musical Beginnings",
  intro: [
    "Elementary students try different instruments and work together to find sounds they like. Their YourPlace teacher records the best bits and mixes them into short songs the class can share.",
    "The kids choose their own band name and draw the album art. Along the way, games build their ear, their rhythm and their confidence playing with others.",
  ],
  projects: [
    { name: "The Music Masters", detail: "Grade 4, Tillicum Elementary, fall 2024", art: { url: "https://yourplace-images.s3.filebase.com/3351.jpg", width: 400, height: 383, alt: "Album art by the class: blue music notes outlined in orange and yellow marker" } },
    { name: "The Random and Evil Kids", detail: "Grade 2, Tillicum Elementary, spring 2024", art: { url: "https://yourplace-images.s3.filebase.com/3331.jpg", width: 400, height: 399, alt: "Album art by the class: blue marker drawings of characters, hearts and question marks" } },
  ],
};

export const miniLessons: MiniLesson[] = [
  { slug: "crabwalk", title: "The crabwalk", instrument: "guitar", level: null, description: "The most important guitar exercise of all time.", notes: [
    "If playing guitar is ice hockey, the crabwalk is skating laps. It builds strength, dexterity and coordination, and it's a good warm-up. I still do it for 3 to 5 minutes before I play a set.",
    "With small children, start with one finger so they get used to pushing down the frets. Then move on to different fingers, one for each fret. Try timing it and beating your own record.",
    "Once you've mastered it, go backwards, skip strings, or hold your fingers down the whole time.",
  ] },
  { slug: "a-minor-pentatonic", title: "A minor pentatonic", instrument: "guitar", level: null, description: "The building blocks of blues, funk and rock and roll.", notes: [
    "You could know nothing but the pentatonic and still become an absolute force. Run the scale forwards and backwards four times to begin each session.",
    "For beginners, it improves right-hand coordination in a way the crabwalk can't.",
  ] },
  { slug: "a-minor-sequencing", title: "A minor sequencing", instrument: "guitar", level: "Intermediate", description: "Get moving around the neck with a pattern you'll hear everywhere.", notes: [
    "Start on a scale of your choice. Move forward three notes, then back one, and repeat until you reach the end.",
    "In A minor that goes: A B C, B C D, C D E, D E F, and so on.",
  ] },
  { slug: "snakes-and-ladders", title: "Musical snakes and ladders", instrument: "guitar", level: "Beginner", description: "A game that makes chord changes stick.", notes: [
    "Each tile on the board is a different chord. Kids get 30 seconds to move as many spaces as they can. I play against them by rolling a die.",
    "They almost always win, because they can take the ladders whenever they like. Just like that, the repetitive work is done and it was fun.",
  ] },
  { slug: "hawaiian-melody", title: "Hawaiian melody", instrument: "ukulele", level: "Beginner", description: "An original tune for practising strumming, fingering and rhythm.", notes: [
    "I wrote this for ukulele beginners. It sounds nice even when you're a bit rough on it. Watch for the gaps in the line: those are rests.",
    "Picture the beach in Honolulu while you play.",
  ], tab: "A --3-3----3-----2-2----2-----1-1----1-----0-0----0---\nE --0-0----0-----0-0----0-----0-0----0-----0-0----0---\nC --0-0----0-----0-0----0-----0-0----0-----0-0----0---\nG --0-0----0-----0-0----0-----0-0----0-----0-0----0---" },
  { slug: "mary-had-a-little-lamb", title: "Mary Had a Little Lamb", instrument: "piano", level: "Beginner", description: "A classic for absolute beginners.", notes: ["Children know it straight away, and it teaches finger position, rhythm and dexterity."] },
  { slug: "heart-and-soul", title: "Heart and Soul", instrument: "piano", level: "Intermediate", description: "The classic piano tune for one or two players.", notes: ["It's played with a swing feel. In each pair of eighth notes, the first is about twice as long as the second. Listening to swing recordings is the easiest way to get it."] },
  { slug: "legend-of-zelda", title: "Legend of Zelda", instrument: "piano", level: "Beginner", description: "A video game classic that introduces accidentals.", notes: [] },
  { slug: "super-mario", title: "Super Mario Brothers theme", instrument: "piano", level: "Intermediate", description: "A great melody you can move to any instrument.", notes: [] },
  { slug: "jurassic-park", title: "Jurassic Park theme", instrument: "ukulele", level: "Beginner", description: "A melody that works well on every instrument.", notes: [] },
  { slug: "seven-nation-army", title: "Seven Nation Army, The White Stripes", instrument: "guitar", level: "Beginner", description: "A familiar riff that's great for beginners.", notes: [] },
  { slug: "smoke-on-the-water", title: "Smoke on the Water, Deep Purple", instrument: "guitar", level: "Beginner", description: "The first riff for many, many guitarists.", notes: ["Move the intro to E to keep it simple. Later, take it back to the original key and play along with the recording."] },
  { slug: "stand-by-me", title: "Stand By Me, Ben E. King", instrument: "guitar", level: "Beginner", description: "A bass line that works well on guitar too.", notes: ["A good way to explore theme and variation. The first two measures set up a rhythm that holds through almost the whole riff. Moving it from A to C makes it easier."] },
  { slug: "ring-of-fire", title: "Ring of Fire, Johnny Cash", instrument: "guitar", level: "Beginner", description: "A simple melody, played by a trumpet on the recording.", notes: ["It's easy to recognise and memorise, and beginner chords follow the main melody."] },
  { slug: "nothing-else-matters", title: "Nothing Else Matters, Metallica", instrument: "guitar", level: "Intermediate", description: "An intro beginners can start on, with plenty to grow into.", notes: ["The opening is a good right-hand exercise for someone brand new. The full piece ties many skills together after two or three years of lessons."] },
];
