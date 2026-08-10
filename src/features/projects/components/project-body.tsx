import type { ProjectBody as ProjectBodyType } from "@/lib/taxonomy";

/** The only file allowed to know the runtime shape of ProjectBody — the V2/MDX swap point. */
export function ProjectBody({ body }: { body: ProjectBodyType }) {
  return (
    <div className="space-y-4 text-foreground">
      {body.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </div>
  );
}
