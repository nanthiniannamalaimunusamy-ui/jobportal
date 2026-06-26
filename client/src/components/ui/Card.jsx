export const Card = ({ children, className = '' }) => {
  return <div className={`rounded-3xl border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-black/20 backdrop-blur ${className}`}>{children}</div>;
};
