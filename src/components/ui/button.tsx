"use client";

import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  const baseClasses =
    "inline-flex items-center justify-center whitespace-nowrap font-medium rounded-xl transition-all duration-250 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.97]";

  const sizeClasses = {
    sm: "px-3.5 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base font-semibold",
  };

  const variantClasses = {
    primary:
      "bg-gradient-to-b from-indigo-500 to-indigo-600 text-white hover:from-indigo-400 hover:to-indigo-600 focus:ring-indigo-500 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2),0_4px_18px_-4px_rgba(99,102,241,0.5)]",
    secondary:
      "bg-slate-800/90 text-slate-100 hover:bg-slate-700/90 border border-slate-700/80 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] focus:ring-slate-500",
    outline:
      "border border-slate-700 text-slate-200 hover:bg-slate-800/70 hover:border-slate-500 hover:text-white focus:ring-indigo-500",
    ghost:
      "text-slate-400 hover:text-white hover:bg-slate-800/50 focus:ring-slate-600",
    danger:
      "bg-gradient-to-b from-rose-500 to-rose-600 text-white hover:from-rose-400 hover:to-rose-600 focus:ring-rose-500 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.18),0_4px_16px_-4px_rgba(244,63,94,0.4)]",
  };

  return (
    <button
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4 text-current shrink-0"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v8H4z"
          />
        </svg>
      )}
      {children}
    </button>
  );
}
