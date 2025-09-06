"use client";

import { useState, useRef, useEffect } from "react";

export default function VideoTestPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Use a more reliable video URL
  const videoUrls = [
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"
  ];
  
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const videoUrl = videoUrls[currentVideoIndex];

  const toggleFullscreen = () => {
    if (!videoRef.current) return;

    if (!isFullscreen) {
      if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen();
      } else if ((videoRef.current as unknown as { webkitRequestFullscreen?: () => void }).webkitRequestFullscreen) {
        const webkitMethod = (videoRef.current as unknown as { webkitRequestFullscreen?: () => void }).webkitRequestFullscreen;
        if (webkitMethod) webkitMethod();
      } else if ((videoRef.current as unknown as { msRequestFullscreen?: () => void }).msRequestFullscreen) {
        const msMethod = (videoRef.current as unknown as { msRequestFullscreen?: () => void }).msRequestFullscreen;
        if (msMethod) msMethod();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if ((document as unknown as { webkitExitFullscreen?: () => void }).webkitExitFullscreen) {
        const webkitExitMethod = (document as unknown as { webkitExitFullscreen?: () => void }).webkitExitFullscreen;
        if (webkitExitMethod) webkitExitMethod();
      } else if ((document as unknown as { msExitFullscreen?: () => void }).msExitFullscreen) {
        const msExitMethod = (document as unknown as { msExitFullscreen?: () => void }).msExitFullscreen;
        if (msExitMethod) msExitMethod();
      }
    }
  };

  const playVideo = () => {
    if (videoRef.current) {
      videoRef.current.play();
    }
  };

  const pauseVideo = () => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  const nextVideo = () => {
    setCurrentVideoIndex((prev) => (prev + 1) % videoUrls.length);
    setVideoError(null);
  };

  const prevVideo = () => {
    setCurrentVideoIndex((prev) => (prev - 1 + videoUrls.length) % videoUrls.length);
    setVideoError(null);
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('msfullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('msfullscreenchange', handleFullscreenChange);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Video Player Test</h1>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-black aspect-video relative">
            <video
              ref={videoRef}
              className="w-full h-full object-contain"
              controls
              autoPlay={false}
              preload="metadata"
              playsInline
              onLoadStart={() => {
                console.log('Video loading started:', videoUrl);
                setVideoError(null);
              }}
              onCanPlay={() => {
                console.log('Video can play:', videoUrl);
                setVideoError(null);
              }}
              onError={(e) => {
                const video = e.target as HTMLVideoElement;
                console.error('Video error:', video.error, 'URL:', videoUrl);
                setVideoError(`Failed to load video: ${video.error?.message || 'Unknown error'}`);
              }}
              onLoadedMetadata={(e) => {
                const video = e.target as HTMLVideoElement;
                console.log('Video metadata loaded:', video.duration, 'seconds');
              }}
              onPlay={() => {
                console.log('Video started playing:', videoUrl);
                setIsPlaying(true);
              }}
              onPause={() => {
                console.log('Video paused:', videoUrl);
                setIsPlaying(false);
              }}
            >
              <source src={videoUrl} type="video/mp4" />
              <source src={videoUrl} type="video/webm" />
              <source src={videoUrl} type="video/ogg" />
              <p className="text-white text-center p-4">
                Your browser does not support the video tag. 
                <br />
                <a href={videoUrl} className="text-blue-400 underline" target="_blank" rel="noopener noreferrer">
                  Click here to download the video
                </a>
              </p>
            </video>
            
            {/* Custom Controls Overlay */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
              <div className="flex items-center justify-between text-white">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={prevVideo}
                    className="p-2 hover:bg-white/20 rounded disabled:opacity-50"
                    disabled={videoUrls.length <= 1}
                  >
                    ⏮️ Previous
                  </button>
                  <button
                    onClick={isPlaying ? pauseVideo : playVideo}
                    className="p-2 hover:bg-white/20 rounded"
                  >
                    {isPlaying ? "⏸️" : "▶️"}
                  </button>
                  <button
                    onClick={nextVideo}
                    className="p-2 hover:bg-white/20 rounded disabled:opacity-50"
                    disabled={videoUrls.length <= 1}
                  >
                    ⏭️ Next
                  </button>
                </div>
                <button
                  onClick={toggleFullscreen}
                  className="p-2 hover:bg-white/20 rounded"
                >
                  {isFullscreen ? "⛶" : "⛶"}
                </button>
              </div>
            </div>
          </div>
          
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Test Video {currentVideoIndex + 1} of {videoUrls.length}
            </h2>
            <p className="text-gray-600">
              This is a test video to verify that the video player is working correctly.
              The video should load and play without any issues.
            </p>
            <div className="mt-4 text-sm text-gray-500">
              Video URL: {videoUrl}
            </div>
            {videoError && (
              <div className="mt-4 p-3 bg-red-100 border border-red-300 rounded text-red-700">
                <strong>Error:</strong> {videoError}
              </div>
            )}
          </div>
        </div>
        
        <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Test Instructions</h3>
          <ol className="list-decimal list-inside space-y-2 text-gray-600">
            <li>Click the play button (▶️) on the video player</li>
            <li>The video should start playing</li>
            <li>Use the Previous/Next buttons to switch between test videos</li>
            <li>Click the fullscreen button (⛶) to enter/exit fullscreen mode</li>
            <li>You should be able to pause, seek, and adjust volume using native controls</li>
            <li>Check the browser console for any error messages</li>
          </ol>
          
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded">
            <h4 className="font-semibold text-blue-900 mb-2">Troubleshooting:</h4>
            <ul className="text-blue-800 text-sm space-y-1">
              <li>• If video doesn't play, try switching to a different test video</li>
              <li>• Check browser console for detailed error messages</li>
              <li>• Ensure your browser supports HTML5 video</li>
              <li>• Try refreshing the page if issues persist</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
