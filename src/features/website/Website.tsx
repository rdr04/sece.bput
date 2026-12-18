import { HeroSection } from "./sections/HeroSection";
import { IntroductionSection } from "./sections/IntroductionSection";
import { MarqueeSection } from "./sections/MarqueeSection";
import { HODRevealSection } from "./sections/HODRevealSection";
import { FacultySection } from "./sections/FacultySection";
import { ResearchSection } from "./sections/ResearchSection";
import { ProjectsSection } from "./sections/ProjectsSection";
import { CommunitiesSection } from "./sections/CommunitiesSection";
import { EventsSection } from "./sections/EventsSection";
import { AchievementsSection } from "./sections/AchievementsSection";
import { ExecutiveCouncilSection } from "./sections/ExecutiveCouncilSection";
import { DigitalWorkspacesSection } from "./sections/DigitalWorkspacesSection";
import { WorkspaceHydrationGate } from "./sections/WorkspaceHydrationGate";
import ContentSection from "./sections/ContentSection";
import { DetailDialog } from "./sections/DetailDialog";
import { LandingReady } from "./sections/LandingReady";
export function Website() {
  return (
    <>
      <HeroSection />
      <IntroductionSection />
      <MarqueeSection />
      <HODRevealSection />
      <FacultySection />
      <ResearchSection />
      <ProjectsSection />
      <CommunitiesSection />
      <EventsSection />
      <AchievementsSection />
      <ExecutiveCouncilSection />
      <WorkspaceHydrationGate>
        <DigitalWorkspacesSection />
      </WorkspaceHydrationGate>
      <ContentSection />
      <DetailDialog />
      <LandingReady />
    </>
  );
}
