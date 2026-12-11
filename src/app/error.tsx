"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Tilt3DCard } from "@/components/ui/motion";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[App Error Boundary]", error);
  }, [error]);

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-20 relative overflow-hidden">
      <div className="absolute inset-0 hero-glow pointer-events-none opacity-60" />

      <div className="max-w-lg w-full relative z-10 animate-cinema">
        <Tilt3DCard intensity={5} className="rounded-3xl">
          <div className="glass-panel rounded-3xl p-8 sm:p-10 text-center space-y-6 border-rose-500/25">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mx-auto text-rose-400">
              <AlertTriangle className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-bold font-display text-white">
                Something went wrong
              </h1>
              <p className="text-sm text-slate-400 leading-relaxed">
                An unexpected error interrupted this view. Your data and account remain safe.
              </p>
              {error.digest && (
                <p className="text-[11px] font-mono text-slate-500">
                  Reference ID: {error.digest}
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Button onClick={reset} className="btn-primary-glow btn-shimmer">
                <RotateCcw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
              <Link href="/">
                <Button variant="outline" className="w-full sm:w-auto">
                  <Home className="w-4 h-4 mr-2" />
                  Return Home
                </Button>
              </Link>
            </div>
          </div>
        </Tilt3DCard>
      </div>
    </div>
  );
}
