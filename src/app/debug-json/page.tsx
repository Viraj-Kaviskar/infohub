"use client";

import { useState } from "react";

export default function DebugJsonPage() {
  const [results, setResults] = useState<Array<{ name: string; status: number | string; success: boolean; data?: unknown; error?: string; text?: string }>>([]);
  const [loading, setLoading] = useState(false);

  const testApiCall = async (url: string, name: string) => {
    try {
      console.log(`Testing ${name}: ${url}`);
      const response = await fetch(url);
      console.log(`${name} response status:`, response.status);
      
      const contentType = response.headers.get("content-type");
      console.log(`${name} content-type:`, contentType);
      
      if (contentType?.includes("application/json")) {
        const data = await response.json();
        console.log(`${name} JSON data:`, data);
        return { name, status: response.status, success: true, data };
      } else {
        const text = await response.text();
        console.log(`${name} HTML/text response:`, text.substring(0, 200));
        return { name, status: response.status, success: false, error: "Not JSON", text: text.substring(0, 200) };
      }
    } catch (error) {
      console.error(`${name} error:`, error);
      return { name, status: "ERROR", success: false, error: error instanceof Error ? error.message : "Unknown error" };
    }
  };

  const runAllTests = async () => {
    setLoading(true);
    setResults([]);
    
    const tests = [
      { url: "/api/debug-json", name: "Debug JSON" },
      { url: "/api/test-endpoints", name: "Test Endpoints" },
      { url: "/api/courses", name: "Courses" },
      { url: "/api/lectures", name: "Lectures" },
      { url: "/api/videos", name: "Videos" },
      { url: "/api/enrollments", name: "Enrollments" },
      { url: "/api/test-video", name: "Test Video" },
      { url: "/api/nonexistent", name: "Non-existent API" },
    ];

    const testResults = [];
    for (const test of tests) {
      const result = await testApiCall(test.url, test.name);
      testResults.push(result);
      setResults([...testResults]);
    }
    
    setLoading(false);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">JSON Debug Test</h1>
      
      <button
        onClick={runAllTests}
        disabled={loading}
        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 mb-8"
      >
        {loading ? "Testing..." : "Run All API Tests"}
      </button>

      <div className="space-y-4">
        {results.map((result, index) => (
          <div key={index} className={`p-4 rounded-lg border ${
            result.success ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"
          }`}>
            <h3 className="font-semibold text-lg">
              {result.name} - Status: {result.status}
            </h3>
            {result.success ? (
              <div>
                <p className="text-green-700">✅ Success - JSON Response</p>
                <pre className="mt-2 text-sm bg-white p-2 rounded border overflow-auto">
                  {JSON.stringify(result.data, null, 2)}
                </pre>
              </div>
            ) : (
              <div>
                <p className="text-red-700">❌ Failed - {result.error}</p>
                {result.text && (
                  <div className="mt-2">
                    <p className="text-sm font-medium">Response preview:</p>
                    <pre className="text-sm bg-white p-2 rounded border overflow-auto">
                      {result.text}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
