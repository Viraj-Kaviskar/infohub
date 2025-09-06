// Utility function for safe API calls that handle HTML responses
export async function safeApiCall(url: string, options: RequestInit = {}) {
  try {
    const response = await fetch(url, options);
    
    // Check if response is JSON
    const contentType = response.headers.get("content-type");
    const isJson = contentType?.includes("application/json");
    
    if (!response.ok) {
      if (isJson) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      } else {
        // If it's HTML (like a 404 page), throw a more descriptive error
        const text = await response.text();
        console.error(`Non-JSON response from ${url}:`, text.substring(0, 200));
        throw new Error(`HTTP ${response.status}: ${response.statusText} - Server returned HTML instead of JSON`);
      }
    }
    
    if (!isJson) {
      throw new Error(`Expected JSON response from ${url}, but got ${contentType}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error(`API call failed for ${url}:`, error);
    throw error;
  }
}

// Helper function to check if a response is JSON
export function isJsonResponse(response: Response): boolean {
  const contentType = response.headers.get("content-type");
  return contentType?.includes("application/json") ?? false;
}

// Helper function to safely parse JSON from response
export async function safeJsonParse(response: Response) {
  if (!isJsonResponse(response)) {
    const text = await response.text();
    throw new Error(`Expected JSON but got: ${text.substring(0, 100)}...`);
  }
  return await response.json();
}
