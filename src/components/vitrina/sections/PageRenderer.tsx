/**
 * Renderiza las secciones configuradas en `BusinessPage` en su orden y con su
 * variante. Los ids desconocidos se ignoran sin romper la página.
 */

import type { SectionConfig } from "@/lib/page-builder/types";
import type { PageRenderContext } from "../types";
import { ContactSection } from "./ContactSection";
import { HeroSection } from "./HeroSection";
import { HoursSection } from "./HoursSection";
import { ReviewsSection } from "./ReviewsSection";
import { ServicesSection } from "./ServicesSection";
import { SpaceSection } from "./SpaceSection";
import { TeamSection } from "./TeamSection";

export function PageRenderer({
  templateId,
  sections,
  context,
}: {
  templateId: string;
  sections: SectionConfig[];
  context: PageRenderContext;
}) {
  return (
    <div data-page-template={templateId}>
      {sections.map((section) => {
        switch (section.id) {
          case "hero":
            return (
              <HeroSection
                key={section.id}
                context={context}
                variant={section.variant}
              />
            );
          case "services":
            return (
              <ServicesSection
                key={section.id}
                context={context}
                variant={section.variant}
              />
            );
          case "team":
            return (
              <TeamSection
                key={section.id}
                context={context}
                variant={section.variant}
              />
            );
          case "reviews":
            return (
              <ReviewsSection
                key={section.id}
                context={context}
                variant={section.variant}
              />
            );
          case "space":
            return (
              <SpaceSection
                key={section.id}
                context={context}
                variant={section.variant}
              />
            );
          case "hours":
            return (
              <HoursSection
                key={section.id}
                context={context}
                variant={section.variant}
              />
            );
          case "contact":
            return (
              <ContactSection
                key={section.id}
                context={context}
                variant={section.variant}
              />
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
