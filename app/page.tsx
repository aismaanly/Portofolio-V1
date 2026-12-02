import HomePage from "./HomePage"
import fallbackData from "@/data.json"
import type { data } from "@/types/main"

async function getData(): Promise<data> {
  const baseUrl = process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL
  if (!baseUrl) {
    return fallbackData as data
  }

  try {
    const dbUrl = `${baseUrl.replace(/\/$/, '')}/.json`
    const res = await fetch(dbUrl, { next: { revalidate: 3600 } })
    if (!res.ok) {
      return fallbackData as data
    }
    const parsed = await res.json()
    if (parsed && typeof parsed === 'object' && 'main' in parsed && parsed.main) {
      return parsed as data
    }
  } catch {
    // Fall back to bundled local data when Firebase is unreachable
  }

  return fallbackData as data
}

export default async function page() {
  const portfolioData = await getData()

  return <HomePage data={portfolioData} />
}
