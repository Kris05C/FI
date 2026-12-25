"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Edit3, Eye, EyeOff, AlertCircle } from "lucide-react";

export function CourseActions({
  course,
}: {
  course: {
    id: string;
    slug: string;
    title: string;
    subtitle: string;
    pricePaise: number;
    refundWindowDays: number;
    published: boolean;
  };
}) {
  const router = useRouter();
  const [toggling, setToggling] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [title, setTitle] = useState(course.title);
  const [subtitle, setSubtitle] = useState(course.subtitle);
  const [priceRupees, setPriceRupees] = useState(String(Math.round(course.pricePaise / 100)));
  const [refundDays, setRefundDays] = useState(String(course.refundWindowDays));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTogglePublish = async () => {
    setToggling(true);
    try {
      const res = await fetch(`/api/admin/courses/${course.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !course.published }),
      });
      if (res.ok) router.refresh();
    } finally {
      setToggling(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/courses/${course.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          subtitle,
          priceRupees: Number(priceRupees),
          refundWindowDays: Number(refundDays),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update course");
      setEditOpen(false);
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          loading={toggling}
          onClick={handleTogglePublish}
          title={course.published ? "Unpublish course" : "Publish course"}
        >
          {course.published ? (
            <>
              <EyeOff className="w-3.5 h-3.5 mr-1 text-amber-400" />
              Unpublish
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5 mr-1 text-emerald-400" />
              Publish
            </>
          )}
        </Button>

        <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
          <Edit3 className="w-3.5 h-3.5 mr-1" />
          Quick Edit
        </Button>

        <Link href={`/admin/courses/${course.id}`}>
          <Button variant="outline" size="sm">
            Curriculum
          </Button>
        </Link>

        <Link href={`/courses/${course.slug}`}>
          <Button variant="ghost" size="sm">
            View
          </Button>
        </Link>
      </div>

      <Modal
        isOpen={editOpen}
        onClose={() => !saving && setEditOpen(false)}
        title="Edit Course Details"
        description={`Slug: ${course.slug}`}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Course Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Subtitle</label>
            <input
              type="text"
              required
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Price (₹ INR)</label>
              <input
                type="number"
                min={0}
                required
                value={priceRupees}
                onChange={(e) => setPriceRupees(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Refund Window (Days)</label>
              <input
                type="number"
                min={0}
                required
                value={refundDays}
                onChange={(e) => setRefundDays(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={saving}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
