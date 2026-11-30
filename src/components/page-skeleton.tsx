import { PageBody, PageHero } from "@/components/page-hero";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** Two card-shaped placeholders, for the body of a page whose hero is already drawn. */
export function CardsSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy aria-label="Loading">
      {[0, 1].map((key) => (
        <Card key={key}>
          <CardHeader>
            <Skeleton className="h-6 w-1/3 rounded-full" />
            <Skeleton className="h-4 w-2/3 rounded-full" />
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Skeleton className="h-11 w-full rounded-full" />
            <Skeleton className="h-11 w-1/2 rounded-full" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

/**
 * A whole page while it loads: the hero (with its title when it's already
 * known) and card placeholders, so nothing jumps when the content arrives.
 */
export function PageSkeleton({ title, size }: { title?: string; size?: "default" | "narrow" }) {
  return (
    <>
      <PageHero title={title} size={size} />
      <PageBody size={size}>
        <CardsSkeleton />
      </PageBody>
    </>
  );
}
