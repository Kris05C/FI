import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Ambient3DCanvas, Tilt3DCard } from "@/components/ui/motion";
import { ArrowLeft, Compass, Sparkles } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="flex-1 flex items-center justify-center px-4 py-20 relative overflow-hidden">
      <div className="absolute inset-0 hero-glow pointer-events-none" />
      <div className="absolute inset-0 opacity-35 pointer-events-none">
        <Ambient3DCanvas variant="indigo" />
      </div>

      <div className="max-w-lg w-full relative z-10 animate-cinema">
        <Tilt3DCard intensity={6} className="rounded-3xl">
          <div className="glass-panel rounded-3xl p-8 sm:p-10 text-center space-y-6 border-scan">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Route Not Found</span>
            </div>

            <div className="text-6xl sm:text-7xl font-black font-display text-animate-gradient tracking-tight">
              404
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-bold font-display text-white">
                This coordinate doesn&apos;t exist in Fi
              </h1>
              <p className="text-sm text-slate-400 leading-relaxed">
                The page or course module you requested may have moved or is no longer available.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Link href="/">
                <Button className="w-full sm:w-auto btn-primary-glow btn-shimmer">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
              <Link href="/courses">
                <Button variant="outline" className="w-full sm:w-auto">
                  <Compass className="w-4 h-4 mr-2 text-indigo-400" />
                  Browse Courses
                </Button>
              </Link>
            </div>
          </div>
        </Tilt3DCard>
      </div>
    </div>
  );
}
