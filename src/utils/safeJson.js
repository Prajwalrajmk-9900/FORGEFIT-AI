/**
 * Safely parses a fetch Response as JSON, handling empty bodies or
 * non-JSON proxy errors (e.g., when backend port 4000 is offline).
 */
export async function parseJsonSafe(res) {
  const text = await res.text();
  if (!text) {
    return {};
  }
  try {
    return JSON.parse(text);
  } catch {
    return {
      error: res.ok
        ? 'Invalid JSON response from server.'
        : `Server error (${res.status}). Ensure backend is running on http://localhost:4000.`,
    };
  }
}
