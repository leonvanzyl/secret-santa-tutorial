import type { ReactNode } from "react";
import { PageBody, PageHero } from "@/components/page-hero";
import { Card, CardContent } from "@/components/ui/card";
import { legal } from "@/lib/legal";

/** A legal page: the title in the hero, the text on one long card. */
export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <PageHero title={title} description={`Last updated ${legal.lastUpdated}`} />
      <PageBody>
        <Card>
          <CardContent className="flex flex-col gap-4 text-base leading-relaxed [&_h2]:pt-4 [&_h2]:type-heading [&_li]:ml-5 [&_li]:list-disc [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2">
            {children}
          </CardContent>
        </Card>
      </PageBody>
    </>
  );
}
