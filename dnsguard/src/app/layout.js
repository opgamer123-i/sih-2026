import { Inter } from "next/font/google";
import "./globals.css";
import Preloader from "@/components/Preloader";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata = {
  title: "DNSGuard — AI-Powered DNS Threat Intelligence & Filtering",
  description:
    "DNSGuard monitors DNS requests and blocks malicious or suspicious domains including phishing, malware, scams, and botnets using AI/ML-powered threat detection.",
  keywords: [
    "DNS security",
    "threat intelligence",
    "DNS filtering",
    "cybersecurity",
    "phishing protection",
    "malware detection",
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#070B14] text-[#F8FAFC]">
        <Preloader />
        {children}
      </body>
    </html>
  );
}
