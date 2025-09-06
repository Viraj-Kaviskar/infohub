"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Navigation } from "@/components/Navigation";
import { LoadingSpinner } from "@/components/LoadingSpinner";
// import { VideoUpload } from "@/components/VideoUpload";

interface Video {
  id: string;
  title: string;
  description: string;
  url: string;
  thumbnail?: string;
  duration: number;
  order: number;
}

interface Course {
  id?: string;
  title: string;
  description: string;
  isPublished: boolean;
  videos: Video[];
}

export default function CreateCoursePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [course, setCourse] = useState<Course>({
    title: "",
    description: "",
    isPublished: false,
    videos: []
  });
  const [step, setStep] = useState<"details" | "lectures" | "review">("details");
  const [lectureCount, setLectureCount] = useState<number>(0);
  const [lectures, setLectures] = useState<Array<{
    order: number;
    title: string;
    description: string;
    video?: { id: string; title: string; filePath: string };
    uploadStatus: "idle" | "uploading" | "done" | "error";
    error?: string;
  }>>([]);

  useEffect(() => {
    if (status === "authenticated") {
      if (session?.user?.role !== "TEACHER") {
        router.push("/");
        return;
      }
    } else if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, session, router]);

  // Removed unused handleVideoUploaded helper

  const ensureLectureArraySize = (count: number) => {
    setLectures(prev => {
      const next = [...prev];
      if (count > next.length) {
        for (let i = next.length; i < count; i++) {
          next.push({
            order: i + 1,
            title: `Lecture ${i + 1}`,
            description: "",
            uploadStatus: "idle",
          });
        }
      } else if (count < next.length) {
        next.length = Math.max(0, count);
      }
      return next.map((l, idx) => ({ ...l, order: idx + 1, title: l.title || `Lecture ${idx + 1}` }));
    });
  };

  const handleLectureFileChange = async (index: number, file: File | null) => {
    if (!file) return;
    setLectures(prev => prev.map((l, i) => i === index ? { ...l, uploadStatus: "uploading", error: undefined } : l));
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('title', file.name.replace(/\.[^/.]+$/, ''));
      form.append('description', `Video: ${file.name}`);
      const res = await fetch('/api/videos/upload-file', { method: 'POST', body: form });
      if (!res.ok) {
        throw new Error('Upload failed');
      }
      const data = await res.json();
      setLectures(prev => prev.map((l, i) => i === index ? {
        ...l,
        uploadStatus: "done",
        video: { id: data.video.id, title: data.video.title, filePath: data.video.filePath },
      } : l));
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Upload failed';
      setLectures(prev => prev.map((l, i) => i === index ? { ...l, uploadStatus: "error", error: message } : l));
      alert(message);
    }
  };

  // Removed unused updateVideo helper

  // Removed unused removeVideo helper

  // Removed unused reorderVideos function

  const saveCourse = async () => {
    if (!course.title.trim()) {
      alert("Please enter a course title");
      return;
    }

    setLoading(true);
    try {
      // Build videos from lectures (only those with uploaded videos)
      const videos = lectures.filter(l => l.video).map(l => ({
        id: l.video!.id,
        title: l.title || `Lecture ${l.order}`,
        description: l.description || `Video: ${l.video!.title}`,
        url: l.video!.filePath,
        thumbnail: "",
        duration: 0,
        order: l.order,
      }));

      const response = await fetch('/api/courses/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: course.title,
          description: course.description,
          isPublished: course.isPublished,
          videos
        }),
      });

      if (response.ok) {
        const result = await response.json();
        alert('Course created successfully!');
        router.push(`/course/${result.id || result.course.id}`);
      } else {
        const error = await response.json();
        alert(`Error creating course: ${error.error}`);
      }
    } catch (error) {
      console.error('Error saving course:', error);
      alert('Failed to save course');
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <LoadingSpinner size="lg" text="Loading..." />
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  if (session?.user?.role !== "TEACHER") {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
            <p className="text-gray-600">Only teachers can create courses.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Create New Course</h1>
              <p className="text-gray-600">Build your course step by step</p>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={saveCourse}
                disabled={loading || !course.title.trim()}
                className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all transform hover:scale-105 shadow-lg"
              >
                {loading ? "Saving..." : "💾 Save Course"}
              </button>
            </div>
          </div>

          {/* Stepper UI */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6 p-6">
            <div className="flex items-center gap-3 mb-6 text-sm">
              <div className={`px-3 py-1 rounded-full ${step === 'details' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'}`}>1. Details</div>
              <div className="text-gray-400">→</div>
              <div className={`px-3 py-1 rounded-full ${step === 'lectures' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'}`}>2. Lectures</div>
              <div className="text-gray-400">→</div>
              <div className={`px-3 py-1 rounded-full ${step === 'review' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'}`}>3. Review & Save</div>
            </div>

            {step === 'details' && (
              <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Course Information</h2>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Course Title *</label>
                      <input
                        type="text"
                        value={course.title}
                        onChange={(e) => setCourse(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Enter course title"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                      <textarea
                        value={course.description}
                        onChange={(e) => setCourse(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Describe your course..."
                        rows={4}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Course Thumbnail (JPG only)</label>
                      <input
                        type="file"
                        accept="image/jpeg"
                        onChange={async (e) => {
                          if (!e.target.files || e.target.files.length === 0) return;
                          if (!course.id) {
                            alert('Save the course first to upload a thumbnail.');
                            e.currentTarget.value = '';
                            return;
                          }
                          const file = e.target.files[0];
                          const form = new FormData();
                          form.append('file', file);
                          const res = await fetch(`/api/courses/${course.id}/thumbnail`, { method: 'POST', body: form });
                          if (!res.ok) {
                            alert('Thumbnail upload failed');
                            e.currentTarget.value = '';
                            return;
                          }
                          alert('Thumbnail uploaded');
                          e.currentTarget.value = '';
                        }}
                        className="block w-full text-sm"
                      />
                      <p className="text-xs text-gray-500 mt-1">Tip: Use 1280x720 JPG for best results.</p>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="isPublished"
                        checked={course.isPublished}
                        onChange={(e) => setCourse(prev => ({ ...prev, isPublished: e.target.checked }))}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="isPublished" className="ml-2 block text-sm text-gray-900">Publish course immediately</label>
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Number of Lectures</h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">How many lectures does this course include?</label>
                      <input
                        type="number"
                        min={0}
                        value={lectureCount}
                        onChange={(e) => {
                          const val = Math.max(0, parseInt(e.target.value || '0', 10));
                          setLectureCount(val);
                          ensureLectureArraySize(val);
                        }}
                        className="w-40 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <p className="text-xs text-gray-500 mt-1">You can change this later before saving.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setStep('lectures')}
                  disabled={!course.title.trim()}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all"
                >
                  Next: Lectures →
                </button>
              </div>
              </>
            )}

            {step === 'lectures' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Add Lectures ({lectures.length})</h2>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setStep('details')}
                      className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700"
                    >
                      ← Back
                    </button>
                    <button
                      onClick={() => setStep('review')}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg"
                    >
                      Review →
                    </button>
                  </div>
                </div>

                {lectures.length === 0 && (
                  <div className="p-4 border rounded-lg bg-gray-50 text-gray-700">Set the number of lectures in Details step.</div>
                )}

                <div className="space-y-6">
                  {lectures.map((lec, idx) => (
                    <div key={idx} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold">Lecture {lec.order}</h3>
                      </div>
                      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-1">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Video File</label>
                          <input
                            type="file"
                            accept="video/*"
                            onChange={(e) => handleLectureFileChange(idx, e.target.files?.[0] || null)}
                            className="block w-full text-sm"
                          />
                          <div className="text-xs text-gray-500 mt-2">
                            {lec.uploadStatus === 'idle' && 'No file selected'}
                            {lec.uploadStatus === 'uploading' && 'Uploading...'}
                            {lec.uploadStatus === 'done' && `Uploaded: ${lec.video?.title}`}
                            {lec.uploadStatus === 'error' && `Error: ${lec.error}`}
                          </div>
                        </div>
                        <div className="md:col-span-1">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Lecture Title</label>
                          <input
                            type="text"
                            value={lec.title}
                            onChange={(e) => setLectures(prev => prev.map((l, i) => i === idx ? { ...l, title: e.target.value } : l))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div className="md:col-span-1">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Lecture Description</label>
                          <textarea
                            value={lec.description}
                            onChange={(e) => setLectures(prev => prev.map((l, i) => i === idx ? { ...l, description: e.target.value } : l))}
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                    </div>)
                  )}
                </div>

                <div className="mt-6 flex justify-between">
                  <button onClick={() => setStep('details')} className="px-6 py-3 rounded-lg border border-gray-300 text-gray-700">← Back</button>
                  <button onClick={() => setStep('review')} className="bg-blue-600 text-white px-6 py-3 rounded-lg">Review →</button>
                </div>
              </div>
            )}

            {step === 'review' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Review</h2>
                  <div className="flex gap-2">
                    <button onClick={() => setStep('lectures')} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700">← Back</button>
                    <button
                      onClick={saveCourse}
                      disabled={loading || !course.title.trim()}
                      className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      {loading ? "Saving..." : "💾 Save Course"}
                    </button>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="border rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-2">Course</h3>
                    <div className="text-sm text-gray-700">Title: {course.title || '—'}</div>
                    <div className="text-sm text-gray-700">Description: {course.description || '—'}</div>
                    <div className="text-sm text-gray-700">Publish: {course.isPublished ? 'Yes' : 'No'}</div>
                    <div className="text-sm text-gray-700">Lectures: {lectures.length}</div>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-4">Lectures</h3>
                    {lectures.length === 0 ? (
                      <div className="text-gray-600">No lectures</div>
                    ) : (
                      <div className="space-y-3">
                        {lectures.map((lec) => (
                          <div key={lec.order} className="border rounded p-3 bg-gray-50">
                            <div className="font-medium">Lecture {lec.order}: {lec.title || `Lecture ${lec.order}`}</div>
                            <div className="text-sm text-gray-700">Description: {lec.description || '—'}</div>
                            <div className="text-sm text-gray-700">Video: {lec.video ? lec.video.title : 'Not uploaded'}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
