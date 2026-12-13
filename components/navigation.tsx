"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type KeyboardEvent,
} from "react";
import { PillLink } from "./ui";
import { Bee, Slice } from "./doodles";

const links = [
  ["/order", "Order"],
  ["/find-us", "Find us"],
  ["/groups", "Squad orders & catering"],
  ["/story", "Our story"],
  ["#honey-club", "Honey Club"],
];

function trapFocus(event: KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== "Tab") return;
  const controls =
    event.currentTarget.querySelectorAll<HTMLElement>("button, a[href]");
  const first = controls[0],
    last = controls[controls.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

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
  cartCount: number;
  name: string;
  children: ReactNode;
};
export function Header({ cartCount, name, children }: HeaderProps) {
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
            <PillLink href="/order">
              Order<span className="sr-only md:not-sr-only"> pickup</span>{" "}
              <span className="count numeric">{cartCount}</span>
              <span className="sr-only">
                {cartCount === 1 ? " item" : " items"} in cart
              </span>
            </PillLink>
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
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const hero = document.querySelector("[data-hero]");
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
    });
    if (hero) observer.observe(hero);
    return () => observer.disconnect();
  }, [path]);

  return (
    <nav className="bottom-bar" aria-label="Mobile shortcuts" hidden={!visible}>
      {children}
    </nav>
  );
}
