"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export function Navigation() {
  const { data: session, status } = useSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-sm border-b border-gray-200">
      <div className="container mx-auto flex items-center justify-between whitespace-nowrap px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 text-gray-800">
            <svg className="h-8 w-8 text-[var(--primary-color)]" fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
              <path clipRule="evenodd" d="M24 4H6V17.3333V30.6667H24V44H42V30.6667V17.3333H24V4Z" fill="currentColor" fillRule="evenodd"></path>
            </svg>
            <h2 className="text-xl font-bold">InfoHub</h2>
          </Link>
          <div className="hidden md:flex items-center gap-6">
            <Link className="text-gray-600 hover:text-[var(--primary-color)] text-sm font-medium transition-colors" href="/">Home</Link>
            <Link className="text-gray-600 hover:text-[var(--primary-color)] text-sm font-medium transition-colors" href="/courses">Courses</Link>
            <Link className="text-gray-600 hover:text-[var(--primary-color)] text-sm font-medium transition-colors" href="/about">About</Link>
            <Link className="text-gray-600 hover:text-[var(--primary-color)] text-sm font-medium transition-colors" href="/contact">Contact</Link>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative hidden lg:block">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
              <svg className="text-gray-400" fill="currentColor" height="20px" viewBox="0 0 256 256" width="20px" xmlns="http://www.w3.org/2000/svg">
                <path d="M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z"></path>
              </svg>
            </span>
            <input className="form-input w-full rounded-md border-gray-300 bg-gray-100 pl-10 pr-4 text-sm text-gray-800 transition focus:border-[var(--primary-color)] focus:bg-white focus:ring-1 focus:ring-[var(--primary-color)]" placeholder="Search courses..." type="search"/>
          </div>

          <div className="hidden md:flex items-center gap-2">
            {status === "loading" ? (
              <div className="h-10 w-24 bg-gray-200 rounded" />
            ) : session?.user ? (
              <>
                <Link className="text-gray-600 hover:text-[var(--primary-color)] text-sm font-medium transition-colors" href="/profile">Profile</Link>
                <button onClick={() => signOut()} className="flex h-10 min-w-[84px] items-center justify-center rounded-md bg-gray-200 px-4 text-sm font-bold text-gray-700 transition-all hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-2">
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link className="flex h-10 min-w-[84px] items-center justify-center rounded-md bg-[var(--primary-color)] px-4 text-sm font-bold text-white transition-all hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] focus:ring-offset-2" href="/get-started">Get Started</Link>
                <Link className="flex h-10 min-w-[84px] items-center justify-center rounded-md bg-gray-200 px-4 text-sm font-bold text-gray-700 transition-all hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-2" href="/auth/signin">Log In</Link>
              </>
            )}
          </div>

          <button onClick={toggleMobileMenu} className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200" aria-label="Toggle menu">
            <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
            </svg>
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white/95 backdrop-blur-sm">
          <div className="container mx-auto px-4 py-4 flex flex-col gap-4">
            <Link className="text-gray-700 hover:text-[var(--primary-color)] font-medium" href="/">Home</Link>
            <Link className="text-gray-700 hover:text-[var(--primary-color)] font-medium" href="/courses">Courses</Link>
            <Link className="text-gray-700 hover:text-[var(--primary-color)] font-medium" href="/about">About</Link>
            <Link className="text-gray-700 hover:text-[var(--primary-color)] font-medium" href="/contact">Contact</Link>

            {session?.user ? (
              <div className="flex items-center justify-between pt-2">
                <Link className="text-gray-700 hover:text-[var(--primary-color)] font-medium" href="/profile">Profile</Link>
                <button onClick={() => signOut()} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300 text-sm">Sign Out</button>
              </div>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link className="flex-1 h-10 inline-flex items-center justify-center rounded-md bg-[var(--primary-color)] px-4 text-sm font-bold text-white hover:bg-opacity-90" href="/get-started">Get Started</Link>
                <Link className="flex-1 h-10 inline-flex items-center justify-center rounded-md bg-gray-200 px-4 text-sm font-bold text-gray-700 hover:bg-gray-300" href="/auth/signin">Log In</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
