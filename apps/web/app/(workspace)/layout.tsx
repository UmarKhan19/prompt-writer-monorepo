import { Manrope, Young_Serif } from "next/font/google";

const display = Young_Serif({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: "400",
});

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-workspace-sans",
  display: "swap",
});

export default function WorkspaceLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      data-surface="workspace"
      className={`${display.variable} ${sans.variable} h-dvh overflow-hidden`}
    >
      {children}
    </div>
  );
}