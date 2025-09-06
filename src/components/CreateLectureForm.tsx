"use client";

import { useState } from "react";
import Image from "next/image";

interface CreateLectureFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

export function CreateLectureForm({ onClose, onSuccess }: CreateLectureFormProps) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    thumbnail: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [touched, setTouched] = useState<{ [K in keyof typeof formData]?: boolean }>({});

  const suggestedThumbnail = "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      setError("Please fill in all required fields");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/lectures", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          thumbnail: formData.thumbnail || suggestedThumbnail || undefined,
        }),
      });

      if (response.ok) {
        onSuccess();
      } else {
        const data = await response.json();
        setError(data.error || "Failed to create lecture");
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setTouched(prev => ({ ...prev, [e.target.name]: true }));
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200">
        {/* Header with Gradient Background */}
        <div className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 rounded-t-3xl p-8 text-center text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10">
            <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
              <span className="text-4xl">✨</span>
            </div>
            <h2 className="text-4xl font-bold mb-3">Create New Lecture</h2>
            <p className="text-green-100 text-lg">
              Share your knowledge with the community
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
                <span className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">📝</span>
                Lecture Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white text-lg"
                placeholder="Enter an engaging lecture title"
              />
              {touched.title && !formData.title && (
                <p className="text-sm text-red-600">Title is required</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-lg font-semibold text-gray-700 flex items-center gap-2">
                <span className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600">📖</span>
                Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                rows={4}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white text-lg resize-none"
                placeholder="Describe what students will learn in this lecture"
              />
              {touched.description && !formData.description && (
                <p className="text-sm text-red-600">Description is required</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-lg font-semibold text-gray-700 flex items-center gap-2">
                <span className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center text-red-600">🎥</span>
                Video Upload
              </label>
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-xl border border-blue-200">
                <p className="text-sm text-blue-700 font-medium">
                  <span className="block mb-1">💡 Note:</span>
                  Videos must be uploaded through the course creation process. This form is for creating lecture content only.
                </p>
              </div>
              <div className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-100 text-gray-500 text-lg">
                Video will be uploaded during course creation
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-lg font-semibold text-gray-700 flex items-center gap-2">
                <span className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center text-yellow-600">🖼️</span>
                Custom Thumbnail URL (Optional)
              </label>
              <input
                type="url"
                name="thumbnail"
                value={formData.thumbnail}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white text-lg"
                placeholder="https://example.com/image.jpg"
              />
              {!formData.thumbnail && suggestedThumbnail && (
                <div className="mt-2 text-sm text-gray-600">
                  Suggested thumbnail will be used automatically.
                </div>
              )}
              {(formData.thumbnail || suggestedThumbnail) && (
                <div className="mt-3">
                  <div className="text-sm text-gray-700 mb-2">Thumbnail Preview</div>
                  <div className="relative w-full h-48">
                    <Image
                      src={formData.thumbnail || suggestedThumbnail}
                      alt="Thumbnail preview"
                      fill
                      className="object-cover rounded-lg border"
                    />
                  </div>
                </div>
              )}
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-4 rounded-xl border border-yellow-200">
                <p className="text-sm text-yellow-700 font-medium">
                  <span className="block mb-1">✨ Optional:</span>
                  If not provided, YouTube thumbnail will be used automatically. Use this for custom branding or better visual appeal.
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
                className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 px-6 rounded-xl text-lg font-semibold hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-3">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                    Creating Lecture...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    ✨ Create Lecture
                  </span>
                )}
              </button>
            </div>
          </form>
        </div>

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
