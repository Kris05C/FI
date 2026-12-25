"use client";

import React, { useState } from "react";

interface FounderAvatarProps {
  name: string;
  src?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "F";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function FounderAvatar({
  name,
  src = "/founder.jpg",
  size = "md",
  className = "",
}: FounderAvatarProps) {
  const [failed, setFailed] = useState(false);

  const sizeClasses = {
    sm: "w-10 h-10 rounded-xl text-sm",
    md: "w-14 h-14 rounded-2xl text-lg",
    lg: "w-28 h-28 rounded-2xl text-4xl",
  }[size];

  return (
    <div
      className={`${sizeClasses} bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-400 flex items-center justify-center font-black font-display text-white shadow-xl shadow-indigo-600/30 overflow-hidden shrink-0 ring-1 ring-indigo-400/30 ${className}`}
    >
      {!failed && src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={`${name} — CEO & Founder`}
          className="w-full h-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
}
