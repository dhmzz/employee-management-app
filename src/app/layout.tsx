import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ReduxProvider } from "@/lib/redux/provider";
import "@/lib/fontawesome";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";

const inter = Inter({ 
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Employee Management",
  description: "Employee Management System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ReduxProvider>{children}</ReduxProvider>
      </body>
    </html>
  );
}
