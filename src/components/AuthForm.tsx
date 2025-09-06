"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";

interface AuthFormProps {
  onClose: () => void;
  onSuccess: () => void;
  initialMode?: "signin" | "signup";
  initialRole?: "STUDENT" | "TEACHER";
}

export function AuthForm({ onClose, onSuccess, initialMode = "signin", initialRole }: AuthFormProps) {
  const [isLogin, setIsLogin] = useState(initialMode === "signin");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: (initialRole || "STUDENT") as "STUDENT" | "TEACHER"
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [step, setStep] = useState<"choose" | "form">(initialRole ? "form" : "choose");
  const [selectedRole, setSelectedRole] = useState<"STUDENT" | "TEACHER" | null>(initialRole || null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      if (isLogin) {
        // Handle login
        const result = await signIn("credentials", {
          email: formData.email,
          password: formData.password,
          redirect: false,
        });

        if (result?.error) {
          setError(result.error);
        } else {
          setSuccess("Login successful! Redirecting...");
          setTimeout(() => {
            onSuccess();
          }, 1000);
        }
      } else {
        // Handle signup
        const response = await fetch("/api/auth/signup", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ ...formData, role: selectedRole ?? formData.role }),
        });

        if (response.ok) {
          setSuccess("Account created successfully! Logging you in...");
          
          // Auto-login after successful signup
          setTimeout(async () => {
            const result = await signIn("credentials", {
              email: formData.email,
              password: formData.password,
              redirect: false,
            });

            if (result?.error) {
              setError("Signup failed. Please try again.");
            } else {
              onSuccess();
            }
          }, 1500);
        } else {
          const data = await response.json();
          setError(data.error || "Signup failed. Please try again.");
        }
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      password: "",
      role: "STUDENT"
    });
    setError("");
    setSuccess("");
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    resetForm();
    setStep("choose");
    setSelectedRole(null);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200">
        {/* Header with Gradient Background */}
        <div className="bg-blue-600 rounded-t-3xl p-8 text-center text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
              <span className="text-3xl">
                {isLogin ? "🔐" : "✨"}
              </span>
            </div>
            <h2 className="text-3xl font-bold mb-2">
              {step === "choose"
                ? "How would you like to continue?"
                : isLogin
                  ? "Welcome Back!"
                  : "Join InfoHub"}
            </h2>
            <p className="text-blue-100">
              {step === "choose"
                ? "Select your role and what you want to do"
                : isLogin
                  ? "Sign in to continue learning"
                  : "Start your coding journey today"}
            </p>
          </div>
          
          {/* Floating Elements */}
          <div className="absolute top-4 left-4 w-3 h-3 bg-white/30 rounded-full animate-bounce"></div>
          <div className="absolute top-8 right-6 w-2 h-2 bg-white/40 rounded-full animate-pulse"></div>
          <div className="absolute bottom-6 left-8 w-4 h-4 bg-white/20 rounded-full animate-bounce" style={{animationDelay: '0.5s'}}></div>
        </div>

        <div className="p-8">
          {step === "choose" ? (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">I am a</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    className={`px-4 py-3 rounded-xl border-2 transition-all ${selectedRole === "STUDENT" ? "border-blue-600 bg-blue-50 text-blue-700" : "border-gray-200 hover:border-blue-300"}`}
                    onClick={() => setSelectedRole("STUDENT")}
                    type="button"
                  >
                    🎓 Student
                  </button>
                  <button
                    className={`px-4 py-3 rounded-xl border-2 transition-all ${selectedRole === "TEACHER" ? "border-purple-600 bg-purple-50 text-purple-700" : "border-gray-200 hover:border-purple-300"}`}
                    onClick={() => setSelectedRole("TEACHER")}
                    type="button"
                  >
                    👨‍🏫 Teacher
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">I want to</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    className={`px-4 py-3 rounded-xl border-2 transition-all ${isLogin ? "border-green-600 bg-green-50 text-green-700" : "border-gray-200 hover:border-green-300"}`}
                    onClick={() => setIsLogin(true)}
                    type="button"
                  >
                    🔐 Sign In
                  </button>
                  <button
                    className={`px-4 py-3 rounded-xl border-2 transition-all ${!isLogin ? "border-pink-600 bg-pink-50 text-pink-700" : "border-gray-200 hover:border-pink-300"}`}
                    onClick={() => setIsLogin(false)}
                    type="button"
                  >
                    ✨ Sign Up
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!selectedRole && !isLogin) {
                    setError("Please select Student or Teacher");
                    return;
                  }
                  setFormData((fd) => ({ ...fd, role: (selectedRole ?? fd.role) as "STUDENT" | "TEACHER" }));
                  setError("");
                  setStep("form");
                }}
                className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-all"
              >
                Continue
              </button>

              {selectedRole === "TEACHER" && (
                <div className="text-xs text-purple-700 bg-purple-50 border border-purple-200 rounded-lg p-3">
                  Teacher accounts can create and manage lectures.
                </div>
              )}
              {selectedRole === "STUDENT" && (
                <div className="text-xs text-blue-700 bg-blue-50 border border-blue-200 rounded-lg p-3">
                  Student accounts can watch, comment and review lectures.
                </div>
              )}
              {error && (
                <div className="bg-red-50 border-2 border-red-200 text-red-700 p-3 rounded-lg text-sm">{error}</div>
              )}
            </div>
          ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Full Name *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white"
                    placeholder="Enter your full name"
                  />
                  <span className="absolute right-3 top-3 text-gray-400">👤</span>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Email Address *
              </label>
              <div className="relative">
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white"
                  placeholder="Enter your email"
                />
                <span className="absolute right-3 top-3 text-gray-400">📧</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Password *
              </label>
              <div className="relative">
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white"
                  placeholder="Enter your password"
                />
                <span className="absolute right-3 top-3 text-gray-400">🔒</span>
              </div>
            </div>

            {!isLogin && (
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  I want to be a *
                </label>
                <div className="relative">
                  <select
                    name="role"
                    value={selectedRole ?? formData.role}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white appearance-none"
                  >
                    <option value="STUDENT">🎓 Student</option>
                    <option value="TEACHER">👨‍🏫 Teacher</option>
                  </select>
                  <span className="absolute right-3 top-3 text-gray-400">📚</span>
                </div>
              </div>
            )}

            {error && (
              <div className="bg-gradient-to-r from-red-50 to-pink-50 border-2 border-red-200 text-red-700 p-4 rounded-xl text-sm font-medium animate-in slide-in-from-top-2 duration-300">
                <div className="flex items-center gap-2">
                  <span className="text-lg">⚠️</span>
                  {error}
                </div>
              </div>
            )}

            {success && (
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 text-green-700 p-4 rounded-xl text-sm font-medium animate-in slide-in-from-top-2 duration-300">
                <div className="flex items-center gap-2">
                  <span className="text-lg">✅</span>
                  {success}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-4 px-6 rounded-xl text-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-3">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                  {isLogin ? "Signing In..." : "Creating Account..."}
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  {isLogin ? "🚀 Sign In" : "✨ Create Account"}
                </span>
              )}
            </button>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep("choose")}
                className="text-sm text-gray-600 hover:text-gray-800 hover:underline"
              >
                ← Change selection
              </button>
            </div>
          </form>
          )}

          <div className="mt-8 text-center">
            <button
              onClick={switchMode}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium hover:underline transition-colors duration-200"
            >
              {isLogin
                ? "Don't have an account? Sign up"
                : "Already have an account? Sign in"}
            </button>
          </div>

          {isLogin && (
            <div className="mt-6 p-4 bg-blue-50 rounded-2xl border border-blue-200">
              <p className="text-sm text-gray-700 text-center font-medium">
                <span className="block text-blue-600 mb-2">🎯 Quick Demo Access</span>
                <span className="block text-gray-600 mb-1">
                  <strong>Teacher:</strong> teacher@example.com / password123
                </span>
                <span className="block text-gray-600">
                  <strong>Student:</strong> student@example.com / password123
                </span>
              </p>
            </div>
          )}
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/80 hover:text-white text-2xl hover:bg-white/20 rounded-full p-2 transition-all duration-200"
        >
          ×
        </button>
      </div>
    </div>
  );
}
