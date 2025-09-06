"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { UnifiedLayout } from "@/components/UnifiedLayout";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { DeleteConfirmationDialog } from "@/components/DeleteConfirmationDialog";
import { safeApiCall } from "@/lib/api-utils";

interface Course {
  id: string;
  title: string;
  description: string;
  isPublished: boolean;
  createdAt: string;
  _count: {
    enrollments: number;
    lectures: number;
  };
}

interface Lecture {
  id: string;
  title: string;
  description: string;
  courseId: string;
  course: {
    id: string;
    title: string;
    description: string;
  };
  createdAt: string;
}

interface Enrollment {
  id: string;
  courseId: string;
  enrolledAt: string;
  isCompleted: boolean;
  progressPercent: number;
  course: {
    title: string;
    description: string;
    teacher: {
      id: string;
      name: string;
      email: string;
    };
  };
}

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"overview" | "courses" | "enrollments" | "settings">("overview");
  const [courses, setCourses] = useState<Course[]>([]);
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [coursesView, setCoursesView] = useState<"courses" | "lectures" | "videos">("courses");
  const [deleteDialog, setDeleteDialog] = useState<{
    isOpen: boolean;
    type: "course" | "lecture" | null;
    item: Course | Lecture | null;
    isLoading: boolean;
  }>({
    isOpen: false,
    type: null,
    item: null,
    isLoading: false
  });

  const fetchData = useCallback(async () => {
    try {
      if (session?.user?.role === "TEACHER") {
        console.log("Fetching data for teacher:", session.user.id);
        
        // Fetch teacher's courses and lectures
        try {
          const [coursesData, lecturesData] = await Promise.all([
            safeApiCall(`/api/courses?teacherId=${session.user.id}`),
            safeApiCall("/api/lectures"),
          ]);

          console.log("Courses data:", coursesData);
          console.log("Lectures data:", lecturesData);
          
          setCourses(coursesData);
          setLectures(lecturesData);
        } catch (error) {
          console.error("Failed to fetch courses or lectures:", error);
        }
      } else if (session?.user?.role === "STUDENT") {
        console.log("Fetching enrollments for student");
        
        // Fetch student's enrollments
        try {
          const enrollmentsData = await safeApiCall("/api/enrollments");
          console.log("Enrollments data:", enrollmentsData);
          setEnrollments(enrollmentsData);
        } catch (error) {
          console.error("Failed to fetch enrollments:", error);
        }
      }
    } catch (error) {
      console.error("Error fetching profile data:", error);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (status === "authenticated") {
      fetchData();
    } else if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, session, router, fetchData]);

  const isTeacher = session?.user?.role === "TEACHER";
  const isStudent = session?.user?.role === "STUDENT";
  const isAdmin = session?.user?.role === "ADMIN";

  const handleDeleteCourse = async (course: Course) => {
    setDeleteDialog({
      isOpen: true,
      type: "course",
      item: course,
      isLoading: false
    });
  };

  const handleDeleteLecture = async (lecture: Lecture) => {
    setDeleteDialog({
      isOpen: true,
      type: "lecture",
      item: lecture,
      isLoading: false
    });
  };

  const confirmDelete = async () => {
    if (!deleteDialog.item || !deleteDialog.type) return;

    setDeleteDialog(prev => ({ ...prev, isLoading: true }));

    try {
      const endpoint = deleteDialog.type === "course" 
        ? `/api/courses/${deleteDialog.item.id}/delete`
        : `/api/lectures/${deleteDialog.item.id}/delete`;

      await safeApiCall(endpoint, {
        method: "DELETE",
      });

      // Remove the item from the local state
      if (deleteDialog.type === "course" && deleteDialog.item) {
        setCourses(prev => prev.filter(c => c.id !== deleteDialog.item!.id));
      } else if (deleteDialog.type === "lecture" && deleteDialog.item) {
        setLectures(prev => prev.filter(l => l.id !== deleteDialog.item!.id));
      }
      
      // Close dialog
      setDeleteDialog({
        isOpen: false,
        type: null,
        item: null,
        isLoading: false
      });
    } catch (error) {
      console.error("Delete error:", error);
      alert(`Failed to delete: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setDeleteDialog(prev => ({ ...prev, isLoading: false }));
    }
  };

  const closeDeleteDialog = () => {
    setDeleteDialog({
      isOpen: false,
      type: null,
      item: null,
      isLoading: false
    });
  };

  if (status === "loading" || loading) {
    return (
      <UnifiedLayout>
        <LoadingSpinner size="lg" text="Loading profile..." />
      </UnifiedLayout>
    );
  }

  const tabs = [
    { id: "overview", label: "📊 Overview", icon: "📊" },
    ...(isTeacher ? [
      { id: "courses", label: "🎓 My Courses", icon: "🎓" },
    ] : []),
    ...(isStudent ? [
      { id: "enrollments", label: "📖 My Enrollments", icon: "📖" },
    ] : []),
    { id: "settings", label: "⚙️ Settings", icon: "⚙️" },
  ];

  return (
    <UnifiedLayout showHero heroTitle="My Profile" heroSubtitle={isTeacher ? "Manage your courses and content." : isStudent ? "Track your learning progress." : undefined}>
      <div className="py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">👤 My Profile</h1>
            <p className="text-gray-600">
              Welcome back, {session?.user?.name}! 
              {isTeacher && " Manage your courses and content."}
              {isStudent && " Track your learning progress."}
            </p>
          </div>
          <div className="flex gap-3 mt-4 md:mt-0">
            {isTeacher && (
              <>
                <button
                  onClick={() => router.push("/create-course")}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-green-700 hover:to-emerald-700 transition-all transform hover:scale-105 shadow-lg"
                >
                  ➕ Create Course
                </button>
                <button
                  onClick={() => router.push("/create-course")}
                  className="bg-gradient-to-r from-orange-600 to-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-orange-700 hover:to-red-700 transition-all transform hover:scale-105 shadow-lg"
                >
                  🎥 Upload Videos
                </button>
              </>
            )}
            {isAdmin && (
              <button
                onClick={() => router.push("/admin")}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all transform hover:scale-105 shadow-lg"
              >
                ⚙️ Admin Panel
              </button>
            )}
          </div>
        </div>

        {/* Profile Info Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8 p-6">
          <div className="flex items-center space-x-6">
            <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
              {session?.user?.name?.[0] || "U"}
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900">{session?.user?.name}</h2>
              <p className="text-gray-600">{session?.user?.email}</p>
              <div className="flex items-center space-x-4 mt-2">
                <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
                  isAdmin ? "bg-red-100 text-red-800" :
                  isTeacher ? "bg-blue-100 text-blue-800" :
                  "bg-green-100 text-green-800"
                }`}>
                  {isAdmin ? "👑 Admin" : isTeacher ? "👨‍🏫 Teacher" : "👨‍🎓 Student"}
                </span>
                <span className="text-sm text-gray-500">
                  Member since {new Date().toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as "overview" | "courses" | "enrollments" | "settings")}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {/* Overview Tab */}
            {activeTab === "overview" && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Profile Overview</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {(isTeacher || isAdmin) && (
                    <>
                      <div className="bg-blue-50 p-6 rounded-lg">
                        <h3 className="text-lg font-semibold text-blue-900">My Courses</h3>
                        <p className="text-3xl font-bold text-blue-600">{courses.length}</p>
                        <p className="text-sm text-blue-700 mt-2">Total courses created</p>
                      </div>
                      <div className="bg-green-50 p-6 rounded-lg">
                        <h3 className="text-lg font-semibold text-green-900">My Lectures</h3>
                        <p className="text-3xl font-bold text-green-600">{lectures.length}</p>
                        <p className="text-sm text-green-700 mt-2">Total lectures created</p>
                      </div>
                      <div className="bg-purple-50 p-6 rounded-lg">
                        <h3 className="text-lg font-semibold text-purple-900">Published Courses</h3>
                        <p className="text-3xl font-bold text-purple-600">
                          {courses.filter(c => c.isPublished).length}
                        </p>
                        <p className="text-sm text-purple-700 mt-2">Live courses</p>
                      </div>
                    </>
                  )}
                  {isStudent && (
                    <>
                      <div className="bg-blue-50 p-6 rounded-lg">
                        <h3 className="text-lg font-semibold text-blue-900">Enrolled Courses</h3>
                        <p className="text-3xl font-bold text-blue-600">{enrollments.length}</p>
                        <p className="text-sm text-blue-700 mt-2">Courses you're taking</p>
                      </div>
                      <div className="bg-green-50 p-6 rounded-lg">
                        <h3 className="text-lg font-semibold text-green-900">Completed Courses</h3>
                        <p className="text-3xl font-bold text-green-600">
                          {enrollments.filter(e => e.isCompleted).length}
                        </p>
                        <p className="text-sm text-green-700 mt-2">Courses finished</p>
                      </div>
                      <div className="bg-orange-50 p-6 rounded-lg">
                        <h3 className="text-lg font-semibold text-orange-900">In Progress</h3>
                        <p className="text-3xl font-bold text-orange-600">
                          {enrollments.filter(e => !e.isCompleted).length}
                        </p>
                        <p className="text-sm text-orange-700 mt-2">Currently learning</p>
                      </div>
                    </>
                  )}
                  {isAdmin && (
                    <>
                      <div className="bg-red-50 p-6 rounded-lg">
                        <h3 className="text-lg font-semibold text-red-900">Admin Access</h3>
                        <p className="text-3xl font-bold text-red-600">Full</p>
                        <p className="text-sm text-red-700 mt-2">Complete system control</p>
                      </div>
                      <div className="bg-indigo-50 p-6 rounded-lg">
                        <h3 className="text-lg font-semibold text-indigo-900">User Management</h3>
                        <p className="text-3xl font-bold text-indigo-600">✓</p>
                        <p className="text-sm text-indigo-700 mt-2">Manage all users</p>
                      </div>
                      <div className="bg-purple-50 p-6 rounded-lg">
                        <h3 className="text-lg font-semibold text-purple-900">Content Control</h3>
                        <p className="text-3xl font-bold text-purple-600">✓</p>
                        <p className="text-sm text-purple-700 mt-2">Manage all content</p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Unified Courses Tab (Teachers/Admins Only) */}
            {activeTab === "courses" && (isTeacher || isAdmin) && (
              <div>
                {/* Sub-navigation for courses */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex space-x-4">
                    <button
                      onClick={() => setCoursesView("courses")}
                      className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                        coursesView === "courses"
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      📚 Courses ({courses.length})
                    </button>
                    <button
                      onClick={() => setCoursesView("lectures")}
                      className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                        coursesView === "lectures"
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      🎥 Lectures ({lectures.length})
                    </button>
                    <button
                      onClick={() => setCoursesView("videos")}
                      className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                        coursesView === "videos"
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      📹 Videos
                    </button>
                  </div>
                  <button
                    onClick={() => router.push("/create-course")}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    ➕ Create New Course
                  </button>
                </div>

                {/* Courses View */}
                {coursesView === "courses" && (
                  <div>
                    {courses.length === 0 ? (
                      <div className="text-center py-16">
                        <div className="text-gray-400 text-8xl mb-6">🎓</div>
                        <h3 className="text-2xl font-medium text-gray-900 mb-4">
                          No courses yet
                        </h3>
                        <p className="text-gray-600 mb-6">
                          Start creating your first course to share your knowledge with students.
                        </p>
                        <button
                          onClick={() => router.push("/create-course")}
                          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-all transform hover:scale-105"
                        >
                          ➕ Create Your First Course
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {courses.map((course) => (
                          <div key={course.id} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between mb-4">
                              <h3 className="text-lg font-semibold text-gray-900">{course.title}</h3>
                              <span
                                className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                  course.isPublished
                                    ? "bg-green-100 text-green-800"
                                    : "bg-yellow-100 text-yellow-800"
                                }`}
                              >
                                {course.isPublished ? "Published" : "Draft"}
                              </span>
                            </div>
                            <p className="text-gray-600 mb-4 line-clamp-2">{course.description}</p>
                            <div className="flex items-center justify-between text-sm text-gray-500">
                              <span>{course._count.lectures} lectures</span>
                              <span>{course._count.enrollments} enrollments</span>
                            </div>
                            <div className="mt-4 flex gap-2">
                              <button
                                onClick={() => router.push(`/course/${course.id}`)}
                                className="flex-1 bg-green-100 text-green-700 px-3 py-2 rounded text-sm hover:bg-green-200 transition-colors"
                              >
                                View Course
                              </button>
                              <button
                                onClick={() => router.push("/create-course")}
                                className="flex-1 bg-blue-100 text-blue-700 px-3 py-2 rounded text-sm hover:bg-blue-200 transition-colors"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteCourse(course)}
                                className="bg-red-100 text-red-700 px-3 py-2 rounded text-sm hover:bg-red-200 transition-colors"
                                title="Delete course"
                              >
                                🗑️
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Lectures View */}
                {coursesView === "lectures" && (
                  <div>
                    {lectures.length === 0 ? (
                      <div className="text-center py-16">
                        <div className="text-gray-400 text-8xl mb-6">📚</div>
                        <h3 className="text-2xl font-medium text-gray-900 mb-4">
                          No lectures yet
                        </h3>
                        <p className="text-gray-600 mb-6">
                          Create lectures to add content to your courses.
                        </p>
                        <button
                          onClick={() => router.push("/create-course")}
                          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-all transform hover:scale-105"
                        >
                          ➕ Create Your First Lecture
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {lectures.map((lecture) => (
                          <div key={lecture.id} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">{lecture.title}</h3>
                            <p className="text-gray-600 mb-4 line-clamp-2">{lecture.description}</p>
                            <div className="text-sm text-gray-500 mb-4">
                              Course: {lecture.course?.title || "No course assigned"}
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => router.push(`/course/${lecture.courseId || lecture.course?.id}`)}
                                className="flex-1 bg-blue-100 text-blue-700 px-3 py-2 rounded text-sm hover:bg-blue-200 transition-colors"
                                disabled={!lecture.courseId && !lecture.course?.id}
                              >
                                View Course
                              </button>
                              <button
                                onClick={() => router.push("/create-course")}
                                className="flex-1 bg-green-100 text-green-700 px-3 py-2 rounded text-sm hover:bg-green-200 transition-colors"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteLecture(lecture)}
                                className="bg-red-100 text-red-700 px-3 py-2 rounded text-sm hover:bg-red-200 transition-colors"
                                title="Delete lecture"
                              >
                                🗑️
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Videos View */}
                {coursesView === "videos" && (
                  <div>
                    <div className="text-center py-16">
                      <div className="text-gray-400 text-8xl mb-6">📹</div>
                      <h3 className="text-2xl font-medium text-gray-900 mb-4">
                        Video Management
                      </h3>
                      <p className="text-gray-600 mb-6 max-w-md mx-auto">
                        Upload new videos or manage existing video assignments to courses.
                      </p>
                      <div className="flex gap-4 justify-center">
                        <button
                          onClick={() => router.push("/create-course")}
                          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-all transform hover:scale-105"
                        >
                          🎥 Upload Videos
                        </button>
                        <button
                          onClick={() => router.push("/create-course")}
                          className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-all transform hover:scale-105"
                        >
                          📹 Manage Videos
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Enrollments Tab (Students Only) */}
            {activeTab === "enrollments" && isStudent && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">My Enrollments</h2>
                
                {enrollments.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="text-gray-400 text-8xl mb-6">📖</div>
                    <h3 className="text-2xl font-medium text-gray-900 mb-4">
                      No enrollments yet
                    </h3>
                    <p className="text-gray-600 mb-6">
                      Browse courses and enroll to start learning.
                    </p>
                    <button
                      onClick={() => router.push("/courses")}
                      className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-all transform hover:scale-105"
                    >
                      🎓 Browse Courses
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {enrollments.map((enrollment) => (
                      <div key={enrollment.id} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-semibold text-gray-900">{enrollment.course.title}</h3>
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              enrollment.isCompleted
                                ? "bg-green-100 text-green-800"
                                : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {enrollment.isCompleted ? "Completed" : "In Progress"}
                          </span>
                        </div>
                        <p className="text-gray-600 mb-4 line-clamp-2">{enrollment.course.description}</p>
                        <div className="text-sm text-gray-500 mb-2">
                          Teacher: {enrollment.course.teacher?.name || "Unknown"}
                        </div>
                        {typeof enrollment.progressPercent === 'number' && (
                          <div className="mb-4">
                            <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                              <span>Progress</span>
                              <span>{enrollment.progressPercent}%</span>
                            </div>
                            <div className="w-full h-2 bg-gray-200 rounded-full">
                              <div
                                className="h-2 bg-blue-600 rounded-full transition-all"
                                style={{ width: `${enrollment.progressPercent}%` }}
                              ></div>
                            </div>
                          </div>
                        )}
                        <div className="text-sm text-gray-500 mb-4">
                          Enrolled: {new Date(enrollment.enrolledAt).toLocaleDateString()}
                        </div>
                        <button
                          onClick={() => router.push(`/course/${enrollment.courseId}`)}
                          className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          Continue Learning
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === "settings" && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Profile Settings</h2>
                <div className="max-w-2xl">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Name
                      </label>
                      <input
                        type="text"
                        value={session?.user?.name || ""}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        readOnly
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        value={session?.user?.email || ""}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        readOnly
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Role
                      </label>
                      <input
                        type="text"
                        value={isAdmin ? "Admin" : isTeacher ? "Teacher" : "Student"}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        readOnly
                      />
                    </div>
                    <div className="pt-4">
                      <button className="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 transition-colors">
                        Change Password
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        isOpen={deleteDialog.isOpen}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
        title={deleteDialog.type === "course" ? "Delete Course" : "Delete Lecture"}
        message={deleteDialog.type === "course" 
          ? "Are you sure you want to delete this course? This will also delete all associated lectures, videos, comments, reviews, and student enrollments."
          : "Are you sure you want to delete this lecture? This will also delete all associated videos, comments, and reviews."
        }
        itemName={deleteDialog.item?.title || ""}
        isLoading={deleteDialog.isLoading}
      />
    </UnifiedLayout>
  );
}
