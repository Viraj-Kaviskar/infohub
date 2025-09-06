"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { LectureCard } from "@/components/LectureCard";
import { CourseCard } from "@/components/CourseCard";
import { UnifiedLayout } from "@/components/UnifiedLayout";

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

interface Enrollment {
  id: string;
  courseId: string;
  enrolledAt: string;
  isCompleted: boolean;
  course: {
    id: string;
    title: string;
    description: string;
    thumbnail?: string;
  };
}

export default function StudentDashboard() {
  const { data: session, status } = useSession();
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [filteredLectures, setFilteredLectures] = useState<Lecture[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [activeTab, setActiveTab] = useState<"courses" | "lectures" | "enrolled">("courses");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch published courses
      const coursesRes = await fetch("/api/courses?published=true");
      const coursesData = await coursesRes.json();
      const publishedCourses = Array.isArray(coursesData) ? coursesData : [];
      setCourses(publishedCourses);
      setFilteredCourses(publishedCourses);

      // Fetch lectures
      const lecturesRes = await fetch("/api/lectures");
      const lecturesData = await lecturesRes.json();
      const allLectures = Array.isArray(lecturesData) ? lecturesData : [];
      setLectures(allLectures);
      setFilteredLectures(allLectures);

      // Fetch enrollments
      const enrollmentsRes = await fetch(`/api/enrollments?userId=${session?.user?.id}`);
      const enrollmentsData = await enrollmentsRes.json();
      const userEnrollments = Array.isArray(enrollmentsData) ? enrollmentsData : [];
      setEnrollments(userEnrollments);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }, [session?.user?.id]);

  const filterAndSortLectures = useCallback(() => {
    let filtered = lectures;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(lecture =>
        lecture.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lecture.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lecture.teacher.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (selectedCategory !== "all") {
      filtered = filtered.filter(lecture => {
        const title = lecture.title.toLowerCase();
        if (selectedCategory === "react") return title.includes("react");
        if (selectedCategory === "javascript") return title.includes("javascript") || title.includes("js");
        if (selectedCategory === "nodejs") return title.includes("node") || title.includes("backend");
        if (selectedCategory === "python") return title.includes("python");
        if (selectedCategory === "web") return title.includes("web") || title.includes("html") || title.includes("css");
        return true;
      });
    }

    // Sort lectures
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        case "oldest":
          return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
        case "popular":
          return (b._count.comments + b._count.reviews) - (a._count.comments + a._count.reviews);
        case "title":
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    setFilteredLectures(filtered);
  }, [lectures, searchTerm, selectedCategory, sortBy]);

  const filterAndSortCourses = useCallback(() => {
    let filtered = courses;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(course =>
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.teacher.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (selectedCategory !== "all") {
      filtered = filtered.filter(course => {
        const title = course.title.toLowerCase();
        if (selectedCategory === "react") return title.includes("react");
        if (selectedCategory === "javascript") return title.includes("javascript") || title.includes("js");
        if (selectedCategory === "nodejs") return title.includes("node") || title.includes("backend");
        if (selectedCategory === "python") return title.includes("python");
        if (selectedCategory === "web") return title.includes("web") || title.includes("html") || title.includes("css");
        return true;
      });
    }

    // Sort courses
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case "oldest":
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case "popular":
          return b._count.enrollments - a._count.enrollments;
        case "title":
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    setFilteredCourses(filtered);
  }, [courses, searchTerm, selectedCategory, sortBy]);

  useEffect(() => {
    if (status === "authenticated") fetchData();
  }, [status, fetchData]);

  useEffect(() => {
    filterAndSortLectures();
  }, [filterAndSortLectures]);

  useEffect(() => {
    filterAndSortCourses();
  }, [filterAndSortCourses]);

  const isEnrolledInCourse = (courseId: string) => {
    return enrollments.some(enrollment => enrollment.courseId === courseId);
  };

  if (status === "loading") {
    return (
      <UnifiedLayout>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="h-12 bg-gray-200 rounded mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-gray-50 rounded-lg p-4">
                <div className="h-48 bg-gray-200 rounded mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </UnifiedLayout>
    );
  }

  return (
    <UnifiedLayout showHero heroTitle="Student Dashboard" heroSubtitle="Explore courses, enroll, and track your learning progress">
      <div className="py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Student Dashboard</h1>
          <p className="text-gray-600">Explore courses, enroll, and track your learning progress</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6">
            <button
              onClick={() => setActiveTab("courses")}
              className={`flex-1 py-2 px-4 rounded-md font-medium transition-all ${
                activeTab === "courses"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              🎓 Available Courses ({courses.length})
            </button>
            <button
              onClick={() => setActiveTab("enrolled")}
              className={`flex-1 py-2 px-4 rounded-md font-medium transition-all ${
                activeTab === "enrolled"
                  ? "bg-white text-green-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              ✅ Enrolled Courses ({enrollments.length})
            </button>
            <button
              onClick={() => setActiveTab("lectures")}
              className={`flex-1 py-2 px-4 rounded-md font-medium transition-all ${
                activeTab === "lectures"
                  ? "bg-white text-purple-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              📚 All Lectures ({lectures.length})
            </button>
          </div>

          {/* Search and Filter Section */}
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {activeTab === "courses" && "Discover Courses"}
              {activeTab === "enrolled" && "Your Learning Journey"}
              {activeTab === "lectures" && "Browse Lectures"}
            </h2>
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              <div className="relative">
                <input
                  type="text"
                  placeholder={`Search ${activeTab === "courses" ? "courses" : activeTab === "enrolled" ? "enrolled courses" : "lectures"}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-64"
                />
                <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
              </div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Categories</option>
                <option value="react">React</option>
                <option value="javascript">JavaScript</option>
                <option value="nodejs">Node.js</option>
                <option value="python">Python</option>
                <option value="web">Web Development</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="popular">Most Popular</option>
                <option value="title">Alphabetical</option>
              </select>
              <button
                onClick={fetchData}
                disabled={loading}
                className="bg-blue-100 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-200 transition-colors disabled:opacity-50"
              >
                {loading ? "🔄" : "🔄"} Refresh
              </button>
            </div>
          </div>

          {/* Results Summary */}
          {!loading && (
            <div className="mb-6">
              <p className="text-gray-600">
                {activeTab === "courses" && `Showing ${filteredCourses.length} of ${courses.length} courses`}
                {activeTab === "enrolled" && `Showing ${enrollments.length} enrolled courses`}
                {activeTab === "lectures" && `Showing ${filteredLectures.length} of ${lectures.length} lectures`}
                {searchTerm && ` for "${searchTerm}"`}
                {selectedCategory !== "all" && ` in ${selectedCategory}`}
              </p>
            </div>
          )}

          {/* Courses Tab */}
          {activeTab === "courses" && (
            <div>
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="bg-gray-50 rounded-lg p-4 animate-pulse">
                      <div className="h-48 bg-gray-200 rounded mb-4"></div>
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : filteredCourses.length === 0 ? (
                <div className="text-center py-16">
                  <div className="text-gray-400 text-8xl mb-6">🎓</div>
                  <h3 className="text-2xl font-medium text-gray-900 mb-4">
                    {searchTerm || selectedCategory !== "all" 
                      ? "No courses found" 
                      : "No courses available yet"
                    }
                  </h3>
                  <p className="text-gray-600 mb-6 max-w-md mx-auto">
                    {searchTerm || selectedCategory !== "all"
                      ? "Try adjusting your search or filter criteria."
                      : "Check back later for new courses."
                    }
                  </p>
                  {(searchTerm || selectedCategory !== "all") && (
                    <button
                      onClick={() => {
                        setSearchTerm("");
                        setSelectedCategory("all");
                      }}
                      className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredCourses.map((course) => (
                    <CourseCard
                      key={course.id}
                      course={course}
                      onUpdate={fetchData}
                      showEnrollButton={true}
                      isEnrolled={isEnrolledInCourse(course.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Enrolled Tab */}
          {activeTab === "enrolled" && (
            <div>
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="bg-gray-50 rounded-lg p-4 animate-pulse">
                      <div className="h-48 bg-gray-200 rounded mb-4"></div>
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : enrollments.length === 0 ? (
                <div className="text-center py-16">
                  <div className="text-gray-400 text-8xl mb-6">✅</div>
                  <h3 className="text-2xl font-medium text-gray-900 mb-4">
                    Not enrolled in any courses yet
                  </h3>
                  <p className="text-gray-600 mb-6 max-w-md mx-auto">
                    Browse available courses and enroll to start your learning journey!
                  </p>
                  <button
                    onClick={() => setActiveTab("courses")}
                    className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-all transform hover:scale-105"
                  >
                    🎓 Browse Courses
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {enrollments.map((enrollment) => {
                    const course = courses.find(c => c.id === enrollment.courseId);
                    if (!course) return null;
                    return (
                      <CourseCard
                        key={enrollment.id}
                        course={course}
                        onUpdate={fetchData}
                        showEnrollButton={false}
                        isEnrolled={true}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Lectures Tab */}
          {activeTab === "lectures" && (
            <div>
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
                      <div className="h-48 bg-gray-200"></div>
                      <div className="p-6 space-y-3">
                        <div className="h-6 bg-gray-200 rounded"></div>
                        <div className="h-4 bg-gray-200 rounded"></div>
                        <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                        <div className="h-8 bg-gray-200 rounded"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredLectures.length === 0 ? (
                <div className="text-center py-16">
                  <div className="text-gray-400 text-8xl mb-6">📚</div>
                  <h3 className="text-2xl font-medium text-gray-900 mb-4">
                    {searchTerm || selectedCategory !== "all" 
                      ? "No lectures found" 
                      : "No lectures available yet"
                    }
                  </h3>
                  <p className="text-gray-600 mb-6 max-w-md mx-auto">
                    {searchTerm || selectedCategory !== "all"
                      ? "Try adjusting your search or filter criteria."
                      : "Check back later for new content."
                    }
                  </p>
                  {(searchTerm || selectedCategory !== "all") && (
                    <button
                      onClick={() => {
                        setSearchTerm("");
                        setSelectedCategory("all");
                      }}
                      className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredLectures.map((lecture) => (
                    <LectureCard
                      key={lecture.id}
                      lecture={lecture}
                      onUpdate={fetchData}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </UnifiedLayout>
  );
}


