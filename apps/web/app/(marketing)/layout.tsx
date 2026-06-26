import { Manrope, Young_Serif } from "next/font/google";

const display = Young_Serif({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: "400",
});

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-landing-sans",
  display: "swap",
});

export default function MarketingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      data-surface="landing"
      className={`${display.variable} ${sans.variable} min-h-dvh`}
    >
      {children}
    </div>
  );
}