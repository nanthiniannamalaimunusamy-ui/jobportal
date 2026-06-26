export const Input = ({ label, error, className = '', ...props }) => {
  return (
    <label className="block space-y-2 text-sm text-slate-200">
      {label && <span className="font-medium text-slate-200">{label}</span>}
      <input
        className={`w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-400/20 ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-rose-300">{error}</span>}
    </label>
  );
};
