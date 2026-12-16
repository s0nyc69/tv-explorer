"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

type NavLinkProps = {
  href: string;
  children: React.ReactNode;
};

export default function NavLink({ href, children }: NavLinkProps) {
  return (
    <Suspense fallback={<Link href={href}>{children}</Link>}>
      <ActiveNavLink href={href}>{children}</ActiveNavLink>
    </Suspense>
  );
}

function ActiveNavLink({ href, children }: NavLinkProps) {
  const pathname = usePathname();
  return <Link href={href} className={pathname.startsWith(href) ? "underline" : ""}>{children}</Link>;
}