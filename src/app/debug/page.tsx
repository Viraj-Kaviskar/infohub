"use client";

import { useState, useEffect } from "react";
// Removed unused import

export default function DebugPage() {
  const [courses, setCourses] = useState<Array<{ id: string; title: string; description: string; teacher?: { name: string } }>>([]);
  const [lectures, setLectures] = useState<Array<{ id: string; title: string; description: string; videoUrl?: string; course?: { title: string } }>>([]);
  const [videos, setVideos] = useState<Array<{ id: string; title: string; description: string; videoUrl: string; lecture?: { title: string } }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data
      const [coursesRes, lecturesRes, videosRes] = await Promise.all([
        fetch('/api/courses'),
        fetch('/api/lectures'),
        fetch('/api/videos')
      ]);

      const coursesData = await coursesRes.json();
      const lecturesData = await lecturesRes.json();
      const videosData = await videosRes.json();

      setCourses(coursesData);
      setLectures(lecturesData);
      setVideos(videosData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Debug Information</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Courses */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Courses ({courses.length})</h2>
          {courses.map((course) => (
            <div key={course.id} className="border-b py-2">
              <h3 className="font-medium">{course.title}</h3>
              <p className="text-sm text-gray-600">{course.description}</p>
              <p className="text-xs text-gray-500">ID: {course.id}</p>
              <p className="text-xs text-gray-500">Teacher: {course.teacher?.name}</p>
            </div>
          ))}
        </div>

        {/* Lectures */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Lectures ({lectures.length})</h2>
          {lectures.map((lecture) => (
            <div key={lecture.id} className="border-b py-2">
              <h3 className="font-medium">{lecture.title}</h3>
              <p className="text-sm text-gray-600">{lecture.description}</p>
              <p className="text-xs text-gray-500">ID: {lecture.id}</p>
              <p className="text-xs text-gray-500">Video URL: {lecture.videoUrl}</p>
              <p className="text-xs text-gray-500">Course: {lecture.course?.title}</p>
            </div>
          ))}
        </div>

        {/* Videos */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Videos ({videos.length})</h2>
          {videos.map((video) => (
            <div key={video.id} className="border-b py-2">
              <h3 className="font-medium">{video.title}</h3>
              <p className="text-sm text-gray-600">{video.description}</p>
              <p className="text-xs text-gray-500">ID: {video.id}</p>
              <p className="text-xs text-gray-500">Video URL: {video.videoUrl}</p>
              <p className="text-xs text-gray-500">Lecture: {video.lecture?.title}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Raw Data */}
      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-4">Raw Data</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div>
            <h3 className="font-semibold mb-2">Courses JSON</h3>
            <pre className="bg-gray-100 p-4 rounded text-xs overflow-auto max-h-96">
              {JSON.stringify(courses, null, 2)}
            </pre>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Lectures JSON</h3>
            <pre className="bg-gray-100 p-4 rounded text-xs overflow-auto max-h-96">
              {JSON.stringify(lectures, null, 2)}
            </pre>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Videos JSON</h3>
            <pre className="bg-gray-100 p-4 rounded text-xs overflow-auto max-h-96">
              {JSON.stringify(videos, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
