"use client";

import { ReactNode } from "react";
import { Navigation } from "@/components/Navigation";

type UnifiedLayoutProps = {
  children: ReactNode;
  showHero?: boolean;
  heroTitle?: string;
  heroSubtitle?: string;
};

export function UnifiedLayout({ children, showHero = false, heroTitle, heroSubtitle }: UnifiedLayoutProps) {
  return (
    <div className="relative flex size-full min-h-screen flex-col overflow-x-hidden bg-slate-50" style={{ fontFamily: 'Lexend, "Noto Sans", sans-serif' }}>
      <Navigation />

      {showHero && (
        <section className="relative section-curve-bottom curve-white">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-black/10" />
          <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center text-white">
            {heroTitle && (
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">{heroTitle}</h1>
            )}
            {heroSubtitle && (
              <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-200">{heroSubtitle}</p>
            )}
          </div>
        </section>
      )}

      <main className="flex-1">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">{children}</div>
      </main>

      <footer className="bg-white border-t border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-4">
            <a className="text-base text-gray-500 hover:text-[var(--primary-color)] transition-colors" href="#">About Us</a>
            <a className="text-base text-gray-500 hover:text-[var(--primary-color)] transition-colors" href="#">Contact</a>
            <a className="text-base text-gray-500 hover:text-[var(--primary-color)] transition-colors" href="#">Privacy Policy</a>
            <a className="text-base text-gray-500 hover:text-[var(--primary-color)] transition-colors" href="#">Terms of Service</a>
          </nav>
          <p className="mt-8 text-center text-base text-gray-400">© 2024 InfoHub. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}


