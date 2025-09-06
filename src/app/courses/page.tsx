"use client";
import { useEffect, useState, useCallback } from "react";
// import Link from "next/link";
import { UnifiedLayout } from "@/components/UnifiedLayout";
import { CourseCard } from "@/components/CourseCard";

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

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/courses?published=true", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load courses");
      const data = await res.json();
      setCourses(Array.isArray(data) ? data : []);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Failed to load courses";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  return (
    <UnifiedLayout showHero heroTitle="Courses" heroSubtitle="Explore our expert-led catalog.">
        <div className="max-w-7xl mx-auto">
        <main className="flex-1">
          <div className="flex flex-col gap-8">
            <div className="flex-1">
              <div className="mb-6">
                <div className="mb-4">
                  <h1 className="text-3xl font-extrabold text-gray-900">Courses</h1>
                  <p className="text-gray-600 mt-1">Expand your horizons with our diverse range of courses.</p>
                </div>
                <label className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-gray-600">
                    <svg fill="currentColor" height="20px" viewBox="0 0 256 256" width="20px" xmlns="http://www.w3.org/2000/svg">
                      <path d="M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z"></path>
                    </svg>
                  </div>
                  <input className="form-input w-full rounded-lg border border-gray-200 bg-white py-3 pl-12 pr-4 text-gray-900 placeholder:text-gray-500 focus:border-[var(--primary-color)] focus:ring-[var(--primary-color)]" placeholder="Search for courses..." type="search"/>
                </label>
              </div>

              {error && (
                <div className="p-4 mb-4 border border-red-200 bg-red-50 text-red-700 rounded">{error}</div>
              )}

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {[1,2,3,4,5,6].map(i => (
                    <div key={i} className="group relative flex flex-col overflow-hidden rounded-lg bg-white shadow-sm border border-gray-200">
                      <div className="w-full aspect-video bg-gray-200 animate-pulse rounded-t-lg"></div>
                      <div className="p-4 flex flex-col flex-grow">
                        <div className="h-5 w-3/4 mb-2 bg-gray-200 rounded"></div>
                        <div className="h-4 w-1/2 mb-4 bg-gray-200 rounded"></div>
                        <div className="flex items-center gap-4 mt-auto">
                          <div className="h-3 w-1/4 bg-gray-200 rounded"></div>
                          <div className="h-3 w-1/4 bg-gray-200 rounded"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : courses.length === 0 ? (
                <div className="text-center py-16 text-gray-600">No courses available.</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {courses.map(course => (
                    <CourseCard key={course.id} course={course} showEnrollButton />
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
        </div>
    </UnifiedLayout>
  );
}
