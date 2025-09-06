"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { DeleteConfirmationDialog } from "./DeleteConfirmationDialog";

interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail?: string;
  price: number;
  isPublished: boolean;
  createdAt: string;
  teacher: {
    id: string;
    name: string;
    email: string;
  };
  _count: {
    enrollments: number;
    lectures: number;
  };
}

interface CourseCardProps {
  course: Course;
  onUpdate?: () => void;
  showEnrollButton?: boolean;
  isEnrolled?: boolean;
  showDelete?: boolean;
  onDelete?: (courseId: string) => void;
}

export function CourseCard({ course, onUpdate, showEnrollButton = false, isEnrolled = false, showDelete = false, onDelete }: CourseCardProps) {
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState("");
  const [deleteDialog, setDeleteDialog] = useState({
    isOpen: false,
    isLoading: false
  });

  const handleEnroll = async () => {
    if (enrolling) return;
    
    setEnrolling(true);
    setError("");

    try {
      const response = await fetch("/api/enrollments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ courseId: course.id }),
      });

      if (response.ok) {
        if (onUpdate) onUpdate();
      } else {
        const data = await response.json();
        setError(data.error || "Failed to enroll");
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setEnrolling(false);
    }
  };

  const handleDelete = () => {
    setDeleteDialog({ isOpen: true, isLoading: false });
  };

  const confirmDelete = async () => {
    setDeleteDialog(prev => ({ ...prev, isLoading: true }));

    try {
      const response = await fetch(`/api/courses/${course.id}/delete`, {
        method: "DELETE",
      });

      if (response.ok) {
        if (onDelete) {
          onDelete(course.id);
        }
        setDeleteDialog({ isOpen: false, isLoading: false });
      } else {
        const error = await response.json();
        console.error("Delete failed:", error);
        alert("Failed to delete course. Please try again.");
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
      {/* Thumbnail */}
      <div className="relative h-48 bg-gradient-to-br from-blue-50 to-purple-50">
        {course.thumbnail ? (
          <Image
            src={course.thumbnail}
            alt={course.title}
            fill
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-6xl text-gray-300">🎓</span>
          </div>
        )}
        
        {/* Free Badge */}
        <div className="absolute top-3 right-3">
          <span className="px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-800">
            Free
          </span>
        </div>

        {/* Status Badge */}
        <div className="absolute top-3 left-3">
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
            course.isPublished 
              ? "bg-green-100 text-green-800" 
              : "bg-yellow-100 text-yellow-800"
          }`}>
            {course.isPublished ? "Published" : "Draft"}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Title and Teacher */}
        <div className="mb-4">
          <h3 className="text-xl font-bold text-gray-900 mb-2 truncate">
            {course.title}
          </h3>
          <p className="text-sm text-gray-600 flex items-center gap-2">
            <span className="w-4 h-4 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xs">👨‍🏫</span>
            {course.teacher.name}
          </p>
        </div>

        {/* Description */}
        <p className="text-gray-600 mb-4 overflow-hidden text-ellipsis display-webkit-box -webkit-line-clamp-3 -webkit-box-orient-vertical">
          {course.description}
        </p>

        {/* Stats */}
        <div className="flex items-center justify-between mb-4 text-sm text-gray-500">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <span>📚</span>
              {course._count.lectures} lectures
            </span>
            <span className="flex items-center gap-1">
              <span>👥</span>
              {course._count.enrollments} students
            </span>
          </div>
          <span className="text-xs">
            {formatDate(course.createdAt)}
          </span>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          {showEnrollButton ? (
            <button
              onClick={handleEnroll}
              disabled={enrolling || isEnrolled}
              className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all duration-200 ${
                isEnrolled
                  ? "bg-green-100 text-green-700 cursor-not-allowed"
                  : "bg-blue-600 text-white hover:bg-blue-700 transform hover:scale-105"
              }`}
            >
              {enrolling ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Enrolling...
                </span>
              ) : isEnrolled ? (
                "✅ Enrolled"
              ) : (
                "🎓 Enroll Now"
              )}
            </button>
          ) : (
            <Link
              href={`/course/${course.id}`}
              className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 px-4 rounded-lg font-semibold text-center hover:from-blue-700 hover:to-purple-700 transition-all duration-200 transform hover:scale-105"
            >
              View Course
            </Link>
          )}
          
          <Link
            href={`/course/${course.id}`}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Details
          </Link>
          
          {showDelete && (
            <button
              onClick={handleDelete}
              className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
              title="Delete course"
            >
              🗑️
            </button>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        isOpen={deleteDialog.isOpen}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
        title="Delete Course"
        message="Are you sure you want to delete this course? This will also delete all associated lectures, videos, comments, reviews, and student enrollments."
        itemName={course.title}
        isLoading={deleteDialog.isLoading}
      />
    </div>
  );
}
