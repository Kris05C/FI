import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { getSessionUser } from "@/lib/auth/session";
import { BRAND_CONFIG } from "@/config/brand";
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

const APP_URL = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#060913",
};

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "Fi – Full-Stack Learning & AI Subscription Platform",
    template: "%s | Fi",
  },
  description:
    "AI subscriptions and technology courses for learners adapting to a changing technology landscape.",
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
    BRAND_CONFIG.founderName,
  ],
  authors: [{ name: BRAND_CONFIG.founderName, url: `${APP_URL}/about` }],
  creator: BRAND_CONFIG.founderName,
  publisher: BRAND_CONFIG.name,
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
    title: "Fi – AI Learning & Technology Courses",
    description:
      "AI subscriptions and technology courses for learners adapting to a changing technology landscape.",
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
    title: "Fi – AI Learning & Technology Courses",
    description:
      "AI subscriptions and technology courses for learners adapting to a changing technology landscape.",
    images: [`${APP_URL}/og-image.png`],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/logo.png", type: "image/png" },
    ],
    apple: [{ url: "/logo.png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: BRAND_CONFIG.name,
  },
  formatDetection: {
    telephone: false,
    date: false,
    email: false,
    address: false,
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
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
              "@graph": [
                {
                  "@type": "Organization",
                  name: BRAND_CONFIG.name,
                  url: APP_URL,
                  logo: `${APP_URL}/logo.png`,
                  description:
                    "AI subscriptions and technology courses for learners adapting to a changing technology landscape.",
                  founder: {
                    "@type": "Person",
                    name: BRAND_CONFIG.founderName,
                    jobTitle: "CEO & Founder",
                    ...(BRAND_CONFIG.founderAvatarUrl
                      ? {
                          image: BRAND_CONFIG.founderAvatarUrl.startsWith("http")
                            ? BRAND_CONFIG.founderAvatarUrl
                            : `${APP_URL}${BRAND_CONFIG.founderAvatarUrl}`,
                        }
                      : {}),
                  },
                  ...(BRAND_CONFIG.supportEmail
                    ? {
                        contactPoint: {
                          "@type": "ContactPoint",
                          email: BRAND_CONFIG.supportEmail,
                          contactType: "customer support",
                        },
                      }
                    : {}),
                },
                {
                  "@type": "WebSite",
                  name: BRAND_CONFIG.name,
                  url: APP_URL,
                  potentialAction: {
                    "@type": "SearchAction",
                    target: `${APP_URL}/courses?q={search_term_string}`,
                    "query-input": "required name=search_term_string",
                  },
                },
              ],
            }),
          }}
        />
      </head>
      <body className="bg-[#060913] text-slate-100 min-h-dvh flex flex-col antialiased font-sans relative overflow-x-clip pb-[env(safe-area-inset-bottom)]">
        <ScrollProgressBar />
        <CinematicBackdrop />
        <Navbar user={user} />
        <main className="flex-1 flex flex-col relative z-10">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
