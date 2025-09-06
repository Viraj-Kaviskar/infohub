"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { Navigation } from "@/components/Navigation";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { CustomVideoPlayer } from "@/components/CustomVideoPlayer";
import { useParams, useRouter } from "next/navigation";

interface Video {
  id: string;
  title: string;
  description: string;
  url?: string;
  filePath?: string;
  thumbnail?: string;
  duration: number;
  order: number;
  isWatched: boolean;
  progress: number;
}

interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail?: string;
  teacher: {
    id?: string;
    name: string;
    email: string;
  };
  videos: Video[];
  totalVideos: number;
  completedVideos: number;
  progress: number;
}

export default function CourseViewerPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const routeParams = useParams<{ id: string | string[] }>();
  const idParam = routeParams?.id;
  const courseId = Array.isArray(idParam) ? (idParam[0] || "") : (idParam || "");
  const [course, setCourse] = useState<Course | null>(null);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isVideoMinimized, setIsVideoMinimized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [videoProgress, setVideoProgress] = useState(0);

  // Helper function to check if video is a file upload
  const isFileVideo = (video: { filePath?: string; url?: string }): boolean => {
    return Boolean(video.filePath || (video.url && !video.url.includes('youtube.com') && !video.url.includes('youtu.be')));
  };

  const fetchCourseData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch actual course data from API
      if (!courseId) {
        // No id in URL → redirect to courses list
        router.replace('/courses');
        return;
      }
      const response = await fetch(`/api/courses/${courseId}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          router.replace('/courses');
          return;
        }
        throw new Error('Failed to fetch course');
      }
      
      const courseData = await response.json();
      
              // Transform the API data to match our interface - include YouTube videos
        const transformedCourse: Course = {
          id: courseData.id,
          title: courseData.title,
          description: courseData.description,
          thumbnail: courseData.thumbnail,
          teacher: {
            id: courseData.teacher?.id,
            name: courseData.teacher?.name || 'Unknown',
            email: courseData.teacher?.email || 'unknown@example.com'
          },
          videos: courseData.lectures?.flatMap((lecture: { id: string; title: string; description: string; videoUrl?: string; videos?: Array<{ id: string; title?: string; description?: string; videoUrl?: string; filePath?: string; duration?: number; order?: number; isUrl?: boolean }>; order?: number }, lectureIndex: number) => {
            // If lecture has videos, use them (include both uploaded and YouTube videos)
            if (lecture.videos && lecture.videos.length > 0) {
              return lecture.videos.map((video: { id: string; title?: string; description?: string; videoUrl?: string; filePath?: string; duration?: number; order?: number; isUrl?: boolean }, videoIndex: number) => ({
                id: video.id,
                title: video.title || lecture.title,
                description: video.description || lecture.description,
                // For uploaded files, filePath will be present and player will stream via /api/videos/[id]/stream
                filePath: video.filePath,
                // Keep URL if present (e.g., YouTube or legacy)
                url: video.videoUrl,
                duration: video.duration || 0,
                order: video.order || (lectureIndex * 100 + videoIndex + 1),
                isWatched: false,
                progress: 0
              }));
            }
            // If lecture has videoUrl directly, use it (include both uploaded and YouTube videos)
            else if (lecture.videoUrl) {
              return [{
                id: lecture.id,
                title: lecture.title,
                description: lecture.description,
                url: lecture.videoUrl,
                duration: 0,
                order: lecture.order || lectureIndex + 1,
                isWatched: false,
                progress: 0
              }];
            }
            // No video content
            return [];
          }) || [],
          totalVideos: courseData.lectures?.reduce((total: number, lecture: { videos?: Array<{ videoUrl: string }>; videoUrl?: string }) => {
            if (lecture.videos && lecture.videos.length > 0) {
              return total + lecture.videos.length;
            } else if (lecture.videoUrl) {
              return total + 1;
            }
            return total;
          }, 0) || 0,
          completedVideos: 0,
          progress: 0
        };

      setCourse(transformedCourse);
    } catch (error) {
      console.error("Error fetching course:", error);
      router.replace('/courses');
      return;
    } finally {
      setLoading(false);
    }
  }, [courseId, router]);

  useEffect(() => {
    // Temporarily bypass authentication for testing
    fetchCourseData();
  }, [fetchCourseData]);

  const currentVideo = course?.videos[currentVideoIndex];

  const isTeacherOwner = Boolean(session?.user?.id && course?.teacher?.id && session.user.id === course.teacher.id);

  // Management: Create Lecture
  const [newLecture, setNewLecture] = useState({ title: "", description: "", videoUrl: "" });
  const [creatingLecture, setCreatingLecture] = useState(false);
  const createLecture = async () => {
    if (!course?.id || !newLecture.title.trim() || !newLecture.description.trim()) return;
    try {
      setCreatingLecture(true);
      const res = await fetch(`/api/lectures`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newLecture.title.trim(),
          description: newLecture.description.trim(),
          videoUrl: newLecture.videoUrl.trim() || undefined,
          courseId: course.id
        })
      });
      if (!res.ok) throw new Error("Failed to create lecture");
      await fetchCourseData();
      setNewLecture({ title: "", description: "", videoUrl: "" });
    } catch (e) {
      console.error(e);
      alert("Could not create lecture");
    } finally {
      setCreatingLecture(false);
    }
  };

  // Management: Delete Lecture
  const [deletingLectureId, setDeletingLectureId] = useState<string | null>(null);
  const deleteLecture = async (lectureId: string) => {
    if (!lectureId) return;
    if (!confirm("Delete this lecture? This cannot be undone.")) return;
    try {
      setDeletingLectureId(lectureId);
      const res = await fetch(`/api/lectures/${lectureId}/delete`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete lecture");
      await fetchCourseData();
    } catch (e) {
      console.error(e);
      alert("Could not delete lecture");
    } finally {
      setDeletingLectureId(null);
    }
  };

  // Management: Upload Course Thumbnail (JPG)
  const [thumbUploading, setThumbUploading] = useState(false);
  const onUploadThumbnail = async (file?: File | null) => {
    if (!file || !course?.id) return;
    const formData = new FormData();
    formData.append("file", file);
    try {
      setThumbUploading(true);
      const res = await fetch(`/api/courses/${course.id}/thumbnail`, {
        method: "POST",
        body: formData
      });
      if (!res.ok) throw new Error("Failed to upload thumbnail");
      await fetchCourseData();
    } catch (e) {
      console.error(e);
      alert("Thumbnail upload failed (JPG only)");
    } finally {
      setThumbUploading(false);
    }
  };

  // Management: Delete Course
  const [deletingCourse, setDeletingCourse] = useState(false);
  const onDeleteCourse = async () => {
    if (!course?.id) return;
    if (!confirm("Delete this course and all its data?")) return;
    try {
      setDeletingCourse(true);
      const res = await fetch(`/api/courses/${course.id}/delete`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete course");
      router.replace("/dashboard/teacher");
    } catch (e) {
      console.error(e);
      alert("Could not delete course");
    } finally {
      setDeletingCourse(false);
    }
  };

  const nextVideo = () => {
    if (course && currentVideoIndex < course.videos.length - 1) {
      setCurrentVideoIndex(currentVideoIndex + 1);
      setVideoProgress(0);
    }
  };

  const previousVideo = () => {
    if (currentVideoIndex > 0) {
      setCurrentVideoIndex(currentVideoIndex - 1);
      setVideoProgress(0);
    }
  };

  const selectVideo = (index: number) => {
    setCurrentVideoIndex(index);
    setVideoProgress(0);
  };

  const updateVideoProgress = (progress: number) => {
    setVideoProgress(progress);
    
    // Mark video as watched if progress > 90%
    if (progress > 90 && course) {
      setCourse(prev => {
        if (!prev) return prev;
        
        const updatedVideos = prev.videos.map((video, index) => 
          index === currentVideoIndex 
            ? { ...video, isWatched: true, progress: 100 }
            : video
        );
        
        const completedVideos = updatedVideos.filter(v => v.isWatched).length;
        const totalProgress = (completedVideos / prev.totalVideos) * 100;
        
        return {
          ...prev,
          videos: updatedVideos,
          completedVideos,
          progress: totalProgress
        };
      });
    }
  };

  if (!courseId) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <LoadingSpinner size="lg" text="Redirecting..." />
        </div>
      </div>
    );
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <LoadingSpinner size="lg" text="Loading course..." />
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-red-600 mb-4">Course Not Found</h1>
            <p className="text-gray-600">The course you're looking for doesn't exist.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        {/* Course Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{course.title}</h1>
              <p className="text-gray-600 mb-2">{course.description}</p>
              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <span>By {course.teacher.name}</span>
                <span>•</span>
                <span>{course.totalVideos} videos</span>
                <span>•</span>
                <span>{course.completedVideos} completed</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-blue-600">{course.progress}%</div>
              <div className="text-sm text-gray-500">Complete</div>
              <div className="w-32 h-2 bg-gray-200 rounded-full mt-2">
                <div 
                  className="h-2 bg-blue-600 rounded-full transition-all duration-300"
                  style={{ width: `${course.progress}%` }}
                ></div>
              </div>
              {isTeacherOwner && (
                <div className="mt-3 flex items-center justify-end gap-3">
                  <label className="text-sm">
                    <span className="mr-2">Thumbnail (JPG):</span>
                    <input
                      type="file"
                      accept="image/jpeg"
                      onChange={(e) => onUploadThumbnail(e.target.files?.[0])}
                      disabled={thumbUploading}
                    />
                  </label>
                  <button
                    onClick={onDeleteCourse}
                    disabled={deletingCourse}
                    className="px-3 py-2 rounded bg-red-500 text-white hover:bg-red-600 text-sm"
                  >
                    {deletingCourse ? "Deleting..." : "Delete Course"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Video Player Section */}
          <div className={`lg:col-span-3 ${isVideoMinimized ? 'lg:col-span-2' : ''}`}>
            {/* Video Player */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
              <div className="relative">
                <div className="bg-black aspect-video relative">
                  {currentVideo ? (
                    isFileVideo(currentVideo) ? (
                      <CustomVideoPlayer
                        key={currentVideo.id}
                        videoId={currentVideo.id}
                        title={currentVideo.title}
                        className="w-full h-full"
                        onProgress={(progress) => setVideoProgress(progress)}
                      />
                    ) : currentVideo.url ? (
                      <video
                        key={currentVideo.id}
                        className="w-full h-full object-contain"
                        controls
                        autoPlay={false}
                        preload="metadata"
                        crossOrigin="anonymous"
                        onLoadStart={() => console.log('Video loading started:', currentVideo.url)}
                        onCanPlay={() => console.log('Video can play:', currentVideo.url)}
                        onError={(e) => {
                          const video = e.target as HTMLVideoElement;
                          console.error('Video error:', video.error, 'URL:', currentVideo.url);
                        }}
                        playsInline
                        onTimeUpdate={(e) => {
                          const video = e.target as HTMLVideoElement;
                          const progress = (video.currentTime / video.duration) * 100;
                          updateVideoProgress(progress);
                        }}
                        onLoadedMetadata={(e) => {
                          const video = e.target as HTMLVideoElement;
                          console.log('Video metadata loaded:', video.duration, 'seconds');
                          // Update the video duration in the course data
                          setCourse(prev => {
                            if (!prev) return prev;
                            const updatedVideos = prev.videos.map((v, index) => 
                              index === currentVideoIndex 
                                ? { ...v, duration: Math.floor(video.duration) }
                                : v
                            );
                            return { ...prev, videos: updatedVideos };
                          });
                        }}
                        onPlay={() => {
                          console.log('Video started playing:', currentVideo.url);
                          // Mark video as started
                          setCourse(prev => {
                            if (!prev) return prev;
                            const updatedVideos = prev.videos.map((v, index) => 
                              index === currentVideoIndex 
                                ? { ...v, isWatched: true }
                                : v
                            );
                            return { ...prev, videos: updatedVideos };
                          });
                        }}
                      >
                        <source src={currentVideo.url} type="video/mp4" />
                        <source src={currentVideo.url} type="video/webm" />
                        <source src={currentVideo.url} type="video/ogg" />
                        <p className="text-white text-center p-4">
                          Your browser does not support the video tag. 
                          <br />
                          <a href={currentVideo.url} className="text-blue-400 underline" target="_blank" rel="noopener noreferrer">
                            Click here to download the video
                          </a>
                        </p>
                      </video>
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <div className="text-white text-center">
                          <div className="text-6xl mb-4">🎥</div>
                          <p className="text-lg">Video Player</p>
                          <p className="text-sm text-gray-400 mt-2">
                            {currentVideo?.title || 'No video available'}
                          </p>
                          {!currentVideo?.filePath && !currentVideo?.url && (
                            <p className="text-xs text-gray-500 mt-2">
                              Video not available
                            </p>
                          )}
                        </div>
                      </div>
                    )
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-white text-center">
                        <div className="text-6xl mb-4">🎥</div>
                        <p className="text-lg">No Video Selected</p>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Video Controls */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                  <div className="flex items-center justify-between text-white">
                    <div className="flex items-center space-x-4">
                      {course.videos.length > 1 && (
                        <>
                          <button
                            onClick={previousVideo}
                            disabled={currentVideoIndex === 0}
                            className="p-2 hover:bg-white/20 rounded disabled:opacity-50"
                          >
                            ⏮️ Previous
                          </button>
                          <button
                            onClick={nextVideo}
                            disabled={currentVideoIndex === course.videos.length - 1}
                            className="p-2 hover:bg-white/20 rounded disabled:opacity-50"
                          >
                            ⏭️ Next
                          </button>
                        </>
                      )}
                    </div>
                    <button
                      onClick={() => setIsVideoMinimized(!isVideoMinimized)}
                      className="p-2 hover:bg-white/20 rounded"
                    >
                      {isVideoMinimized ? "⛶" : "⛶"}
                    </button>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="mt-2">
                    <div className="w-full h-2 bg-white/30 rounded-full">
                      <div 
                        className="h-2 bg-blue-500 rounded-full transition-all duration-300"
                        style={{ width: `${videoProgress}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-sm mt-1">
                      <span>{Math.floor(videoProgress / 60)}:{(videoProgress % 60).toString().padStart(2, '0')}</span>
                      <span>{Math.floor((currentVideo?.duration || 0) / 60)}:{((currentVideo?.duration || 0) % 60).toString().padStart(2, '0')}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Video Description (Minimized) */}
              {isVideoMinimized && (
                <div className="p-4 border-t">
                  <h3 className="font-semibold text-gray-900 mb-2">{currentVideo?.title}</h3>
                  <p className="text-gray-600 text-sm line-clamp-2">
                    {currentVideo?.description}
                  </p>
                </div>
              )}
            </div>

            {/* Video Description (Full) */}
            {!isVideoMinimized && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Video Description</h2>
                <p className="text-gray-600 leading-relaxed">
                  {currentVideo?.description}
                </p>
                <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                  <span>Duration: {Math.floor((currentVideo?.duration || 0) / 60)}:{(currentVideo?.duration || 0) % 60}</span>
                  {course.videos.length > 1 && (
                    <span>Video {currentVideoIndex + 1} of {course.videos.length}</span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Playlist Section */}
          <div className={`${isVideoMinimized ? 'lg:col-span-2' : 'lg:col-span-1'}`}>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                {course.videos.length === 1 ? 'Video' : 'Course Playlist'}
              </h3>
              
              <div className="space-y-3">
                {course.videos.map((video, index) => (
                  <div
                    key={video.id}
                    onClick={() => selectVideo(index)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                      index === currentVideoIndex
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      {/* Thumbnail */}
                      <div className="w-16 h-12 bg-gray-200 rounded flex items-center justify-center text-xs font-mono">
                        {course.videos.length === 1 ? '🎥' : index + 1}
                      </div>
                      
                      {/* Video Info */}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-gray-900 truncate">
                          {video.title}
                        </h4>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-xs text-gray-500">
                            {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
                          </span>
                          {video.isWatched && (
                            <span className="text-xs text-green-600">✓ Watched</span>
                          )}
                        </div>
                      </div>
                      
                      {/* Progress Indicator */}
                      <div className="w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs">
                        {video.isWatched ? (
                          <span className="text-green-600">✓</span>
                        ) : video.progress > 0 ? (
                          <span className="text-blue-600">{Math.round(video.progress)}%</span>
                        ) : (
                          <span className="text-gray-400">○</span>
                        )}
                      </div>

                      {/* Delete lecture button when owned */}
                      {isTeacherOwner && (
                        <button
                          onClick={(e) => { e.stopPropagation(); deleteLecture(video.id); }}
                          disabled={deletingLectureId === video.id}
                          className="ml-2 px-2 py-1 text-xs rounded bg-red-100 text-red-700 hover:bg-red-200"
                          title="Delete lecture"
                        >
                          {deletingLectureId === video.id ? '...' : 'Delete'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {isTeacherOwner && (
                <div className="mt-6 pt-4 border-t">
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">Add Lecture</h4>
                  <div className="space-y-2">
                    <input
                      className="w-full border rounded px-3 py-2 text-sm"
                      placeholder="Lecture title"
                      value={newLecture.title}
                      onChange={(e) => setNewLecture({ ...newLecture, title: e.target.value })}
                    />
                    <textarea
                      className="w-full border rounded px-3 py-2 text-sm"
                      placeholder="Lecture description"
                      rows={3}
                      value={newLecture.description}
                      onChange={(e) => setNewLecture({ ...newLecture, description: e.target.value })}
                    />
                    <input
                      className="w-full border rounded px-3 py-2 text-sm"
                      placeholder="Video URL (optional)"
                      value={newLecture.videoUrl}
                      onChange={(e) => setNewLecture({ ...newLecture, videoUrl: e.target.value })}
                    />
                    <div className="flex justify-end">
                      <button
                        onClick={createLecture}
                        disabled={creatingLecture}
                        className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 text-sm"
                      >
                        {creatingLecture ? 'Creating...' : 'Add Lecture'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Progress Summary */}
              {course.videos.length > 1 && (
                <div className="mt-6 pt-4 border-t">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Progress</span>
                    <span className="font-medium">{course.completedVideos}/{course.totalVideos} videos</span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 rounded-full mt-2">
                    <div 
                      className="h-2 bg-green-500 rounded-full transition-all duration-300"
                      style={{ width: `${(course.completedVideos / course.totalVideos) * 100}%` }}
                    ></div>
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    {course.totalVideos - course.completedVideos} videos remaining
                  </div>
                </div>
              )}
              
              {/* Single Video Info */}
              {course.videos.length === 1 && (
                <div className="mt-6 pt-4 border-t">
                  <div className="text-center">
                    <div className="text-sm text-gray-600 mb-2">Video Duration</div>
                    <div className="text-lg font-semibold text-gray-900">
                      {Math.floor(course.videos[0].duration / 60)}:{(course.videos[0].duration % 60).toString().padStart(2, '0')}
                    </div>
                    {course.videos[0].isWatched && (
                      <div className="mt-2 text-xs text-green-600">✓ Completed</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
