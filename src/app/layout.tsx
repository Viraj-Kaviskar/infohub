import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/components/SessionProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "InfoHub - Learn Coding from Expert Teachers",
  description: "Master programming with our interactive video lectures. Watch, learn, and interact with the community. Perfect for beginners and advanced developers alike.",
  keywords: ["coding", "programming", "learning", "video lectures", "education", "development"],
  authors: [{ name: "InfoHub Team" }],
  creator: "InfoHub",
  openGraph: {
    title: "InfoHub - Learn Coding from Expert Teachers",
    description: "Master programming with our interactive video lectures. Watch, learn, and interact with the community.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "InfoHub - Learn Coding from Expert Teachers",
    description: "Master programming with our interactive video lectures. Watch, learn, and interact with the community.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased min-h-screen`}>
        <SessionProvider>
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}
