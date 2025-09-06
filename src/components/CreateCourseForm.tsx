"use client";

import { useState } from "react";
import Image from "next/image";
import { VideoUpload } from "./VideoUpload";

interface CreateCourseFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

export function CreateCourseForm({ onClose, onSuccess }: CreateCourseFormProps) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    thumbnail: "",
    price: 0,
    isPublished: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [touched, setTouched] = useState<{ [K in keyof typeof formData]?: boolean }>({});
  const [showVideoUpload, setShowVideoUpload] = useState(false);
  const [createdCourseId, setCreatedCourseId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      setError("Please fill in all required fields");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/courses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const data = await response.json();
        setCreatedCourseId(data.id);
        setShowVideoUpload(true);
        // Don't close yet, show video upload
      } else {
        const data = await response.json();
        setError(data.error || "Failed to create course");
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === "number" ? parseFloat(value) || 0 : value,
    });
    setTouched(prev => ({ ...prev, [name]: true }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.checked,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200">
        {/* Header with Gradient Background */}
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-t-3xl p-8 text-center text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10">
            <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
              <span className="text-4xl">🎓</span>
            </div>
            <h2 className="text-4xl font-bold mb-3">Create New Course</h2>
            <p className="text-blue-100 text-lg">
              Build a comprehensive learning experience
            </p>
          </div>
          
          {/* Floating Elements */}
          <div className="absolute top-6 left-6 w-4 h-4 bg-white/30 rounded-full animate-bounce"></div>
          <div className="absolute top-12 right-8 w-3 h-3 bg-white/40 rounded-full animate-pulse"></div>
          <div className="absolute bottom-8 left-12 w-5 h-5 bg-white/20 rounded-full animate-bounce" style={{animationDelay: '0.5s'}}></div>
        </div>

        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-lg font-semibold text-gray-700 flex items-center gap-2">
                <span className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">📚</span>
                Course Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white text-lg"
                placeholder="Enter an engaging course title"
              />
              {touched.title && !formData.title && (
                <p className="text-sm text-red-600">Title is required</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-lg font-semibold text-gray-700 flex items-center gap-2">
                <span className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600">📖</span>
                Course Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                rows={4}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white text-lg resize-none"
                placeholder="Describe what students will learn in this course"
              />
              {touched.description && !formData.description && (
                <p className="text-sm text-red-600">Description is required</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-lg font-semibold text-gray-700 flex items-center gap-2">
                <span className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center text-yellow-600">🖼️</span>
                Course Thumbnail URL (Optional)
              </label>
              <input
                type="url"
                name="thumbnail"
                value={formData.thumbnail}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white text-lg"
                placeholder="https://example.com/course-image.jpg"
              />
              {formData.thumbnail && (
                <div className="mt-3">
                  <div className="text-sm text-gray-700 mb-2">Thumbnail Preview</div>
                  <div className="relative w-full h-48">
                    <Image
                      src={formData.thumbnail}
                      alt="Course thumbnail preview"
                      fill
                      className="object-cover rounded-lg border"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-lg font-semibold text-gray-700 flex items-center gap-2">
                  <span className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center text-green-600">💰</span>
                  Course Price
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    className="w-full pl-8 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white text-lg"
                    placeholder="0.00"
                  />
                </div>
                <p className="text-sm text-gray-600">Set to 0 for free courses</p>
              </div>

              <div className="space-y-2">
                <label className="block text-lg font-semibold text-gray-700 flex items-center gap-2">
                  <span className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center text-orange-600">🌐</span>
                  Publish Status
                </label>
                <div className="flex items-center space-x-3 pt-3">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      name="isPublished"
                      checked={formData.isPublished}
                      onChange={handleCheckboxChange}
                      className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-gray-700">Publish immediately</span>
                  </label>
                </div>
                <p className="text-sm text-gray-600">
                  {formData.isPublished 
                    ? "Course will be visible to students" 
                    : "Course will be saved as draft"
                  }
                </p>
              </div>
            </div>

            {error && (
              <div className="bg-gradient-to-r from-red-50 to-pink-50 border-2 border-red-200 text-red-700 p-4 rounded-xl text-sm font-medium animate-in slide-in-from-top-2 duration-300">
                <div className="flex items-center gap-2">
                  <span className="text-lg">⚠️</span>
                  {error}
                </div>
              </div>
            )}

            <div className="flex gap-4 pt-6">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-gradient-to-r from-gray-400 to-gray-500 text-white py-4 px-6 rounded-xl text-lg font-semibold hover:from-gray-500 hover:to-gray-600 transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                ❌ Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-6 rounded-xl text-lg font-semibold hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-3">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                    Creating Course...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    🎓 Create Course
                  </span>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Video Upload Section */}
        {showVideoUpload && createdCourseId && (
          <div className="border-t border-gray-200 p-8">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">🎥 Add Videos to Your Course</h3>
              <p className="text-gray-600">
                Upload videos from any folder on your computer to get started
              </p>
            </div>
            
            <VideoUpload 
              courseId={createdCourseId}
              onVideoUploaded={(video) => {
                console.log("Video uploaded:", video);
              }}
            />
            
            <div className="mt-6 text-center">
              <button
                onClick={() => {
                  setShowVideoUpload(false);
                  onSuccess();
                }}
                className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 transition-colors"
              >
                ✅ Finish & Close
              </button>
            </div>
          </div>
        )}

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-white/80 hover:text-white text-3xl hover:bg-white/20 rounded-full p-2 transition-all duration-200"
        >
          ×
        </button>
      </div>
    </div>
  );
}
