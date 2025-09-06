"use client";

import { useState, useEffect } from "react";

export default function TestVideoPage() {
  const [videoFiles, setVideoFiles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVideoFiles();
  }, []);

  const fetchVideoFiles = async () => {
    try {
      const response = await fetch('/api/test-video');
      const data = await response.json();
      setVideoFiles(data.files || []);
    } catch (error) {
      console.error('Error fetching video files:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Video Test Page</h1>
      
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Available Video Files:</h2>
        {videoFiles.length === 0 ? (
          <p className="text-gray-600">No video files found</p>
        ) : (
          <div className="space-y-4">
            {videoFiles.map((file, index) => (
              <div key={index} className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">{file}</h3>
                <video
                  className="w-full max-w-md"
                  controls
                  preload="metadata"
                >
                  <source src={`/uploads/videos/${file}`} type="video/mp4" />
                  <source src={`/uploads/videos/${file}`} type="video/webm" />
                  <source src={`/uploads/videos/${file}`} type="video/ogg" />
                  Your browser does not support the video tag.
                </video>
                <p className="text-sm text-gray-600 mt-2">
                  URL: <code>/uploads/videos/{file}</code>
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Test Video Player:</h2>
        <div className="border rounded-lg p-4">
          <video
            className="w-full max-w-2xl"
            controls
            preload="metadata"
            onError={(e) => {
              const video = e.target as HTMLVideoElement;
              console.error('Video error:', video.error);
            }}
          >
            <source src="/uploads/videos/sample.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
      </div>
    </div>
  );
}
