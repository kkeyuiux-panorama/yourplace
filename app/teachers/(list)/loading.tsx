export default () => (
  <div className="wrap py-16" role="status"><span className="sr-only">Loading teachers</span>
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-hidden>{Array.from({ length: 6 }, (_, i) => <div key={i} className="h-[30rem] rounded-2xl bg-soft" />)}</div>
  </div>
);
