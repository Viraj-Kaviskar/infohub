"use client";

import { useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { Navigation } from '@/components/Navigation';

export default function TestUploadPage() {
  const [uploadedVideos, setUploadedVideos] = useState<{
    id: string;
    title: string;
    filePath: string;
    description?: string;
    fileSize?: number;
    mimeType?: string;
    originalFilename?: string;
  }[]>([]);

  const handleUploadSuccess = (video: {
    id: string;
    title: string;
    filePath: string;
    description?: string;
    fileSize?: number;
    mimeType?: string;
    originalFilename?: string;
  }) => {
    setUploadedVideos(prev => [...prev, video]);
    console.log('Video uploaded successfully:', video);
  };

  const handleUploadError = (error: string) => {
    console.error('Upload error:', error);
    alert(`Upload failed: ${error}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Test File Upload System</h1>
          
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">Upload Video File</h2>
            <FileUpload
              onUploadSuccess={handleUploadSuccess}
              onUploadError={handleUploadError}
            />
          </div>

          {uploadedVideos.length > 0 && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Uploaded Videos</h2>
              <div className="space-y-4">
                {uploadedVideos.map((video) => (
                  <div key={video.id} className="border border-gray-200 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900">{video.title}</h3>
                    <p className="text-sm text-gray-600">{video.description}</p>
                    <div className="mt-2 text-xs text-gray-500">
                      <p>File Path: {video.filePath}</p>
                      <p>File Size: {video.fileSize ? `${(video.fileSize / 1024 / 1024).toFixed(2)} MB` : 'Unknown'}</p>
                      <p>MIME Type: {video.mimeType}</p>
                      <p>Original Filename: {video.originalFilename}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-8">
            <h3 className="font-medium text-blue-900 mb-2">System Status</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>✅ Database schema updated for file uploads</li>
              <li>✅ File upload API created</li>
              <li>✅ Video streaming API implemented</li>
              <li>✅ Custom video player component created</li>
              <li>✅ YouTube functionality removed</li>
              <li>✅ File upload component ready</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
