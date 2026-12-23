export type Availability = "accepting" | "limited" | "ask" | "waitlist" | "full";
export type LessonFormat = "in-home" | "online" | "studio";

/** Public teacher record. Private admin notes live in a separate Sanity document type and never reach this shape. */
export interface Teacher {
  name: string;
  slug: string;
  order: number;
  featured: boolean;
  city: string;
  specialty: string;
  shortBio: string;
  bio: string[];
  instruments: string[];
  styles: string[];
  areas: string[];
  formats: LessonFormat[];
  fit?: string | null;
  languages: string[];
  credentials: string[];
  credentialsVerified: boolean;
  status: Availability;
  portrait: Portrait;
  legacyId?: number | null;
  legacyPath?: string | null;
}

/** cx, cy and window describe the square crop (as fractions) that isolates the face from the decorated artwork. */
export interface Portrait { url: string; width: number; height: number; cx: number; cy: number; window: number }

export interface Instrument { slug: string; name: string; primary: boolean; legacyPath?: string }

export interface Area {
  slug: string;
  city: string;
  name: string;
  /** Used in sentences: "lessons in Oak Bay and Fairfield". */
  sentenceName: string;
  intro?: string | null;
  travelNote?: string | null;
  legacyIds: number[];
}

export interface City {
  slug: string;
  name: string;
  region: string;
  /** Drafts are only visible when SHOW_DRAFTS is set. */
  status: "live" | "draft";
  heading: string;
  lede: string;
}

export interface Faq { category: string; question: string; answer: string; link: { label: string; href: string } | null }
export interface PolicySection { id: string; title: string; summary: string; points: string[] }
export interface Policies { reviewedOn: string | null; sections: PolicySection[] }
export interface PriceRow { minutes: number; off: number; peak: number }
export interface Pricing { effective: string; peakHours: string; offPeak: string; rows: PriceRow[]; groupPerExtraStudentPerHour: number; approved: boolean }
export interface Testimonial { quote: string; name: string; featured: boolean }
export interface MiniLesson {
  slug: string; title: string; instrument: string; level: "Beginner" | "Intermediate" | null;
  description: string; notes: string[]; tab?: string | null; minutes?: number | null;
  /** Only set when the school holds permission to publish the file. */
  mediaUrl?: string | null;
}
export interface Program {
  status: "active" | "unconfirmed" | "inactive"; title: string; intro: string[];
  projects: { name: string; detail: string; art: { url: string; width: number; height: number; alt: string } }[];
}
export interface Settings {
  name: string; phone: string; email: string; hours: { days: string; opens: string; closes: string; label: string };
  facebook: string; reviewsUrl: string; portalUrl: string; replyTime?: string | null; since: number;
  fundingProviders: string[];
  announcement: { text: string; href: string; confirmed: boolean } | null;
}
