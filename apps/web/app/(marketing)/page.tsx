import type { Metadata } from "next";
import { LandingPage } from "../../components/landing/landing-page";

export const metadata: Metadata = {
  title: "Turn vague ideas into prompts that work",
  description:
    "Describe what you want in plain language. Get a structured, copy-paste-ready prompt that outperforms what you'd write alone.",
};

export default function Home() {
  return <LandingPage />;
}