"use client";

import { useEffect, useState } from "react";

export function OrderTabs({ tabs }: { tabs: { id: string; label: string }[] }) {
  const [active, setActive] = useState(tabs[0].id);

  useEffect(() => {
    function update() {
      const nav = document.querySelector(".order-tabs")!;
      const line = nav.getBoundingClientRect().bottom + 24;
      const passed = tabs.filter(
        ({ id }) =>
          document.getElementById(id)!.getBoundingClientRect().top <= line,
      );
      setActive((passed.at(-1) ?? tabs[0]).id);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [tabs]);

  return (
    <nav className="order-tabs" aria-label="Menu categories">
      <ul className="wrap">
        {tabs.map(({ id, label }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={active === id ? "location" : undefined}
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
