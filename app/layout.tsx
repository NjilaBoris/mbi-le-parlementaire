import type { Metadata } from "next";
import { Poppins, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({subsets:['latin'],variable:'--font-sans'});

const geistSans = Poppins({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400",  "600", "700", "800", "900"]
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LE PARLEMENTAIRE ",
  description: "A Blog Page",
  

  generator: "Next.js",
  applicationName: "Le Parlementaire",
  referrer: "origin-when-cross-origin",

  keywords: [
    "Politics",
    "Election",
    "YouthSpotlight",
    "Parliament",
    "Economy and Society",
    "Articles",
    "Africa",
    "Local Governance",
    "data structures",
    "developer community",
  ],

  authors: [
    { name: "Boris" },
    { name: "Le Parlementaire",  },
  ],
  creator: "Boris",
  publisher: "Le Parlementaire",

  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },

  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  icons: {
    icon: "/leparle.svg", // regular favicon
    shortcut: "/leparle.svg", // browser address bar icon
    apple: "/leparle.svg", // Apple devices
    other: [
      {
        rel: "mask-icon",
        url: "/leparle.svg",
        color: "#5bbad5",
      },
    ],
  },

  themeColor: "#18181b",
 
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", geistSans.className, geistMono.variable, "font-sans", inter.variable)}
    >
      <body className="min-h-full flex flex-col">
        <Toaster/>
        {children}</body>
    </html>
  );
}
