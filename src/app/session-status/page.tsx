"use client";

import { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { Navigation } from '@/components/Navigation';

export default function SessionStatusPage() {
  const { data: session, status } = useSession();
  const [sessionInfo, setSessionInfo] = useState<{
    error?: string;
    message?: string;
    sessionUserId?: string;
    databaseUserId?: string;
    action?: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const checkSessionStatus = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/auth/refresh-session', {
        method: 'POST',
      });
      const data = await response.json();
      setSessionInfo(data);
    } catch (error) {
      console.error('Error checking session:', error);
      setSessionInfo({ error: 'Failed to check session status' });
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/auth/signin' });
  };

  useEffect(() => {
    if (session) {
      checkSessionStatus();
    }
  }, [session]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading...</div>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Session Status</h1>
              <p className="text-gray-600">No active session. Please sign in.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Session Status</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Current Session Info */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Current Session</h2>
              <div className="space-y-2">
                <p><strong>Name:</strong> {session.user?.name}</p>
                <p><strong>Email:</strong> {session.user?.email}</p>
                <p><strong>Role:</strong> {session.user?.role}</p>
                <p><strong>Session ID:</strong> {session.user?.id}</p>
                <p><strong>Expires:</strong> {session.expires}</p>
              </div>
            </div>

            {/* Database Session Info */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Database Status</h2>
              {loading ? (
                <p>Checking...</p>
              ) : sessionInfo ? (
                <div className="space-y-2">
                  {sessionInfo.error ? (
                    <div className="text-red-600">
                      <p><strong>Error:</strong> {sessionInfo.error}</p>
                    </div>
                  ) : sessionInfo.message === "Session user ID mismatch detected" ? (
                    <div className="text-yellow-600">
                      <p><strong>Status:</strong> Session Mismatch</p>
                      <p><strong>Session ID:</strong> {sessionInfo.sessionUserId}</p>
                      <p><strong>Database ID:</strong> {sessionInfo.databaseUserId}</p>
                      <p><strong>Action:</strong> {sessionInfo.action}</p>
                    </div>
                  ) : (
                    <div className="text-green-600">
                      <p><strong>Status:</strong> {sessionInfo.message}</p>
                      <p><strong>Database ID:</strong> {sessionInfo.databaseUserId}</p>
                      <p><strong>Name:</strong> {session?.user?.name}</p>
                      <p><strong>Role:</strong> {session?.user?.role}</p>
                    </div>
                  )}
                </div>
              ) : (
                <p>No data</p>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Actions</h2>
            <div className="flex space-x-4">
              <button
                onClick={checkSessionStatus}
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Checking...' : 'Refresh Status'}
              </button>
              <button
                onClick={handleSignOut}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Sign Out & Refresh Session
              </button>
            </div>
          </div>

          {/* Instructions */}
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">How to Fix Session Issues</h3>
            <ol className="text-blue-800 space-y-2">
              <li>1. Click "Sign Out & Refresh Session" above</li>
              <li>2. You'll be redirected to the sign-in page</li>
              <li>3. Sign in again with: <code className="bg-blue-100 px-1 rounded">mike.chen@learnhub.com</code> / <code className="bg-blue-100 px-1 rounded">password123</code></li>
              <li>4. Your session will be refreshed with the correct user ID</li>
              <li>5. File uploads will work properly</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
