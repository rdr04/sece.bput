import type { ReactNode } from "react";
import { RootDocument } from "@/components/RootDocument";
import { FooterSection } from "@/features/website/sections/FooterSection";
import { WebsiteNavigation } from "@/features/website/sections/WebsiteNavigation";
import fonts from "@/features/website/fonts.json";

export const metadata = {
  title: "SECE — Make Your Degree Impossible to Ignore",
  description:
    "Society of Electronics & Communication Engineering · BPUT, Rourkela. UI design preview.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <RootDocument surface="website" fonts={fonts}>
      <WebsiteNavigation />
      <main id="website-main" className="website-curtain-main">
        {children}
      </main>
      <FooterSection />
    </RootDocument>
  );
}
