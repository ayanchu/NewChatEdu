"use client";

import Link from "next/link";
import HamburgerButton from "@/layouts/hamburger-button";
import SearchWidget from "@/components/search/search";
import Sidebar from "@/layouts/hydrogen/sidebar";
import HeaderMenuRight from "@/layouts/header-menu-right";
import StickyHeader from "@/layouts/sticky-header";
<<<<<<< HEAD
import { Title } from "rizzui";

export default function Header() {
=======
import Logo from '@/components/logo';

export default function Header({
   className,
   locale
}: {
    className?: string;
    locale:string
})
{
>>>>>>> aya4-clean
  return (
    <StickyHeader className="z-[990] 2xl:py-5 3xl:px-8  4xl:px-10">
      <div className="flex w-full max-w-2xl items-center">
        <HamburgerButton
<<<<<<< HEAD
          view={<Sidebar className="static w-full 2xl:w-full" />}
=======
          view={<Sidebar locale={locale} className="static w-full 2xl:w-full" />}
>>>>>>> aya4-clean
        />
        <Link
          href={"/"}
          aria-label="Site Logo"
          className="me-4 shrink-0 text-gray-800 hover:text-gray-900 lg:me-5 xl:hidden"
        >
<<<<<<< HEAD
          <Title>LOGO</Title>
=======
          <Logo iconOnly={true} />
>>>>>>> aya4-clean
        </Link>

        <SearchWidget />
      </div>

<<<<<<< HEAD
      <HeaderMenuRight />
=======
      <HeaderMenuRight locale={locale}/>
>>>>>>> aya4-clean
    </StickyHeader>
  );
}
