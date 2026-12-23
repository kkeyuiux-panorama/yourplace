/** Student accounts need both Clerk keys. Without them the rest of the site still works, and "Log in" points students to My Music Staff. */
export const accountsOn = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY);
