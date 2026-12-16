"use server";

// Mock save with enough latency to show the "Saving…" state.
export async function saveAvailability() {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return { ok: true };
}
