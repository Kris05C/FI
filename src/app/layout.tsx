import type { Metadata } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { getSessionUser } from "@/lib/auth/session";
import { CinematicBackdrop, ScrollProgressBar } from "@/components/ui/motion";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://fi.dev";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "Fi – Full-Stack Learning & AI Subscription Platform",
    template: "%s | Fi",
  },
  description:
    "Production-focused technology courses and recurring AI-tool subscriptions founded by Krishna Chaurasiya. Learn modern full-stack development, cloud architecture, and autonomous AI systems.",
  keywords: [
    "full-stack development",
    "AI subscription",
    "tech courses",
    "cloud architecture",
    "React Next.js",
    "autonomous AI",
    "online learning",
    "engineering courses",
    "Fi platform",
    "Krishna Chaurasiya",
  ],
  authors: [{ name: "Krishna Chaurasiya", url: `${APP_URL}/about` }],
  creator: "Krishna Chaurasiya",
  publisher: "Fi",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: APP_URL,
    siteName: "Fi",
    title: "Fi – Full-Stack Learning & AI Subscription Platform",
    description:
      "Production-grade technology courses and AI-powered subscriptions for developers, students, and engineering teams.",
    images: [
      {
        url: `${APP_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "Fi – Learn. Build. Scale.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Fi – Full-Stack Learning & AI Subscription Platform",
    description:
      "Production-grade technology courses and AI-powered subscriptions for developers, students, and engineering teams.",
    images: [`${APP_URL}/og-image.png`],
    creator: "@fi_platform",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/logo.png", type: "image/png" },
    ],
    apple: [{ url: "/logo.png" }],
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
  },
  alternates: {
    canonical: APP_URL,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getSessionUser();

  return (
    <html
      lang="en"
      className={`dark ${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        {/* JSON-LD Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Fi",
              url: APP_URL,
              logo: `${APP_URL}/logo.png`,
              description:
                "Production-grade technology courses and AI-powered subscriptions for developers, students, and engineering teams.",
              founder: {
                "@type": "Person",
                name: "Krishna Chaurasiya",
                email: "chaurasiyakrishn05@gmail.com",
                jobTitle: "CEO & Founder",
              },
              contactPoint: {
                "@type": "ContactPoint",
                email: "chaurasiyakrishn05@gmail.com",
                contactType: "customer support",
              },
            }),
          }}
        />
      </head>
      <body className="bg-[#060913] text-slate-100 min-h-screen flex flex-col antialiased font-sans relative">
        <ScrollProgressBar />
        <CinematicBackdrop />
        <Navbar user={user} />
        <main className="flex-1 flex flex-col relative z-10">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
