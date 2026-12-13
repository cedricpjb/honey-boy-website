import { Bee, Pie, Slice } from "../doodles";

export function Sketch({ step, venue }: { step: number; venue: string }) {
  return (
    <div className="route-sketch" aria-hidden="true">
      <svg
        viewBox="0 0 600 360"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <defs>
          <pattern
            id="print-dots"
            width="7"
            height="7"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="3" cy="3" r="1.25" fill="currentColor" stroke="none" />
          </pattern>
        </defs>
        <circle cx="308" cy="181" r="162" fill="var(--honey)" stroke="none" />
        <path d="M38 316H565M96 327h75m264-1h80m-281 8h64" />
        <g strokeWidth="2.5">
          <path
            d="M80 95c-23-2-19-23 1-20 4-29 47-31 52 0 14-10 31 4 24 16h23M498 109h60c20 0 17-17 1-17-3-18-23-23-34-10-7-25-44-20-43 5h-25"
            fill="var(--paper)"
          />
          <path d="M493 99h21M63 107h40m-34 31v19m-9-10h18m-7-6-5 12m460 45v24m-12-12h23m-17-7 11 14M197 33l11 21m-30-5 17 15m29-40 1 21" />
        </g>
        <path d="M154 309V111l316-2 25 194-35 13H168Z" fill="currentColor" />
        <path d="M167 315V90h299v225Z" fill="var(--paper)" />
        <path d="M170 170h294v48H170Z" fill="url(#print-dots)" stroke="none" />
        <path d="M198 315v-87h238v87m-123-87v87" strokeWidth="6" />
        <path d="M209 299v-60h92v60Zm116 0v-60h99v60Z" fill="var(--honey)" />
        <path
          d="m222 264 12-12m-8 25 25-25m150 29 12-12m-24 13 24-25"
          stroke="var(--paper)"
          strokeWidth="5"
        />
        {step < 2 ? (
          <>
            <path d="M277 312V201h84v111" fill="var(--paper)" />
            <path d="M286 311V211h65v100Z" fill="var(--red)" />
            <path d="M294 219h49v57h-49Z" fill="var(--paper)" />
            <path d="m300 250 21-21m-10 25 20-20" strokeWidth="2" />
            <path d="M294 288h9" stroke="var(--paper)" />
          </>
        ) : step === 2 ? (
          <>
            <path d="M277 312V201h84v111" fill="var(--ink)" />
            <path d="m284 206 50 17v108l-50-18Z" fill="var(--red)" />
            <path d="m291 220 34 12v46l-34-10Z" fill="var(--paper)" />
            <path d="M320 295v6" stroke="var(--paper)" />
            <path
              d="M371 280q15-51 62-52-33 11-46 55l15-2-31 23-16-34Z"
              fill="var(--honey)"
            />
          </>
        ) : (
          <>
            <path d="M191 216h252v87H191Z" fill="var(--paper)" />
            <path d="M179 281h273v35H179Z" fill="var(--red)" />
            <path d="M181 289h269" stroke="var(--paper)" />
            <path
              d="M203 277v-30h53v30m121 0v-19h52v19m-52-10h52m-52-18h52v9"
              fill="var(--honey)"
            />
          </>
        )}
        <path d="M148 140h331l-10-68-304 4Z" fill="currentColor" />
        <path d="M156 67h314v73H156z" fill="var(--paper)" />
        <path d="M162 73h302v60H162z" strokeWidth="2" />
        <text
          x="312"
          y="119"
          fill="var(--red)"
          stroke="none"
          fontSize="49"
          textAnchor="middle"
        >
          {venue.toUpperCase()}
        </text>
        <path d="M158 139h311l20 43H138Z" fill="var(--paper)" />
        {Array.from({ length: 13 }, (_, i) => {
          const left = 138 + i * 27;
          const top = 158 + i * 24;
          return (
            <path
              key={i}
              d={`M${left} 182l${top - left} -43h24L${left + 27} 182v5c0 20-27 20-27 0Z`}
              fill={i % 2 ? "var(--paper)" : "var(--red)"}
              strokeWidth="2.5"
            />
          );
        })}
        <path d="M138 182h351M151 135h324" />
        <g fill="var(--paper)">
          <path d="M463 309q-10-18 3-35-19-18-3-24-1-30 20-20 21-20 26 10 19 2 8 24 25 9 6 30l7 15Z" />
          <path d="M460 282h64l-9 34h-48Z" fill="var(--red)" />
          <path d="M457 280h70v9h-70Z" />
          <path d="M479 260q12 2 14 19m9-28-9 28m-10-40 3 9" />
        </g>
        <g transform="rotate(-7 121 315)">
          <path d="M118 314V138q6-14 12 0v176" fill="var(--paper)" />
          <path d="M53 153h149l31 27-31 28H53Z" fill="currentColor" />
          <path d="M49 148h149l31 27-31 28H49Z" fill="var(--red)" />
          <path
            d="M55 154h140l25 21-25 22H55Z"
            stroke="var(--paper)"
            strokeWidth="2"
          />
          <text
            x="67"
            y="185"
            fill="var(--paper)"
            stroke="none"
            fontSize="32"
          >
            HIGH ST
          </text>
        </g>
        <path
          d="M96 315q-23-25 7-15-1-17 12-8l4 22m12-3q7-28 13-14l8-7m-26 13 3-9"
          fill="var(--paper)"
        />
        <path
          d="M377 39q88-37 137 4"
          strokeDasharray="4 10"
          strokeWidth="2.5"
        />
      </svg>
      <Bee />
      {step === 3 && <Slice />}
      {step === 4 && <Pie />}
    </div>
  );
}
