import { Inter } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata = {
  title: "ClaimGuard AI — Autonomous Deduction Manager",
  description:
    "AI-powered deduction management platform. Automatically analyze retailer claims, cross-reference shipping records, and generate dispute letters.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} antialiased`}>
        <div className="flex h-screen overflow-hidden">
          <Sidebar />
          <main className="flex-1 overflow-y-auto">
            <div className="p-6 lg:p-8 max-w-[1440px] mx-auto">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
