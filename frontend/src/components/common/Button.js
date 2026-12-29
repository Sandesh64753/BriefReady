import Link from "next/link";

const VARIANTS = {
  primary:
    "bg-teal-600 text-white hover:bg-teal-500 focus-visible:outline-teal-500 border border-transparent",
  secondary:
    "bg-slate-800 text-slate-100 border border-slate-700 hover:bg-slate-700 focus-visible:outline-slate-400",
  secondaryDark:
    "bg-slate-800 text-slate-100 border border-slate-700 hover:bg-slate-700 focus-visible:outline-slate-400",
  ghost:
    "bg-transparent text-slate-300 hover:bg-slate-800 hover:text-white focus-visible:outline-slate-400 border border-transparent",
  ghostDark:
    "bg-transparent text-slate-300 hover:bg-slate-800 hover:text-white focus-visible:outline-slate-400 border border-transparent",
};

const SIZES = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-5 py-2.5 text-sm",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  href,
  className = "",
  ...props
}) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`;

  if (href) {
    return (
      <Link href={href} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
