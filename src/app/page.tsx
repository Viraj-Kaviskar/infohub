"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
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
  teacher: { id: string; name: string; email: string };
  _count: { enrollments: number; lectures: number };
}

export default function HomePage() {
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
    <UnifiedLayout>
      <section className="relative section-curve-bottom curve-white">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-black/10" />
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-32 sm:py-40 lg:py-56 text-center text-white">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">Unlock Your Potential with Expert-Led Courses</h1>
          <p className="mt-6 max-w-2xl mx-auto text-lg text-gray-200">
            Explore a vast library of courses taught by industry leaders and academic experts. Learn at your own pace and achieve your goals.
          </p>
          <div className="mt-10">
            <a className="inline-flex items-center justify-center rounded-md border border-transparent bg-[var(--primary-color)] px-8 py-3 text-base font-medium text-white shadow-lg transition-transform duration-300 hover:scale-105 sm:text-lg" href="/courses">
              Browse Courses
            </a>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 section-curve-top curve-white section-curve-bottom curve-gray">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl text-center">Popular Courses</h2>
          <p className="mt-4 text-lg text-gray-600 text-center max-w-3xl mx-auto">
            Discover our most sought-after courses and start your learning journey today.
          </p>
          {error && (
            <div className="p-4 mt-8 border border-red-200 bg-red-50 text-red-700 rounded">{error}</div>
          )}

          {loading ? (
            <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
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
            <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {courses.map(course => (
                <CourseCard key={course.id} course={course} showEnrollButton />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="bg-gray-100 py-16 sm:py-20 section-curve-top curve-gray">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl text-center">Featured Instructors</h2>
          <p className="mt-4 text-lg text-gray-600 text-center max-w-3xl mx-auto">Learn from the best. Our instructors are industry experts and passionate educators.</p>
          <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            <div className="text-center">
              <div className="mx-auto h-32 w-32 relative">
                <Image alt="Dr. Alex Turner" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBKmbiq9gHcPHQR_tCd14OqZuCRjGM2lHuDin_51Ou5UISA9diw_WE8nSnTQBboma0u-OTgYpNsn4PBl1u424aDmvGZfTT_-l_ejvzNgOpvd2cMYo4_iYx5fefUxuEPmGaLDVrQr4IDiBJTCsIPSVm5i-hVwXlA3dAD_8cm9tY48xmQiCRemJCn1iBQLDY4sdG2_cnrGddXu3RkFrAjdaIvaNCYR3htsVUC8oN1iA7CeJDi0w_HjsIr2WwVA4shHGJ7Zn5bnMvkkKE" fill className="rounded-full object-cover shadow-lg" />
              </div>
              <h3 className="mt-6 text-xl font-semibold text-gray-900">Dr. Alex Turner</h3>
              <p className="text-[var(--primary-color)] font-medium">Data Science Expert</p>
            </div>
            <div className="text-center">
              <div className="mx-auto h-32 w-32 relative">
                <Image alt="Prof. Sarah Chen" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDBVRfIcKuAWqKEphCEzIJwEtVdYcY9N4-tPskzQhmYbIC2hmbD9DHqZAGfiKEVondvgMLvXWkLw9o2VmSH7RvA0w7CIxdDc3j6-w6jsGaZQva1ObAZlrgX4K2077TR4KMtTMjOY09u5fMH7eGw6xgGW3yHYP_s7ERNMlj1CR14ZMcvdmCC345q3y74qa6ksmBLXFci3ihetpQHd_fMnHSvVKKRx-g8ZXphPEbgHw8HsYE07EHWJPN15_i0t5MuzUANFlM8fy2ADZ8" fill className="rounded-full object-cover shadow-lg" />
              </div>
              <h3 className="mt-6 text-xl font-semibold text-gray-900">Prof. Sarah Chen</h3>
              <p className="text-[var(--primary-color)] font-medium">Marketing Strategist</p>
            </div>
            <div className="text-center">
              <div className="mx-auto h-32 w-32 relative">
                <Image alt="Mr. David Lee" src="https://lh3.googleusercontent.com/aida-public/AB6AXuA8M8hMq0jNc4The9-tj6Drxqk-A9aBq3iADH1Aw4biJ23vl-BgYxa76rsvt4jK37y58LWI-cCNFgjcNKeMIpW4ReePIeflg4cfyBAwB3Mg6evFFQ2-hLQLs5Ll0wfkhznsL4K9GKr9ga4wZYmOQndNT2kAXcrOaNtfMoFh4x__V7lxuKvec9d6n-1LqJjxVOUnoCY_bYNfiITPY2tleCCSJ2CMhEMGyzYVSXwn_ymGTr-Vha7ww2Tu6Syq6o4vS6MsZyXuji-xEwg" fill className="rounded-full object-cover shadow-lg" />
              </div>
              <h3 className="mt-6 text-xl font-semibold text-gray-900">Mr. David Lee</h3>
              <p className="text-[var(--primary-color)] font-medium">Software Engineer</p>
            </div>
          </div>
        </div>
      </section>
    </UnifiedLayout>
  );
}
