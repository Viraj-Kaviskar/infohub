"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { CommentSection } from "@/components/CommentSection";
import { ReviewSection } from "@/components/ReviewSection";


interface Lecture {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnail?: string;
  teacher: {
    id: string;
    name: string;
    email: string;
  };
  _count: {
    comments: number;
    reviews: number;
  };
}

export default function LecturePlayerPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const lectureId = useMemo(() => (Array.isArray(params?.id) ? params.id[0] : params?.id), [params]);
  const [lecture, setLecture] = useState<Lecture | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/lectures");
        if (!res.ok) throw new Error("Failed to fetch");
        const list: Lecture[] = await res.json();
        console.log("All lectures:", list);
        const found = list.find(l => l.id === lectureId) || null;
        console.log("Found lecture:", found);
        if (!cancelled) setLecture(found);
      } catch {
        if (!cancelled) setError("Could not load lecture");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    if (lectureId) load();
    return () => { cancelled = true; };
  }, [lectureId]);

  if (!lectureId) return null;

  if (loading) {
    return (
      <div className="min-h-screen container mx-auto px-4 py-10">
        <div className="h-8 w-40 bg-gray-200 rounded mb-6 animate-pulse"></div>
        <div className="w-full" style={{ aspectRatio: '16 / 9' }}>
          <div className="w-full h-full bg-gray-200 rounded-2xl animate-pulse"></div>
        </div>
      </div>
    );
  }

  if (error || !lecture) {
    return (
      <div className="min-h-screen container mx-auto px-4 py-10">
        <Link href="/" className="text-sm text-gray-600 hover:text-gray-900">← Back</Link>
        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded">{error || "Lecture not found"}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen container mx-auto px-4 py-8">
      <div className="mb-4">
        <button onClick={() => router.back()} className="btn-ghost">← Back</button>
      </div>

      <h1 className="mb-4">{lecture.title}</h1>
      <div className="mb-6 text-gray-600">by {lecture.teacher.name}</div>

      {/* Debug Info */}
      <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded">
        <p><strong>Debug Info:</strong></p>
        <p>Video URL: {lecture.videoUrl || "No URL"}</p>
        <p>Lecture ID: {lecture.id}</p>
      </div>

      <div className="mb-8">
        {lecture.videoUrl ? (
          <div className="relative w-full" style={{ aspectRatio: '16 / 9' }}>
            <video
              className="w-full h-full object-contain bg-black rounded-2xl"
              controls
              autoPlay={false}
              preload="metadata"
              crossOrigin="anonymous"
              onError={(e) => {
                const video = e.target as HTMLVideoElement;
                console.error('Video error:', video.error, 'URL:', lecture.videoUrl);
              }}
            >
              <source src={lecture.videoUrl} type="video/mp4" />
              <source src={lecture.videoUrl} type="video/webm" />
              <source src={lecture.videoUrl} type="video/ogg" />
              <p className="text-white text-center p-4">
                Your browser does not support the video tag. 
                <br />
                <a href={lecture.videoUrl} className="text-blue-400 underline" target="_blank" rel="noopener noreferrer">
                  Click here to download the video
                </a>
              </p>
            </video>
          </div>
        ) : (
          <div className="w-full" style={{ aspectRatio: '16 / 9' }}>
            <div className="w-full h-full bg-gray-100 rounded-2xl flex items-center justify-center">
              <div className="text-center">
                <div className="text-8xl mb-4">📹</div>
                <p className="text-xl text-gray-600 mb-2">No video uploaded</p>
                <p className="text-gray-500">Please upload a video for this lecture</p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="card">
            <div className="card-body">
              <h2 className="text-xl font-semibold mb-3">Description</h2>
              <p>{lecture.description}</p>
            </div>
          </div>

          <div className="card mt-6">
            <div className="card-body">
              <h2 className="text-xl font-semibold mb-3">Comments</h2>
              <CommentSection lectureId={lecture.id} onUpdate={() => {}} />
            </div>
          </div>
        </div>
        <div>
          <div className="card">
            <div className="card-body">
              <h2 className="text-xl font-semibold mb-3">Reviews</h2>
              <ReviewSection lectureId={lecture.id} onUpdate={() => {}} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
