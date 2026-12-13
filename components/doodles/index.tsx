import type { ReactNode } from "react";

function Drawing({ children }: { children: ReactNode }) {
  return (
    <svg
      className="doodle"
      width="112"
      height="112"
      viewBox="0 0 112 112"
      aria-hidden="true"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      {children}
    </svg>
  );
}

export function Slice() {
  return (
    <Drawing>
      <path d="M19 39Q14 39 12 34C8 23 29 16 38 14Q68 6 95 23C106 31 100 42 94 41C72 26 43 26 19 39Z" />
      <path d="M19 39L39 76Q44 84 44 94C44 104 52 104 52 95V90Q52 85 56 82L76 61Q80 57 80 62V70C80 77 87 77 87 69L88 55Q88 49 94 41" />
      <path d="M21 30Q24 25 30 24M54 18L57 18M75 21Q85 23 90 28M39 43Q31 39 32 35M67 33Q68 42 80 37" />
      <circle cx="65" cy="51" r="8" />
      <path d="M64 47L62 49M48 73Q55 71 57 78M49 42L48 44M76 47L77 48M36 61L37 62" />
      <g fill="currentColor" stroke="none">
        <ellipse cx="40" cy="51" rx="2" ry="3.5" />
        <ellipse cx="51" cy="51" rx="2" ry="3.5" />
      </g>
      <path d="M41 58Q46 64 51 58M10 49L6 52M14 54L10 61M81 87Q85 92 85 95A4 4 0 0 1 77 95Q77 92 81 87Z" />
    </Drawing>
  );
}

export function Bee() {
  return (
    <Drawing>
      <path
        strokeDasharray="4 6"
        d="M5 88C26 100 50 84 34 79S17 109 57 99Q86 92 88 61"
      />
      <g transform="rotate(-22 59 49)">
        <path d="M53 36C31 12 50 4 58 17Q63 24 61 35C74 9 90 21 80 32Q74 38 66 38" />
        <path d="M26 52C26 25 76 26 84 51C87 76 26 82 26 52Z" />
        <path
          fill="currentColor"
          d="M52 33Q61 45 54 70L62 69Q70 46 60 34ZM69 38Q77 49 71 66L78 62Q83 51 76 42ZM84 49L94 53L84 56Z"
        />
        <path d="M39 35Q38 25 31 24M46 34Q45 27 48 24M34 54Q38 60 43 54M43 70L40 76M54 71L52 77" />
        <circle cx="34" cy="47" r="1.3" fill="currentColor" />
        <circle cx="44" cy="47" r="1.3" fill="currentColor" />
      </g>
      <path d="M92 17V27M87 22H97M12 40V47M8 43H16" />
    </Drawing>
  );
}

export function HoneyDipper() {
  return (
    <Drawing>
      <g transform="rotate(-40 56 50)">
        <rect x="9" y="46" width="53" height="8" rx="4" />
        <rect x="59" y="36" width="10" height="28" rx="5" />
        <rect x="69" y="32" width="10" height="36" rx="5" />
        <rect x="79" y="32" width="10" height="36" rx="5" />
        <rect x="89" y="36" width="10" height="28" rx="5" />
        <path d="M75 39V43M85 39V45M18 50H27" />
      </g>
      <path d="M73 52C77 57 71 70 78 70S79 49 84 46Q87 44 87 51V55C87 62 95 62 95 55L95 38M78 80C74 88 72 89 72 93A6 6 0 0 0 84 93C84 90 82 87 78 80ZM43 21L36 16M41 28L30 29M52 13L50 7" />
    </Drawing>
  );
}

export function Pie() {
  return (
    <Drawing>
      <circle cx="56" cy="63" r="42" />
      <path d="M22 63C20 44 37 28 56 30S91 43 89 63S79 95 56 97S21 81 22 63Z" />
      <path d="M14 63H98M56 21V105M26 33L86 93M26 93L86 33M14 17V6M98 6V17M14 12H38M74 12H98M20 8L14 12L20 16M92 8L98 12L92 16" />
      <path d="M43 9L46 6V17M58 11C52 11 52 5 58 5S64 11 58 11C51 11 51 18 58 18S65 11 58 11ZM66 5L65 9M70 5L69 9" />
      {[
        [47, 42],
        [66, 42],
        [77, 54],
        [76, 72],
        [65, 85],
        [47, 84],
        [35, 72],
        [35, 54],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="4.5" />
      ))}
    </Drawing>
  );
}

export function HighSt() {
  return (
    <Drawing>
      <path d="M52 26V15Q56 11 60 15V25M52 66V102H60V65M43 102H69M13 17L7 12M23 11L22 5M88 72L95 78" />
      <g transform="rotate(-7 56 44)">
        <rect x="6" y="25" width="100" height="40" rx="5" />
        <rect x="10" y="29" width="92" height="32" rx="2" />
        <path d="M18 37V53M26 37V53M18 45H26M31 37H37M34 37V53M31 53H37M50 40Q50 37 46 37T42 41V49Q42 53 46 53T50 49V45H47M56 37V53M64 37V53M56 45H64M82 40C82 35 74 36 74 41S82 45 82 49S74 55 74 50M86 37H96M91 37V53" />
      </g>
    </Drawing>
  );
}

export function Door() {
  return (
    <Drawing>
      <path d="M31 98V13H91V98M37 51V19H85V98M13 98H101M36 86V98M85 19L54 32V106L85 98ZM61 66V73" />
      <path
        d="M6 83Q19 61 41 66L35 55L51 70L31 79L39 71Q26 68 6 83Z"
        fill="currentColor"
      />
      <path d="M61 38L78 31V53L61 59ZM66 45L72 38M69 51L74 45M96 22L102 17M97 31L106 30M21 35L12 28M20 44L9 43" />
    </Drawing>
  );
}
