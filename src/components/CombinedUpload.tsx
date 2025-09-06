"use client";

import { useState } from "react";
import { LoadingSpinner } from "./LoadingSpinner";

interface CombinedUploadProps {
  onSuccess?: (result: { 
    course: { id: string; title: string; description: string }; 
    videos: { id: string; title: string; filePath: string }[] 
  }) => void;
  onClose?: () => void;
}

interface VideoData {
  title: string;
  url: string;
  description: string;
}

export function CombinedUpload({ onSuccess, onClose }: CombinedUploadProps) {
  const [courseData, setCourseData] = useState({
    title: '',
    description: '',
    price: 0.0,
    isPublished: false
  });
  const [videos, setVideos] = useState<VideoData[]>([]);
  const [newVideo, setNewVideo] = useState({
    title: '',
    url: '',
    description: ''
  });
  const [uploading, setUploading] = useState(false);

  // YouTube URL validation
  function isValidYouTubeUrl(url: string): boolean {
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+/;
    return youtubeRegex.test(url);
  }

  const addVideo = () => {
    if (!newVideo.title.trim() || !newVideo.url.trim()) {
      return;
    }

    if (!isValidYouTubeUrl(newVideo.url.trim())) {
      alert("Please enter a valid YouTube URL (youtube.com or youtu.be)");
      return;
    }

    const video: VideoData = {
      title: newVideo.title.trim(),
      url: newVideo.url.trim(),
      description: newVideo.description.trim()
    };

    setVideos(prev => [...prev, video]);
    setNewVideo({ title: '', url: '', description: '' });
  };

  const removeVideo = (index: number) => {
    setVideos(prev => prev.filter((_, i) => i !== index));
  };

  const uploadCourseWithVideos = async () => {
    if (!courseData.title.trim() || videos.length === 0) {
      alert("Please provide a course title and at least one video");
      return;
    }

    setUploading(true);

    try {
      const response = await fetch('/api/courses/upload-with-videos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          courseTitle: courseData.title,
          courseDescription: courseData.description,
          coursePrice: courseData.price,
          isPublished: courseData.isPublished,
          videos: videos
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Upload failed: ${response.statusText}`);
      }

      const result = await response.json();
      console.log("Combined upload successful:", result);
      
      if (onSuccess) {
        onSuccess(result);
      }

      // Reset form
      setCourseData({ title: '', description: '', price: 0.0, isPublished: false });
      setVideos([]);
      
      alert(`Successfully created course "${result.course.title}" with ${result.totalVideos} videos!`);
      
    } catch (error) {
      console.error('Upload error:', error);
      alert(`Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Create Course with YouTube Videos</h2>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            ✕
          </button>
        )}
      </div>

      {/* Course Information */}
      <div className="bg-blue-50 rounded-lg p-4 mb-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">Course Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Course Title *
            </label>
            <input
              type="text"
              value={courseData.title}
              onChange={(e) => setCourseData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Enter course title"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Course Price
            </label>
            <input
              type="number"
              step="0.01"
              value={courseData.price}
              onChange={(e) => setCourseData(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
              placeholder="0.00"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Course Description
            </label>
            <textarea
              value={courseData.description}
              onChange={(e) => setCourseData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Enter course description"
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="md:col-span-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={courseData.isPublished}
                onChange={(e) => setCourseData(prev => ({ ...prev, isPublished: e.target.checked }))}
                className="mr-2"
              />
              <span className="text-sm font-medium text-gray-700">Publish course immediately</span>
            </label>
          </div>
        </div>
      </div>

      {/* Add Videos */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Add YouTube Videos</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Video Title *
            </label>
            <input
              type="text"
              value={newVideo.title}
              onChange={(e) => setNewVideo(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Enter video title"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              YouTube URL *
            </label>
            <input
              type="url"
              value={newVideo.url}
              onChange={(e) => setNewVideo(prev => ({ ...prev, url: e.target.value }))}
              placeholder="https://youtube.com/watch?v=... or https://youtu.be/..."
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                newVideo.url && !isValidYouTubeUrl(newVideo.url) ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {newVideo.url && !isValidYouTubeUrl(newVideo.url) && (
              <p className="text-red-500 text-xs mt-1">Please enter a valid YouTube URL</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <input
              type="text"
              value={newVideo.description}
              onChange={(e) => setNewVideo(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Optional description"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        <button
          onClick={addVideo}
          disabled={!newVideo.title.trim() || !newVideo.url.trim() || !isValidYouTubeUrl(newVideo.url)}
          className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          ➕ Add Video
        </button>
      </div>

      {/* Video List */}
      {videos.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Videos to Upload ({videos.length})</h3>
          <div className="space-y-3">
            {videos.map((video, index) => (
              <div key={index} className="border rounded-lg p-4 bg-white">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{video.title}</p>
                    <p className="text-sm text-gray-500 break-all">{video.url}</p>
                    {video.description && (
                      <p className="text-sm text-gray-600">{video.description}</p>
                    )}
                  </div>
                  <button
                    onClick={() => removeVideo(index)}
                    className="text-red-600 hover:text-red-800 text-sm ml-4"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upload Button */}
      {videos.length > 0 && !uploading && (
        <div className="text-center">
          <button
            onClick={uploadCourseWithVideos}
            disabled={!courseData.title.trim()}
            className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            🚀 Create Course with {videos.length} Videos
          </button>
        </div>
      )}

      {uploading && (
        <div className="mt-6 text-center">
          <LoadingSpinner size="lg" text="Creating course and uploading videos..." />
        </div>
      )}

      {/* Instructions */}
      <div className="mt-6 p-4 bg-green-50 rounded-lg">
        <h4 className="font-semibold text-green-900 mb-2">🎯 How it works:</h4>
        <ul className="text-sm text-green-800 space-y-1">
          <li>• <strong>Course Creation:</strong> Creates a new course with your details</li>
          <li>• <strong>Lecture Creation:</strong> Each video becomes a lecture in the course</li>
          <li>• <strong>Video Upload:</strong> Videos are linked to their respective lectures</li>
          <li>• <strong>Transaction Safety:</strong> All operations succeed or fail together</li>
          <li>• <strong>No Foreign Key Errors:</strong> All relationships are properly established</li>
          <li>• <strong>YouTube Integration:</strong> Automatic thumbnail generation</li>
        </ul>
      </div>
    </div>
  );
}
