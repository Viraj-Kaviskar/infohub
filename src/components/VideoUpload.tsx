"use client";

import { useState } from "react";
import { FileUpload } from "./FileUpload";
import { LoadingSpinner } from "./LoadingSpinner";

interface VideoUploadProps {
  courseId?: string;
  lectureId?: string;
  onVideoUploaded?: (video: { id: string; title: string; filePath: string; description?: string }) => void;
  onClose?: () => void;
}

interface UploadedVideo {
  id: string;
  title: string;
  filePath: string;
  description: string;
  status: 'uploading' | 'success' | 'error';
  error?: string;
  thumbnail?: string;
  fileSize?: number;
  mimeType?: string;
}

export function VideoUpload({ courseId: _courseId, lectureId, onVideoUploaded, onClose }: VideoUploadProps) {
  const [uploadedVideos, setUploadedVideos] = useState<UploadedVideo[]>([]);

  const handleUploadSuccess = (video: {
    id: string;
    title: string;
    filePath: string;
    description?: string;
    thumbnail?: string;
    fileSize?: number;
    mimeType?: string;
  }) => {
    const newVideo: UploadedVideo = {
      id: video.id,
      title: video.title,
      filePath: video.filePath,
      description: video.description || '',
      status: 'success',
      thumbnail: video.thumbnail,
      fileSize: video.fileSize,
      mimeType: video.mimeType
    };

    setUploadedVideos(prev => [...prev, newVideo]);
    onVideoUploaded?.({
      id: video.id,
      title: video.title,
      filePath: video.filePath,
      description: video.description
    });
  };

  const handleUploadError = (error: string) => {
    const errorVideo: UploadedVideo = {
      id: Date.now().toString(),
      title: 'Upload Failed',
      filePath: '',
      description: '',
      status: 'error',
      error: error
    };

    setUploadedVideos(prev => [...prev, errorVideo]);
  };

  const removeVideo = (videoId: string) => {
    setUploadedVideos(prev => prev.filter(video => video.id !== videoId));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Upload Video Files</h2>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <div className="space-y-6">
        {/* File Upload Component */}
        <FileUpload
          lectureId={lectureId}
          onUploadSuccess={handleUploadSuccess}
          onUploadError={handleUploadError}
        />

        {/* Uploaded Videos List */}
        {uploadedVideos.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Uploaded Videos</h3>
            <div className="space-y-3">
              {uploadedVideos.map((video) => (
                <div
                  key={video.id}
                  className={`p-4 rounded-lg border ${
                    video.status === 'success'
                      ? 'border-green-200 bg-green-50'
                      : video.status === 'error'
                      ? 'border-red-200 bg-red-50'
                      : 'border-yellow-200 bg-yellow-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="flex-shrink-0">
                        {video.status === 'success' ? (
                          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                            <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M8 5v14l11-7z"/>
                            </svg>
                          </div>
                        ) : video.status === 'error' ? (
                          <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                            <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                            </svg>
                          </div>
                        ) : (
                          <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                            <LoadingSpinner size="sm" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {video.title}
                        </p>
                        {video.status === 'success' && video.fileSize && (
                          <p className="text-sm text-gray-500">
                            {formatFileSize(video.fileSize)} • {video.mimeType}
                          </p>
                        )}
                        {video.status === 'error' && (
                          <p className="text-sm text-red-600">
                            {video.error}
                          </p>
                        )}
                        {video.status === 'uploading' && (
                          <p className="text-sm text-yellow-600">
                            Uploading...
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => removeVideo(video.id)}
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-blue-900 mb-2">Upload Instructions</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Supported formats: MP4, WebM, AVI, MOV, WMV, FLV, MKV</li>
            <li>• Maximum file size: 100MB</li>
            <li>• Videos will be processed and optimized for streaming</li>
            <li>• Thumbnails will be automatically generated</li>
          </ul>
        </div>
      </div>
    </div>
  );
}