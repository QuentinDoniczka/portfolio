import Link from "next/link";
import { DRAWER_LINK_CLASS } from "@/components/ui-classes";
import type { NavItem } from "@/lib/nav";

type DrawerPagesNavProps = {
  label: string;
  items: readonly NavItem[];
};

export function DrawerPagesNav({ label, items }: DrawerPagesNavProps) {
  return (
    <nav aria-label={label} className="mt-6">
      <ul className="flex flex-col gap-1">
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className={DRAWER_LINK_CLASS}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
