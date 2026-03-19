import type { Metadata } from "next";
import { Sarabun } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";
import { SessionProvider } from "@/components/session-provider";

const sarabun = Sarabun({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sarabun",
});

export const metadata: Metadata = {
  title: "CoP-PBL u-Learning Platform",
  description:
    "แพลตฟอร์มการเรียนรู้ออนไลน์สำหรับการพัฒนาความสามารถด้านการสร้างนวัตกรรมของนักศึกษาครู ด้วยชุมชนแห่งการปฏิบัติร่วมกับการเรียนรู้โดยใช้โครงงานเป็นฐานผ่านยูเลิร์นนิง",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" suppressHydrationWarning>
      <body className={`${sarabun.className} antialiased`}>
        <SessionProvider>
          <ThemeProvider>
            {children}
            <Toaster />
          </ThemeProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
