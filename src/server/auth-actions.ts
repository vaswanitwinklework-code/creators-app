"use server";

// Mock backend: nothing is persisted. Replace with real auth calls later.
const DEMO_USER = { email: "aanya@example.com", password: "Creator@123" };
const DEMO_OTP = "482916";
const TAKEN_USERNAMES = ["maya", "kabir", "priya", "admin"];

export async function checkEmail(email: string) {
  return { exists: email.toLowerCase() === DEMO_USER.email };
}

export async function login(email: string, password: string) {
  return { ok: email.toLowerCase() === DEMO_USER.email && password === DEMO_USER.password };
}

export async function verifyOtp(code: string) {
  return { ok: code === DEMO_OTP };
}

export async function checkUsername(username: string, lastName: string) {
  if (!TAKEN_USERNAMES.includes(username)) return { available: true as const, suggestions: [] };
  const last = lastName.toLowerCase().replace(/[^a-z0-9]/g, "") || "official";
  return {
    available: false as const,
    suggestions: [`${username}.${last}`, `${username}_${last[0]}`, `its${username}`],
  };
}
