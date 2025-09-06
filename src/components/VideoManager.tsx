"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { LoadingSpinner } from "./LoadingSpinner";

interface Video {
  id: string;
  title: string;
  description: string;
  url: string;
  thumbnail?: string;
  createdAt: string;
  courseId?: string;
  lectureId?: string;
}

interface Course {
  id: string;
  title: string;
  description: string;
}

interface VideoManagerProps {
  onClose?: () => void;
}

export function VideoManager({ onClose }: VideoManagerProps) {
  const [videos, setVideos] = useState<Video[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [assigningVideo, setAssigningVideo] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<string>("");
  const [filter, setFilter] = useState<"all" | "assigned" | "unassigned">("all");

  useEffect(() => {
    fetchVideos();
    fetchCourses();
  }, []);

  const fetchVideos = async () => {
    try {
      const response = await fetch("/api/videos");
      if (response.ok) {
        const data = await response.json();
        setVideos(data);
      }
    } catch (error) {
      console.error("Error fetching videos:", error);
    }
  };

  const fetchCourses = async () => {
    try {
      const response = await fetch("/api/courses");
      if (response.ok) {
        const data = await response.json();
        setCourses(data);
      }
    } catch (error) {
      console.error("Error fetching courses:", error);
    } finally {
      setLoading(false);
    }
  };

  const assignVideoToCourse = async (videoId: string, courseId: string) => {
    setAssigningVideo(videoId);
    try {
      const response = await fetch(`/api/videos/${videoId}/assign`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ courseId }),
      });

      if (response.ok) {
        // Update the video in the local state
        setVideos(prev => prev.map(video => 
          video.id === videoId 
            ? { ...video, courseId: courseId }
            : video
        ));
        setSelectedCourse("");
      } else {
        console.error("Failed to assign video to course");
      }
    } catch (error) {
      console.error("Error assigning video:", error);
    } finally {
      setAssigningVideo(null);
    }
  };

  const removeVideoFromCourse = async (videoId: string) => {
    setAssigningVideo(videoId);
    try {
      const response = await fetch(`/api/videos/${videoId}/assign`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ courseId: null }),
      });

      if (response.ok) {
        setVideos(prev => prev.map(video => 
          video.id === videoId 
            ? { ...video, courseId: undefined }
            : video
        ));
      } else {
        console.error("Failed to remove video from course");
      }
    } catch (error) {
      console.error("Error removing video:", error);
    } finally {
      setAssigningVideo(null);
    }
  };

  const filteredVideos = videos.filter(video => {
    if (filter === "assigned") return video.courseId;
    if (filter === "unassigned") return !video.courseId;
    return true;
  });

  const getCourseTitle = (courseId?: string) => {
    if (!courseId) return "Not assigned";
    const course = courses.find(c => c.id === courseId);
    return course?.title || "Unknown course";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6 max-w-6xl mx-auto">
        <LoadingSpinner size="lg" text="Loading videos..." />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">📹 Video Manager</h2>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-xl"
          >
            ✕
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6">
        <button
          onClick={() => setFilter("all")}
          className={`flex-1 py-2 px-4 rounded-md font-medium transition-all ${
            filter === "all"
              ? "bg-white text-blue-600 shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          All Videos ({videos.length})
        </button>
        <button
          onClick={() => setFilter("assigned")}
          className={`flex-1 py-2 px-4 rounded-md font-medium transition-all ${
            filter === "assigned"
              ? "bg-white text-blue-600 shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          Assigned ({videos.filter(v => v.courseId).length})
        </button>
        <button
          onClick={() => setFilter("unassigned")}
          className={`flex-1 py-2 px-4 rounded-md font-medium transition-all ${
            filter === "unassigned"
              ? "bg-white text-blue-600 shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          Unassigned ({videos.filter(v => !v.courseId).length})
        </button>
      </div>

      {/* Videos Grid */}
      {filteredVideos.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-gray-400 text-8xl mb-6">📹</div>
          <h3 className="text-2xl font-medium text-gray-900 mb-4">
            {filter === "all" ? "No videos uploaded yet" : 
             filter === "assigned" ? "No assigned videos" : "No unassigned videos"}
          </h3>
          <p className="text-gray-600">
            {filter === "all" ? "Upload some videos to get started!" :
             filter === "assigned" ? "Videos assigned to courses will appear here" :
             "Videos not assigned to any course will appear here"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVideos.map((video) => (
            <div key={video.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
              {/* Video Thumbnail */}
              <div className="relative h-32 bg-gray-100 rounded-lg mb-4 overflow-hidden">
                {video.thumbnail ? (
                  <Image
                    src={video.thumbnail}
                    alt={video.title}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-4xl">🎥</span>
                  </div>
                )}
                <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                  {video.courseId ? "📚 Assigned" : "📤 Unassigned"}
                </div>
              </div>

              {/* Video Info */}
              <div className="mb-4">
                <h3 className="font-semibold text-gray-900 mb-1 truncate" title={video.title}>
                  {video.title}
                </h3>
                <p className="text-sm text-gray-600 mb-2 line-clamp-2" title={video.description}>
                  {video.description}
                </p>
                <p className="text-xs text-gray-500">
                  Uploaded: {formatDate(video.createdAt)}
                </p>
                <p className="text-xs text-gray-500">
                  Course: {getCourseTitle(video.courseId)}
                </p>
              </div>

              {/* Assignment Controls */}
              <div className="space-y-2">
                {video.courseId ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => removeVideoFromCourse(video.id)}
                      disabled={assigningVideo === video.id}
                      className="flex-1 bg-red-100 text-red-700 px-3 py-2 rounded text-sm hover:bg-red-200 transition-colors disabled:opacity-50"
                    >
                      {assigningVideo === video.id ? "Removing..." : "Remove from Course"}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <select
                      value={selectedCourse}
                      onChange={(e) => setSelectedCourse(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select a course...</option>
                      {courses.map((course) => (
                        <option key={course.id} value={course.id}>
                          {course.title}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => assignVideoToCourse(video.id, selectedCourse)}
                      disabled={!selectedCourse || assigningVideo === video.id}
                      className="w-full bg-blue-600 text-white px-3 py-2 rounded text-sm hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {assigningVideo === video.id ? "Assigning..." : "Assign to Course"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Instructions */}
      <div className="mt-8 p-4 bg-blue-50 rounded-lg">
        <h4 className="font-semibold text-blue-900 mb-2">📋 Video Management Instructions:</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• <strong>All Videos:</strong> View all uploaded videos</li>
          <li>• <strong>Assigned:</strong> Videos that are part of a course</li>
          <li>• <strong>Unassigned:</strong> Videos not yet assigned to any course</li>
          <li>• Select a course from the dropdown to assign unassigned videos</li>
          <li>• Use "Remove from Course" to unassign videos from courses</li>
          <li>• Videos can be reassigned to different courses at any time</li>
        </ul>
      </div>
    </div>
  );
}
