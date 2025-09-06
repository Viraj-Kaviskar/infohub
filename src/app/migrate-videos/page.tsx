"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Navigation } from "@/components/Navigation";

export default function MigrateVideosPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isMigrating, setIsMigrating] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (status === "loading") {
    return <div>Loading...</div>;
  }

  if (status === "unauthenticated") {
    router.push("/auth/signin");
    return null;
  }

  if (session?.user?.role !== "ADMIN") {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h1 className="text-2xl font-bold text-red-800 mb-4">Access Denied</h1>
            <p className="text-red-600">Only administrators can access this page.</p>
          </div>
        </div>
      </div>
    );
  }

  const handleMigration = async () => {
    setIsMigrating(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/migrate-video-urls", {
        method: "POST",
      });

      const data = await response.json();

      if (response.ok) {
        setResult(`Successfully migrated ${data.migrated} video URLs`);
      } else {
        setError(data.error || "Migration failed");
      }
    } catch {
      setError("Network error occurred");
    } finally {
      setIsMigrating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Video URL Migration</h1>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Migrate Video URLs</h2>
            
            <p className="text-gray-600 mb-6">
              This will update all existing video URLs from the old format (`/uploads/videos/`) 
              to the new API format (`/api/videos/`) for better video serving with proper headers.
            </p>

            <div className="space-y-4">
              <button
                onClick={handleMigration}
                disabled={isMigrating}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {isMigrating ? "Migrating..." : "Start Migration"}
              </button>

              {result && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-green-800">{result}</p>
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-800">{error}</p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-yellow-800 mb-2">What this migration does:</h3>
            <ul className="text-yellow-700 space-y-1">
              <li>• Updates video URLs in the database from `/uploads/videos/` to `/api/videos/`</li>
              <li>• Enables proper video serving with correct MIME types and headers</li>
              <li>• Improves video loading performance and compatibility</li>
              <li>• Maintains backward compatibility during transition</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
