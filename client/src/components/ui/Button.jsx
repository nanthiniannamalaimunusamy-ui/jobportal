export const Button = ({ children, className = '', variant = 'primary', type = 'button', disabled = false, ...props }) => {
  const variants = {
    primary: 'bg-brand-500 text-white hover:bg-brand-400 shadow-glow',
    secondary: 'bg-white/10 text-white hover:bg-white/15 border border-white/10',
    ghost: 'bg-transparent text-slate-200 hover:bg-white/10'
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center rounded-2xl px-4 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
