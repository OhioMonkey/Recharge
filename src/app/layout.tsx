import type { Metadata } from "next";
import { Fraunces, Geist } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { focusRing } from "@/components/ui";
import { AccountProvider } from "@/lib/account";
import { SITE_URL } from "@/lib/site-url";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const DESCRIPTION =
  "Turn your school's dead tech into dollars, not landfill. Snap a device, see the pounds kept out of the waste stream, and request a buyer offer.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Recharge — school e-waste, turned into revenue",
    template: "%s · Recharge",
  },
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "Recharge",
    title: "Recharge: turn your school's old devices into money, not e-waste",
    description: DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Recharge: turn your school's old devices into money, not e-waste",
    description: DESCRIPTION,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="flex min-h-full min-w-0 flex-col bg-paper font-sans text-ink">
        <a
          href="#content"
          className={`absolute left-4 top-4 z-50 inline-flex min-h-11 -translate-y-24 items-center rounded-lg bg-lime px-4 text-sm font-semibold text-ink focus:translate-y-0 ${focusRing}`}
        >
          Skip to content
        </a>
        <AccountProvider>
          <SiteHeader />
          <main id="content" tabIndex={-1} className="min-w-0 flex-1 scroll-mt-24 outline-none">
            {children}
          </main>
          <SiteFooter />
        </AccountProvider>
      </body>
    </html>
  );
}
