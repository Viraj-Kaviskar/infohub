"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CommentSection } from "./CommentSection";
import { ReviewSection } from "./ReviewSection";
import { DeleteConfirmationDialog } from "./DeleteConfirmationDialog";

interface Lecture {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnail?: string;
  createdAt?: string;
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

interface LectureCardProps {
  lecture: Lecture;
  onUpdate: () => void;
  showDelete?: boolean;
  onDelete?: (lectureId: string) => void;
}

export function LectureCard({ lecture, onUpdate, showDelete = false, onDelete }: LectureCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [showReviews, setShowReviews] = useState(false);

  const [isHovered, setIsHovered] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({
    isOpen: false,
    isLoading: false
  });

  // Removed unused getVideoId function


  const thumbnailUrl = lecture.thumbnail || "/placeholder-video.jpg";



  const isUploadedVideo = lecture.videoUrl && (lecture.videoUrl.startsWith('/uploads/') || lecture.videoUrl.startsWith('/api/videos/') || lecture.videoUrl.startsWith('/api/video-files/'));

  const handleDelete = () => {
    setDeleteDialog({ isOpen: true, isLoading: false });
  };

  const confirmDelete = async () => {
    setDeleteDialog(prev => ({ ...prev, isLoading: true }));

    try {
      const response = await fetch(`/api/lectures/${lecture.id}/delete`, {
        method: "DELETE",
      });

      if (response.ok) {
        if (onDelete) {
          onDelete(lecture.id);
        }
        setDeleteDialog({ isOpen: false, isLoading: false });
      } else {
        const error = await response.json();
        console.error("Delete failed:", error);
        alert("Failed to delete lecture. Please try again.");
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setDeleteDialog(prev => ({ ...prev, isLoading: false }));
    }
  };

  const closeDeleteDialog = () => {
    setDeleteDialog({ isOpen: false, isLoading: false });
  };

  return (
    <div 
      className="group bg-white rounded-2xl shadow-lg overflow-hidden transition-shadow duration-200 hover:shadow-xl border border-gray-100"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{ willChange: isHovered ? 'transform' : 'auto' }}
    >
      {/* Enhanced Thumbnail with Overlay */}
      <div className="relative h-52 bg-gray-100 overflow-hidden">
        <Link href={`/lectures/${lecture.id}`} className="absolute inset-0" aria-label={`Open ${lecture.title}`}></Link>
        {thumbnailUrl && (
          <Image
            src={thumbnailUrl}
            alt={lecture.title}
            fill
            className="object-cover"
            priority={false}
          />
        )}
        
        {/* Subtle Overlay (no blur) */}
        <div className="absolute inset-0 bg-black/10"></div>
        
        {/* Play Button - link to dedicated page */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <Link
            href={`/lectures/${lecture.id}`}
            className="pointer-events-auto bg-white/95 text-gray-900 px-6 py-3 rounded-full font-semibold hover:bg-white transition-transform duration-150 hover:scale-[1.03] shadow-md border border-white/30"
          >
            <span className="flex items-center gap-2">
              <span className="w-0 h-0 border-l-[8px] border-l-gray-900 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent ml-1"></span>
              Watch Now
            </span>
          </Link>
        </div>

        {/* Category Badge */}
        <div className="absolute top-4 left-4">
          <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-medium shadow-md">
            {lecture.title.toLowerCase().includes('react') ? 'React' : 
             lecture.title.toLowerCase().includes('javascript') ? 'JavaScript' : 
             lecture.title.toLowerCase().includes('node') ? 'Node.js' : 'Programming'}
          </span>
        </div>

        {/* Stats Badge + Teacher Actions */}
        <div className="absolute top-4 right-4 flex items-center gap-2">
          <div className="bg-white/90 px-3 py-1 rounded-full text-xs font-medium text-gray-700 shadow-lg">Live</div>
          {showDelete && (
            <button
              onClick={async (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!confirm('Delete this lecture? This cannot be undone.')) return;
                try {
                  const res = await fetch(`/api/lectures/${lecture.id}`, { method: 'DELETE' });
                  if (!res.ok) {
                    const err = await res.json().catch(() => ({}));
                    alert(err.error || 'Failed to delete lecture');
                    return;
                  }
                  onUpdate();
                } catch {
                  alert('Network error while deleting');
                }
              }}
              className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-full bg-red-600 text-white text-sm hover:bg-red-700 focus-ring"
              title="Delete lecture"
              aria-label="Delete lecture"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Enhanced Content */}
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 group-hover:text-blue-600 transition-colors duration-300">
          {lecture.title}
        </h3>
        <p className="text-gray-600 mb-4 line-clamp-3 leading-relaxed">
          {lecture.description}
        </p>
        
        {/* Teacher Info with Avatar */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
              {lecture.teacher.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-medium text-gray-900">{lecture.teacher.name}</p>
              <p className="text-sm text-gray-500">Instructor</p>
            </div>
          </div>
          
          {/* Stats */}
          <div className="flex gap-4 text-sm">
            <span className="flex items-center gap-1 text-blue-600 font-medium">
              <span className="text-lg">💬</span>
              {lecture._count.comments}
            </span>
            <span className="flex items-center gap-1 text-yellow-600 font-medium">
              <span className="text-lg">⭐</span>
              {lecture._count.reviews}
            </span>
          </div>
        </div>

        {/* Enhanced Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={() => setShowComments(!showComments)}
            className={`flex-1 px-4 py-3 rounded-xl font-medium transition-all duration-300 transform hover:scale-105 ${
              showComments 
                ? "bg-blue-600 text-white shadow-lg" 
                : "bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200"
            }`}
          >
            <span className="flex items-center justify-center gap-2">
              {showComments ? "💬 Hide Comments" : "💬 Comments"}
            </span>
          </button>
          <button
            onClick={() => setShowReviews(!showReviews)}
            className={`flex-1 px-4 py-3 rounded-xl font-medium transition-all duration-300 transform hover:scale-105 ${
              showReviews 
                ? "bg-gradient-to-r from-green-600 to-green-700 text-white shadow-lg" 
                : "bg-gradient-to-r from-green-50 to-green-100 text-green-700 hover:from-green-100 hover:to-green-200 border border-green-200"
            }`}
          >
            <span className="flex items-center justify-center gap-2">
              {showReviews ? "⭐ Hide Reviews" : "⭐ Reviews"}
            </span>
          </button>
        </div>
      </div>

      {/* Comments Section with Animation */}
      {showComments && (
        <div className="border-t border-gray-100 bg-blue-50">
          <CommentSection
            lectureId={lecture.id}
            onUpdate={onUpdate}
          />
        </div>
      )}

      {/* Reviews Section with Animation */}
      {showReviews && (
        <div className="border-t border-gray-100 bg-green-50">
          <ReviewSection
            lectureId={lecture.id}
            onUpdate={onUpdate}
          />
        </div>
      )}

      {/* Enhanced Lecture Details Modal */}
      {showDetails && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 shadow-lg">
            <div className="p-8">
              {/* Header with Close Button */}
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-3xl font-bold text-blue-600">
                  {lecture.title}
                </h2>
                <button
                  onClick={() => setShowDetails(false)}
                  className="text-gray-400 hover:text-gray-600 text-3xl hover:bg-gray-100 rounded-full p-2 transition-all duration-200"
                >
                  ×
                </button>
              </div>

              {/* Enhanced Video Player */}
              <div className="mb-8">
                {isUploadedVideo ? (
                  <div className="relative w-full" style={{ aspectRatio: '16 / 9' }}>
                    <video
                      className="w-full h-full object-contain bg-black rounded-2xl"
                      controls
                      autoPlay={false}
                      preload="metadata"
                      crossOrigin="anonymous"
                      playsInline
                      onError={(e) => {
                        const video = e.target as HTMLVideoElement;
                        console.error('Video error:', video.error, 'URL:', lecture.videoUrl);
                      }}
                      onLoadStart={() => console.log('Video loading started:', lecture.videoUrl)}
                      onCanPlay={() => console.log('Video can play:', lecture.videoUrl)}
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
                        <p className="text-xl text-gray-600 mb-2">Video not available</p>
                        <p className="text-gray-500">Please check the video URL</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Enhanced Description */}
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                  <span className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">📝</span>
                  Description
                </h3>
                <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                  <p className="text-gray-700 whitespace-pre-wrap leading-relaxed text-lg">
                    {lecture.description}
                  </p>
                </div>
              </div>

              {/* Enhanced Teacher Info */}
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                  <span className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600">👨‍🏫</span>
                  Instructor
                </h3>
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-2xl border border-purple-100">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                      {lecture.teacher.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-xl font-bold text-gray-900">{lecture.teacher.name}</p>
                      <p className="text-gray-600">{lecture.teacher.email}</p>
                      <p className="text-sm text-purple-600 font-medium">Expert Instructor</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Enhanced Quick Actions */}
              <div className="flex gap-4">
                <button
                  onClick={() => {
                    setShowDetails(false);
                    setShowComments(true);
                  }}
                  className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg"
                >
                  💬 View Comments
                </button>
                <button
                  onClick={() => {
                    setShowDetails(false);
                    setShowReviews(true);
                  }}
                  className="bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-3 rounded-xl font-semibold hover:from-green-700 hover:to-green-800 transition-all duration-300 transform hover:scale-105 shadow-lg"
                >
                  ⭐ View Reviews
                </button>
                {showDelete && (
                  <button
                    onClick={handleDelete}
                    className="bg-red-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-red-700 transition-all duration-300 transform hover:scale-105 shadow-lg"
                  >
                    🗑️ Delete Lecture
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        isOpen={deleteDialog.isOpen}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
        title="Delete Lecture"
        message="Are you sure you want to delete this lecture? This will also delete all associated videos, comments, and reviews."
        itemName={lecture.title}
        isLoading={deleteDialog.isLoading}
      />
    </div>
  );
}
