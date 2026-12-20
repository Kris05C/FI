"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal, Tilt3DCard } from "@/components/ui/motion";
import { UserCog, Lock, Trash2, CheckCircle2, AlertCircle, ShieldAlert } from "lucide-react";

export function ProfileClient({
  user,
}: {
  user: {
    name: string;
    email: string;
    role: string;
    emailVerifiedAt: string | null;
    createdAt: string;
    hasPassword: boolean;
  };
}) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);

  const [delLoading, setDelLoading] = useState(false);
  const [delTicketId, setDelTicketId] = useState<string | null>(null);
  const [delErr, setDelErr] = useState<string | null>(null);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMsg(null);
    setProfileErr(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "UPDATE_PROFILE", name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      setProfileMsg("Display name updated.");
      router.refresh();
    } catch (err: unknown) {
      setProfileErr(err instanceof Error ? err.message : "Update failed");
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwSaving(true);
    setPwMsg(null);
    setPwErr(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CHANGE_PASSWORD",
          currentPassword,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Password update failed");
      setPwMsg("Password updated securely.");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err: unknown) {
      setPwErr(err instanceof Error ? err.message : "Password update failed");
    } finally {
      setPwSaving(false);
    }
  };

  const handleRequestDeletion = async () => {
    setDelLoading(true);
    setDelErr(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "REQUEST_DELETION" }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit deletion request");
      }
      setDelTicketId(data.publicTicketId);
    } catch (err: unknown) {
      setDelErr(err instanceof Error ? err.message : "Failed to submit deletion request");
    } finally {
      setDelLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <ScrollReveal direction="cinema">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
            Profile &amp; Account Security
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your account details, password credentials, and privacy data requests.
          </p>
        </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ScrollReveal delay={60} direction="cinema">
          <Tilt3DCard intensity={4} className="h-full rounded-2xl">
            <Card className="h-full glass-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <UserCog className="w-5 h-5 text-indigo-400" />
                    <CardTitle className="text-base">Account Identity</CardTitle>
                  </div>
                  <Badge variant={user.emailVerifiedAt ? "success" : "warning"}>
                    {user.emailVerifiedAt ? "Email Verified" : "Pending Verification"}
                  </Badge>
                </div>
                <CardDescription className="text-xs">
                  Member since {new Date(user.createdAt).toLocaleDateString()} • Role: {user.role}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUpdateProfile} className="space-y-4">
                  {profileMsg && (
                    <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-400 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{profileMsg}</span>
                    </div>
                  )}
                  {profileErr && (
                    <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{profileErr}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Display Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-950/90 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Registered Email
                    </label>
                    <input
                      type="email"
                      disabled
                      value={user.email}
                      className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-400 cursor-not-allowed"
                    />
                  </div>

                  <Button type="submit" size="sm" loading={profileSaving} className="btn-shimmer">
                    Save Profile
                  </Button>
                </form>
              </CardContent>
            </Card>
          </Tilt3DCard>
        </ScrollReveal>

        <ScrollReveal delay={120} direction="cinema">
          <Tilt3DCard intensity={4} className="h-full rounded-2xl">
            <Card className="h-full glass-card">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Lock className="w-5 h-5 text-indigo-400" />
                  <CardTitle className="text-base">Password &amp; Credentials</CardTitle>
                </div>
                <CardDescription className="text-xs">
                  {user.hasPassword
                    ? "Update your sign-in password (minimum 8 characters)."
                    : "Set a password so you can also sign in without Google OAuth."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleChangePassword} className="space-y-4">
                  {pwMsg && (
                    <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-400 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{pwMsg}</span>
                    </div>
                  )}
                  {pwErr && (
                    <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{pwErr}</span>
                    </div>
                  )}

                  {user.hasPassword && (
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Current Password
                      </label>
                      <input
                        type="password"
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-slate-950/90 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      New Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 8 characters"
                      className="w-full bg-slate-950/90 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <Button type="submit" size="sm" variant="secondary" loading={pwSaving}>
                    Update Password
                  </Button>
                </form>
              </CardContent>
            </Card>
          </Tilt3DCard>
        </ScrollReveal>
      </div>

      {/* Data Privacy & Deletion Request Flow */}
      <ScrollReveal delay={160}>
        <Card className="border-rose-500/20 glass-card">
          <CardHeader>
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-400" />
              <CardTitle className="text-base">Data Export &amp; Account Deletion Request</CardTitle>
            </div>
            <CardDescription className="text-xs">
              In accordance with our Privacy Policy, you may request an export of your learning data or permanent account deletion. Financial tax invoices are retained solely as required by statutory accounting law.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {delErr && (
              <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{delErr}</span>
              </div>
            )}
            {delTicketId ? (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-300">
                Deletion / Data Export request logged under ticket{" "}
                <strong className="font-mono">{delTicketId}</strong>. Our governance team will process it within 72 hours.
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="border-rose-500/40 text-rose-300 hover:bg-rose-500/10"
                loading={delLoading}
                onClick={handleRequestDeletion}
              >
                <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                Request Account Data Export / Deletion
              </Button>
            )}
          </CardContent>
        </Card>
      </ScrollReveal>
    </div>
  );
}
