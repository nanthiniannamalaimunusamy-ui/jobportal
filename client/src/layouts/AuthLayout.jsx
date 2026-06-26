export const AuthLayout = ({ eyebrow, title, description, children }) => {
  return (
    <div className="min-h-screen bg-[#07111f] text-white">
      <div className="absolute inset-0 -z-0 bg-[radial-gradient(circle_at_top_left,_rgba(42,163,95,0.28),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(255,255,255,0.08),_transparent_28%)]" />
      <div className="relative z-10 mx-auto grid min-h-screen max-w-7xl grid-cols-1 gap-10 px-4 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
        <div className="flex flex-col justify-between rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl shadow-black/30 backdrop-blur">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-brand-300">{eyebrow}</p>
            <h1 className="mt-6 max-w-2xl text-4xl font-bold tracking-tight md:text-6xl">{title}</h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 md:text-lg">{description}</p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {['JWT sessions', 'Role-based access', 'Email verification'].map((item) => (
              <div key={item} className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-sm text-slate-200">
                {item}
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-center">{children}</div>
      </div>
    </div>
  );
};
