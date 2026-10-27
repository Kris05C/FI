import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { getSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "FI — Full-Stack Learning & AI Subscription Platform",
  description:
    "Production-focused technology courses and recurring AI-tool subscriptions founded by Krishna Sharma. Learn modern full-stack development, cloud architecture, and autonomous AI systems.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getSessionUser();

  return (
    <html lang="en" className="dark">
      <body className="bg-slate-950 text-slate-100 min-h-screen flex flex-col antialiased">
        <Navbar user={user} />
        <main className="flex-1 flex flex-col">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
