"use client";

export default function GetStartedPage() {
  const go = (path: string) => () => window.location.assign(path);

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto bg-white/80 backdrop-blur-sm border border-gray-200 rounded-2xl shadow-xl p-8">
          <h1 className="text-3xl font-bold text-center mb-2">Welcome to InfoHub</h1>
          <p className="text-center text-gray-600 mb-8">Choose how you want to continue</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button onClick={go("/auth/signin?role=STUDENT")} className="w-full px-6 py-5 rounded-xl border-2 border-blue-200 hover:border-blue-500 transition-all text-left">
              <div className="text-2xl mb-2">🎓</div>
              <div className="font-semibold">Sign in as Student</div>
              <div className="text-sm text-gray-600">Access all lectures, comment and review</div>
            </button>
            <button onClick={go("/auth/signin?role=TEACHER")} className="w-full px-6 py-5 rounded-xl border-2 border-purple-200 hover:border-purple-500 transition-all text-left">
              <div className="text-2xl mb-2">👨‍🏫</div>
              <div className="font-semibold">Sign in as Teacher</div>
              <div className="text-sm text-gray-600">Manage your content and engage students</div>
            </button>
            <button onClick={go("/auth/signup?role=STUDENT")} className="w-full px-6 py-5 rounded-xl border-2 border-green-200 hover:border-green-500 transition-all text-left">
              <div className="text-2xl mb-2">🆕</div>
              <div className="font-semibold">Sign up as Student</div>
              <div className="text-sm text-gray-600">Create a student account to start learning</div>
            </button>
            <button onClick={go("/auth/signup?role=TEACHER")} className="w-full px-6 py-5 rounded-xl border-2 border-amber-200 hover:border-amber-500 transition-all text-left">
              <div className="text-2xl mb-2">✨</div>
              <div className="font-semibold">Sign up as Teacher</div>
              <div className="text-sm text-gray-600">Create and share lectures with the community</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


