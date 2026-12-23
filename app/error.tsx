"use client";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="bg-soft"><div className="wrap py-20">
      <h1>This Page Didn't Load</h1>
      <p className="mt-5 text-lead">Please try again. If it keeps happening, call us at <a className="font-semibold underline" href="tel:778-400-8570">778-400-8570</a>.</p>
      <button type="button" onClick={reset} className="mt-7 min-h-12 rounded-full bg-action px-6 font-display font-semibold text-on-action hover:bg-action-hover">Try again</button>
    </div></section>
  );
}
