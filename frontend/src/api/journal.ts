// frontend/src/api/journal.ts
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

function authHeaders() {
  const token = localStorage.getItem("token");
  if (!token) {
    console.warn("⚠️ No token found in localStorage");
  }
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
}

export async function fetchJournals() {
  const res = await fetch(`${API_URL}/journals`, { headers: authHeaders() });
  if (!res.ok) throw new Error("Failed to fetch journals");
  return res.json();
}

export async function fetchJournalByDate(date: string) {
  const res = await fetch(`${API_URL}/journals/date/${date}`, {
    headers: authHeaders(),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to fetch journal");
  return res.json();
}

interface JournalEntry {
  title: string;
  content: string;
  date: string;
}

export async function createJournal(entry: JournalEntry) {
  const res = await fetch(`${API_URL}/journals`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(entry),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function updateJournal(id: number, entry: any) {
  const res = await fetch(`${API_URL}/journals/${id}`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(entry),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function deleteJournal(id: number) {
  const res = await fetch(`${API_URL}/journals/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return true;
}

export async function fetchStreak() {
  const res = await fetch(`${API_URL}/journals/streak`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Failed to fetch streak");
  return res.json();
}
