"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
// import { LectureCard } from "@/components/LectureCard";
import { CourseCard } from "@/components/CourseCard";
import { UnifiedLayout } from "@/components/UnifiedLayout";
import { useRouter } from "next/navigation";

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

export default function TeacherDashboard() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [courses, setCourses] = useState<Course[]>([]);
  // Standalone create course modal and upload video modal removed; use unified /create-course page
  // Lectures are managed within courses; remove separate lectures tab
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalLectures: 0,
    totalEnrollments: 0,
    totalComments: 0,
    totalReviews: 0,
    averageRating: 0
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch courses
      const coursesRes = await fetch(`/api/courses?teacherId=${session?.user?.id}`);
      const coursesData = await coursesRes.json();
      const myCourses = Array.isArray(coursesData) ? coursesData : [];
      setCourses(myCourses);

      // Fetch lectures and calculate stats
      const lecturesRes = await fetch("/api/lectures");
      const lecturesData = await lecturesRes.json();
      const allLectures = Array.isArray(lecturesData) ? lecturesData : [];
      const myLectures = allLectures.filter((l: Lecture) => l.teacher?.id === session?.user?.id);
      const totalComments = myLectures.reduce((sum, l) => sum + l._count.comments, 0);
      const totalReviews = myLectures.reduce((sum, l) => sum + l._count.reviews, 0);
      const totalEnrollments = myCourses.reduce((sum, c) => sum + c._count.enrollments, 0);
      
      setStats({
        totalCourses: myCourses.length,
        totalLectures: myLectures.length,
        totalEnrollments,
        totalComments,
        totalReviews,
        averageRating: myLectures.length > 0 ? Number((totalReviews / myLectures.length).toFixed(1)) : 0
      });
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }, [session?.user?.id]);

  useEffect(() => {
    if (status === "authenticated") fetchData();
  }, [status, fetchData]);

  // Filter of own lectures is computed inline where needed

  if (status === "loading") {
    return (
      <UnifiedLayout>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </UnifiedLayout>
    );
  }

  return (
    <UnifiedLayout showHero heroTitle="Teacher Dashboard" heroSubtitle="Manage your courses, lectures and track student engagement">
      <div className="py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Teacher Dashboard</h1>
            <p className="text-gray-600">Manage your courses, lectures and track student engagement</p>
          </div>
          <div className="flex gap-3 mt-4 md:mt-0">
            <button
              onClick={() => router.push("/create-course")}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105 shadow-lg"
            >
              🎓 Create Course
            </button>
            {/* Manage Videos option removed */}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <span className="text-2xl">🎓</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Courses</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalCourses}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <span className="text-2xl">📚</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Lectures</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalLectures}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <span className="text-2xl">👥</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Enrollments</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalEnrollments}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-3 bg-indigo-100 rounded-lg">
                <span className="text-2xl">💬</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Comments</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalComments}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <span className="text-2xl">⭐</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Reviews</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalReviews}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-3 bg-orange-100 rounded-lg">
                <span className="text-2xl">📊</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg. Engagement</p>
                <p className="text-2xl font-bold text-gray-900">{stats.averageRating}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6">
            <div className="flex-1 py-2 px-4 rounded-md font-medium bg-white text-blue-600 shadow-sm">
              🎓 Courses ({courses.length})
            </div>
          </div>

          {/* Courses */}
          <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Your Courses</h2>
                <div className="text-sm text-gray-500">
                  {courses.length} course{courses.length !== 1 ? 's' : ''}
                </div>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="bg-gray-50 rounded-lg p-4 animate-pulse">
                      <div className="h-48 bg-gray-200 rounded mb-4"></div>
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : courses.length === 0 ? (
                <div className="text-center py-16">
                  <div className="text-gray-400 text-8xl mb-6">🎓</div>
                  <h3 className="text-2xl font-medium text-gray-900 mb-4">
                    No courses yet
                  </h3>
                  <p className="text-gray-600 mb-6 max-w-md mx-auto">
                    Create your first course to start building a comprehensive learning experience!
                  </p>
                  <button
                    onClick={() => router.push("/create-course")}
                    className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-all transform hover:scale-105"
                  >
                    🎓 Create First Course
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {courses.map((course) => (
                    <CourseCard key={course.id} course={course} onUpdate={fetchData} />
                  ))}
                </div>
              )}
          </div>

          {/* Separate lectures tab removed; manage lectures within courses */}
        </div>
      </div>

      {/* Course creation handled at /create-course */}

      {/* Standalone lecture creation removed; lectures are added via course creation flow */}

      {/* Video uploads are part of the unified create course flow */}

      {/* Manage Videos modal removed */}

      {/* Floating Create Buttons removed; use header buttons instead */}
    </UnifiedLayout>
  );
}


