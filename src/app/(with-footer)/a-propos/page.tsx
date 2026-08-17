import type { Metadata } from "next";
import { PageMain } from "@/components/page-main";
import { ABOUT_PARAGRAPHS, OPEN_GRAPH_BASE } from "@/content/site";

const DESCRIPTION =
  "Ombrustudio est un studio de développement indépendant basé à Strasbourg, présenté ici avec sa méthode de travail par itérations livrables et ses engagements de réversibilité et d'accessibilité.";

export const metadata: Metadata = {
  title: "À propos",
  description: DESCRIPTION,
  alternates: { canonical: "/a-propos" },
  openGraph: {
    ...OPEN_GRAPH_BASE,
    type: "website",
    title: "À propos",
    description: DESCRIPTION,
    url: "/a-propos",
  },
};

export default function AboutPage() {
  return (
    <PageMain>
      <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">À propos</h1>

      {ABOUT_PARAGRAPHS.map((paragraph) => (
        <p key={paragraph} className="max-w-2xl text-foreground">
          {paragraph}
        </p>
      ))}
    </PageMain>
  );
}
