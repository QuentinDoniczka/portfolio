import Link from "next/link";
import { PageMain } from "@/components/page-main";
import { INLINE_LINK_CLASS } from "@/components/ui-classes";

export default function NotFound() {
  return (
    <PageMain className="items-start justify-center gap-4">
      <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">Page introuvable</h1>
      <p className="text-muted">La page demandée n&apos;existe pas ou a été déplacée.</p>
      <div className="flex gap-4">
        <Link href="/" className={INLINE_LINK_CLASS}>
          Retour à l&apos;accueil
        </Link>
        <Link href="/work" className={INLINE_LINK_CLASS}>
          Voir les réalisations
        </Link>
      </div>
    </PageMain>
  );
}
