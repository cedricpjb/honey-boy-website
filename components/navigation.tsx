"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PillLink } from "./ui";
import { CartLink } from "./cart";
import { trapFocus } from "./trap-focus";
import { Bee, Slice } from "./doodles";

const links = [
  ["/order", "Order"],
  ["/find-us", "Find us"],
  ["/groups", "Squad orders & catering"],
  ["/story", "Our story"],
  ["#honey-club", "Honey Club"],
];

function Wordmark({ name, onClick }: { name: string; onClick?: () => void }) {
  const words = name.split(" ");
  const shop = words.pop();
  return (
    <Link
      href="/"
      className="wordmark display"
      translate="no"
      onClick={onClick}
    >
      {words.join(" ")} <span>{shop}</span>
    </Link>
  );
}

type HeaderProps = {
  name: string;
  children: ReactNode;
};
export function Header({ name, children }: HeaderProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function close() {
    dialog.current?.close();
  }
  useEffect(() => {
    close();
  }, [path]);

  return (
    <>
      <header className={`site-header ${scrolled ? "solid on-red" : ""}`}>
        <div className="nav-row wrap">
          <button
            type="button"
            className="menu-button"
            aria-expanded={open}
            aria-controls="site-menu"
            aria-haspopup="dialog"
            aria-label="Open menu"
            onClick={() => {
              dialog.current?.showModal();
              setOpen(true);
            }}
          >
            <span />
            <span />
            <span />
          </button>
          <Wordmark name={name} />
          <nav aria-label="Quick links">
            <PillLink variant="secondary" href="/find-us">
              Find us
            </PillLink>
            <CartLink place="header" />
          </nav>
        </div>
      </header>
      <dialog
        ref={dialog}
        id="site-menu"
        aria-label="Site menu"
        className="paper"
        onKeyDown={trapFocus}
        onClose={() => setOpen(false)}
      >
        <div className="wrap menu-sheet">
          <div className="nav-row">
            <button
              type="button"
              className="menu-button close"
              aria-label="Close menu"
              onClick={close}
            >
              <span />
              <span />
              <span />
            </button>
            <Wordmark name={name} onClick={close} />
          </div>
          <nav aria-label="Main">
            <Bee />
            {links.map(([href, label]) => (
              <Link key={href} href={href} onClick={close}>
                {label}
              </Link>
            ))}
            <Slice />
          </nav>
          {children}
        </div>
      </dialog>
    </>
  );
}

export function MobileBar({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [shownOn, setShownOn] = useState<string | null>(null);
  useEffect(() => {
    const hero = document.querySelector("[data-hero]");
    const observer = new IntersectionObserver(([entry]) => {
      setShownOn(
        !entry.isIntersecting && entry.boundingClientRect.bottom <= 0
          ? path
          : null,
      );
    });
    if (hero) observer.observe(hero);
    return () => observer.disconnect();
  }, [path]);

  return (
    <nav
      className="bottom-bar"
      aria-label="Mobile shortcuts"
      hidden={shownOn !== path && path !== "/order"}
    >
      {children}
    </nav>
  );
}
