import "server-only";
import { cache } from "react";
import { createClient } from "@sanity/client";
import * as seed from "@/content/site";
import teachersSeed from "@/content/teachers.json";
import faqsSeed from "@/content/faqs.json";
import type * as T from "./types";

/* One switch decides where content comes from. There is never a mix of the two. */
const projectId = process.env.SANITY_PROJECT_ID;
const client = projectId
  ? createClient({
      projectId,
      dataset: process.env.SANITY_DATASET || "production",
      apiVersion: "2026-12-01",
      token: process.env.SANITY_READ_TOKEN,
      useCdn: false,
      perspective: "published",
    })
  : null;

async function load<V>(query: string, fallback: V): Promise<V> {
  if (!client) return fallback;
  return client.fetch<V>(query, {}, { next: { revalidate: 300, tags: ["content"] } } as never);
}

/* Projections are allow-lists: a field that isn't named here can't reach a page or the API. */
const teacherFields = `name,"slug":slug.current,"order":coalesce(order,999),"featured":coalesce(featured,false),"city":city->slug.current,
specialty,shortBio,"bio":coalesce(bio,[]),"instruments":coalesce(instruments[]->slug.current,[]),"styles":coalesce(styles,[]),
"areas":coalesce(areas[]->slug.current,[]),"formats":coalesce(formats,[]),fit,"languages":coalesce(languages,[]),
"credentials":coalesce(credentials,[]),"credentialsVerified":coalesce(credentialsVerified,false),"status":coalesce(status,"ask"),
"portrait":{"url":portrait.asset->url,"width":portrait.asset->metadata.dimensions.width,"height":portrait.asset->metadata.dimensions.height,
"cx":coalesce(cropX,0.5),"cy":coalesce(cropY,0.5),"window":coalesce(cropWindow,1)},legacyId,legacyPath`;

export const showDrafts = process.env.SHOW_DRAFTS === "1";

export const getTeachers = cache(() => load<T.Teacher[]>(`*[_type=="teacher"]{${teacherFields}}`, teachersSeed as T.Teacher[]));
export const getInstruments = cache(() => load<T.Instrument[]>(`*[_type=="instrument"]|order(order asc){"slug":slug.current,name,primary,legacyPath}`, seed.instruments));
export const getAreas = cache(() => load<T.Area[]>(`*[_type=="area"]|order(order asc){"slug":slug.current,"city":city->slug.current,name,sentenceName,intro,travelNote,"legacyIds":coalesce(legacyIds,[])}`, seed.areas));
const allCities = cache(() => load<T.City[]>(`*[_type=="city"]|order(order asc){"slug":slug.current,name,region,status,heading,lede}`, seed.cities));
export const getCities = cache(async () => (await allCities()).filter((c) => c.status === "live" || showDrafts));
export const getFaqs = cache(() => load<T.Faq[]>(`*[_type=="faq"]|order(order asc){category,question,answer,"link":select(defined(link.href)=>link{label,href},null)}`, faqsSeed as T.Faq[]));
export const getPolicies = cache(() => load<T.Policies>(`*[_id=="policies"][0]{reviewedOn,sections[]{"id":anchor,title,summary,points}}`, seed.policies));
export const getPricing = cache(() => load<T.Pricing>(`*[_id=="pricing"][0]{effective,peakHours,offPeak,rows[]{minutes,off,peak},groupPerExtraStudentPerHour,"approved":coalesce(approved,false)}`, seed.pricing));
export const getTestimonials = cache(() => load<T.Testimonial[]>(`*[_type=="testimonial"&&permission==true]|order(order asc){quote,name,"featured":coalesce(featured,false)}`, seed.testimonials));
export const getMiniLessons = cache(() => load<T.MiniLesson[]>(`*[_type=="miniLesson"]|order(order asc){"slug":slug.current,title,"instrument":instrument->slug.current,level,description,"notes":coalesce(notes,[]),tab,minutes,"mediaUrl":select(mediaPermission==true=>media.asset->url,null)}`, seed.miniLessons));
export const getProgram = cache(() => load<T.Program>(`*[_id=="program"][0]{status,title,intro,projects[]{name,detail,"art":{"url":art.asset->url,"width":art.asset->metadata.dimensions.width,"height":art.asset->metadata.dimensions.height,"alt":art.alt}}}`, seed.program));
export const getSettings = cache(() => load<T.Settings>(`*[_id=="settings"][0]{name,phone,email,hours,facebook,reviewsUrl,portalUrl,replyTime,since,fundingProviders,announcement}`, seed.settings));
