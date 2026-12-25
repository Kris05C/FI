"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { COURSE_CATEGORIES } from "@/config/courses";
import { Plus, Trash2, Save, AlertCircle, CheckCircle2, PlayCircle, Lock } from "lucide-react";

interface LessonItem {
  id: string;
  title: string;
  durationMinutes: number;
  previewable: boolean;
  videoUrl: string | null;
  contentMarkdown: string | null;
}

interface ModuleItem {
  id: string;
  title: string;
  lessons: LessonItem[];
}

interface CourseItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  level: string;
  durationHours: number;
  pricePaise: number;
  originalPricePaise: number;
  thumbnailUrl: string;
  instructorName: string;
  instructorRole: string;
  instructorBio: string | null;
  published: boolean;
  refundWindowDays: number;
  modules: ModuleItem[];
}

export function CurriculumEditor({ course }: { course: CourseItem }) {
  const router = useRouter();
  const [title, setTitle] = useState(course.title);
  const [subtitle, setSubtitle] = useState(course.subtitle);
  const [description, setDescription] = useState(course.description);
  const [category, setCategory] = useState(course.category);
  const [level, setLevel] = useState(course.level);
  const [durationHours, setDurationHours] = useState(String(course.durationHours));
  const [priceRupees, setPriceRupees] = useState(String(Math.round(course.pricePaise / 100)));
  const [originalPriceRupees, setOriginalPriceRupees] = useState(
    String(Math.round(course.originalPricePaise / 100))
  );
  const [thumbnailUrl, setThumbnailUrl] = useState(course.thumbnailUrl);
  const [instructorName, setInstructorName] = useState(course.instructorName);
  const [instructorRole, setInstructorRole] = useState(course.instructorRole);
  const [instructorBio, setInstructorBio] = useState(course.instructorBio || "");
  const [savingCourse, setSavingCourse] = useState(false);
  const [courseMsg, setCourseMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [newModuleTitle, setNewModuleTitle] = useState("");
  const [addingModule, setAddingModule] = useState(false);

  const [lessonForms, setLessonForms] = useState<
    Record<
      string,
      {
        title: string;
        durationMinutes: string;
        previewable: boolean;
        videoUrl: string;
        contentMarkdown: string;
      }
    >
  >({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const getLessonDraft = (moduleId: string) =>
    lessonForms[moduleId] || {
      title: "",
      durationMinutes: "15",
      previewable: false,
      videoUrl: "",
      contentMarkdown: "",
    };

  const setLessonDraft = (
    moduleId: string,
    patch: Partial<{
      title: string;
      durationMinutes: string;
      previewable: boolean;
      videoUrl: string;
      contentMarkdown: string;
    }>
  ) => {
    setLessonForms((prev) => ({
      ...prev,
      [moduleId]: { ...getLessonDraft(moduleId), ...patch },
    }));
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCourse(true);
    setError(null);
    setCourseMsg(null);
    try {
      const res = await fetch(`/api/admin/courses/${course.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          subtitle,
          description,
          category,
          level,
          durationHours: Number(durationHours),
          priceRupees: Number(priceRupees),
          originalPriceRupees: Number(originalPriceRupees),
          thumbnailUrl,
          instructorName,
          instructorRole,
          instructorBio,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save course");
      setCourseMsg("Course details updated.");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save course");
    } finally {
      setSavingCourse(false);
    }
  };

  const handleAddModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModuleTitle.trim()) return;
    setAddingModule(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/courses/${course.id}/modules`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newModuleTitle }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add module");
      setNewModuleTitle("");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to add module");
    } finally {
      setAddingModule(false);
    }
  };

  const handleDeleteModule = async (moduleId: string) => {
    setBusyId(moduleId);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/courses/${course.id}/modules?moduleId=${encodeURIComponent(moduleId)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete module");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete module");
    } finally {
      setBusyId(null);
    }
  };

  const handleAddLesson = async (moduleId: string, e: React.FormEvent) => {
    e.preventDefault();
    const draft = getLessonDraft(moduleId);
    if (!draft.title.trim()) return;
    setBusyId(`add-${moduleId}`);
    setError(null);
    try {
      const res = await fetch(`/api/admin/courses/${course.id}/lessons`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moduleId,
          title: draft.title,
          durationMinutes: Number(draft.durationMinutes) || 15,
          previewable: draft.previewable,
          videoUrl: draft.videoUrl,
          contentMarkdown: draft.contentMarkdown,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add lesson");
      setLessonForms((prev) => ({
        ...prev,
        [moduleId]: {
          title: "",
          durationMinutes: "15",
          previewable: false,
          videoUrl: "",
          contentMarkdown: "",
        },
      }));
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to add lesson");
    } finally {
      setBusyId(null);
    }
  };

  const handleTogglePreview = async (lesson: LessonItem) => {
    setBusyId(lesson.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/courses/${course.id}/lessons`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: lesson.id,
          previewable: !lesson.previewable,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update lesson");
      }
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update lesson");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteLesson = async (lessonId: string) => {
    setBusyId(lessonId);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/courses/${course.id}/lessons?lessonId=${encodeURIComponent(lessonId)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete lesson");
      }
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete lesson");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {courseMsg && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-400 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{courseMsg}</span>
        </div>
      )}

      {/* Course Metadata Form */}
      <Card className="glass-panel">
        <CardHeader>
          <CardTitle className="text-base">Course Metadata &amp; Instructor</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveCourse} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Subtitle</label>
                <input
                  type="text"
                  required
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {COURSE_CATEGORIES.filter((c) => c.value !== "all").map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Level</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                  <option value="PROFESSIONAL">Professional</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Hours</label>
                <input
                  type="number"
                  min={1}
                  value={durationHours}
                  onChange={(e) => setDurationHours(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Price (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={priceRupees}
                  onChange={(e) => setPriceRupees(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Original (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={originalPriceRupees}
                  onChange={(e) => setOriginalPriceRupees(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Thumbnail URL</label>
                <input
                  type="url"
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Instructor Name</label>
                <input
                  type="text"
                  value={instructorName}
                  onChange={(e) => setInstructorName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Instructor Role</label>
                <input
                  type="text"
                  value={instructorRole}
                  onChange={(e) => setInstructorRole(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Instructor Bio</label>
              <input
                type="text"
                value={instructorBio}
                onChange={(e) => setInstructorBio(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" size="sm" loading={savingCourse}>
                <Save className="w-3.5 h-3.5 mr-1.5" />
                Save Metadata
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Add Module */}
      <Card className="glass-card">
        <CardContent className="p-5">
          <form onSubmit={handleAddModule} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              value={newModuleTitle}
              onChange={(e) => setNewModuleTitle(e.target.value)}
              placeholder="New module title (e.g. Module 2: Production Deployment)"
              className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
            />
            <Button type="submit" size="sm" loading={addingModule}>
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Add Module
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Modules & Lessons */}
      <div className="space-y-6">
        {course.modules.map((mod) => {
          const draft = getLessonDraft(mod.id);
          return (
            <Card key={mod.id} className="glass-panel">
              <CardHeader className="flex flex-row items-center justify-between border-b border-slate-800/80">
                <div>
                  <CardTitle className="text-base">{mod.title}</CardTitle>
                  <p className="text-xs text-slate-400 mt-0.5">{mod.lessons.length} lessons</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-rose-400 hover:text-rose-300"
                  loading={busyId === mod.id}
                  onClick={() => handleDeleteModule(mod.id)}
                >
                  <Trash2 className="w-3.5 h-3.5 mr-1" />
                  Delete Module
                </Button>
              </CardHeader>

              <CardContent className="p-5 space-y-5">
                {mod.lessons.length > 0 && (
                  <div className="divide-y divide-slate-800/70 border border-slate-800 rounded-xl overflow-hidden">
                    {mod.lessons.map((lesson) => (
                      <div
                        key={lesson.id}
                        className="p-3.5 bg-slate-950/60 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {lesson.previewable ? (
                            <PlayCircle className="w-4 h-4 text-indigo-400 shrink-0" />
                          ) : (
                            <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                          )}
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white truncate">
                              {lesson.title}
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono">
                              {lesson.durationMinutes} min •{" "}
                              {lesson.videoUrl ? "Video attached" : "Markdown notes"}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleTogglePreview(lesson)}
                            disabled={busyId === lesson.id}
                            className="text-[11px]"
                          >
                            <Badge variant={lesson.previewable ? "success" : "neutral"}>
                              {lesson.previewable ? "Free Preview" : "Enrolled Only"}
                            </Badge>
                          </button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-rose-400 hover:text-rose-300"
                            loading={busyId === lesson.id}
                            onClick={() => handleDeleteLesson(lesson.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add Lesson Form */}
                <form
                  onSubmit={(e) => handleAddLesson(mod.id, e)}
                  className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-3"
                >
                  <div className="text-xs font-semibold text-slate-300">Add Lesson to {mod.title}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <input
                      type="text"
                      required
                      value={draft.title}
                      onChange={(e) => setLessonDraft(mod.id, { title: e.target.value })}
                      placeholder="Lesson title"
                      className="sm:col-span-2 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="number"
                      min={1}
                      value={draft.durationMinutes}
                      onChange={(e) =>
                        setLessonDraft(mod.id, { durationMinutes: e.target.value })
                      }
                      placeholder="Minutes"
                      className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                    />
                    <label className="flex items-center gap-2 text-xs text-slate-300 px-2">
                      <input
                        type="checkbox"
                        checked={draft.previewable}
                        onChange={(e) =>
                          setLessonDraft(mod.id, { previewable: e.target.checked })
                        }
                      />
                      Free preview
                    </label>
                  </div>

                  <input
                    type="url"
                    value={draft.videoUrl}
                    onChange={(e) => setLessonDraft(mod.id, { videoUrl: e.target.value })}
                    placeholder="Video / Embed URL (optional)"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                  />

                  <textarea
                    rows={2}
                    value={draft.contentMarkdown}
                    onChange={(e) =>
                      setLessonDraft(mod.id, { contentMarkdown: e.target.value })
                    }
                    placeholder="Lesson notes / markdown content..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-xs text-white resize-none"
                  />

                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      size="sm"
                      loading={busyId === `add-${mod.id}`}
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" />
                      Add Lesson
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
