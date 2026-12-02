import './globals.css'
import type { Metadata, Viewport } from 'next'
import { Poppins } from 'next/font/google'
import { ThemeProvider } from '@/components/ThemeProvider'
import { Analytics } from '@vercel/analytics/react'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-poppins'
})

const SITE_URL = 'https://www.aisma.my.id'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Aisma Nurlaili | AI Engineer & Data Analyst',
  description:
    'Aisma Nurlaili — Information Systems graduate & AI Engineer specializing in LLM applications, Retrieval-Augmented Generation (RAG), OCR pipelines, and data analytics.',
  keywords: [
    'aisma nurlaili',
    'portfolio',
    'ai engineer',
    'llm',
    'rag',
    'data analyst',
    'system analyst',
    'machine learning',
  ],
  authors: [{ name: 'Aisma Nurlaili', url: SITE_URL }],
  applicationName: 'Portfolio | Aisma Nurlaili',
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  openGraph: {
    siteName: "Aisma's Portfolio",
    title: 'Aisma Nurlaili | AI Engineer & Data Analyst',
    description:
      'Aisma Nurlaili — Information Systems graduate & AI Engineer specializing in LLM applications, Retrieval-Augmented Generation (RAG), OCR pipelines, and data analytics.',
    url: `${SITE_URL}/`,
    type: 'website',
    images: [
      {
        url: '/hero-about.jpg',
        width: 1137,
        height: 1301,
        alt: 'Aisma Nurlaili Portfolio',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Aisma Nurlaili | AI Engineer & Data Analyst',
    description:
      'Aisma Nurlaili — Information Systems graduate & AI Engineer specializing in LLM applications, Retrieval-Augmented Generation (RAG), OCR pipelines, and data analytics.',
    images: ['/hero-about.jpg'],
  },
  icons: {
    icon: '/favicon.ico',
  },
  appleWebApp: {
    title: 'Portfolio | Aisma Nurlaili',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Aisma Nurlaili',
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/hero-about.jpg`,
  jobTitle: 'AI Engineer & Data Analyst',
  email: 'mailto:aismanurlaili@gmail.com',
  alumniOf: {
    '@type': 'CollegeOrUniversity',
    name: 'UPN Veteran Jawa Timur',
  },
  sameAs: [
    'https://www.linkedin.com/in/aisma-nurlaili',
    'https://github.com/aismaanly',
  ],
  knowsAbout: [
    'Artificial Intelligence',
    'Large Language Models (LLMs)',
    'Retrieval-Augmented Generation (RAG)',
    'Python',
    'FastAPI',
    'Next.js',
    'Data Analytics',
    'Machine Learning',
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${poppins.className} font-poppins bg-[#f5f5f5] dark:bg-[#120f16] text-black dark:text-white overflow-x-hidden`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          {children}
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  )
}
