import React from "react";

/**
 * Corporate Emblem Mark — Inspired by institutional TIC geometric clarity.
 * Uses the 3 Primary Colors: Deep Navy (#0B2C5F), Ocean Blue (#0D62B2), Cerulean Sky (#22A7E0).
 */
export function NduLogoMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="PT. Neo Dinamika Usaha Emblem"
    >
      <defs>
        <linearGradient id="nduCorpGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0B2C5F" />
          <stop offset="55%" stopColor="#0D62B2" />
          <stop offset="100%" stopColor="#22A7E0" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="12" fill="url(#nduCorpGrad)" />
      {/* Three Precision Orbit Rings (Inspection · Consulting · Laboratory) */}
      <circle cx="24" cy="24" r="15.5" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.2" />
      <path
        d="M15.5 31V17L32.5 31V17"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 34.8C16.5 37.2 20.5 37.2 24 35.4C27.5 33.6 31.5 33.6 35.5 35.4"
        stroke="#7DD3FC"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Architectural Maritime Hero Illustration (Clean Editorial Corporate Style)
 * Layered fills, crisp isometric-leaning silhouettes, atmospheric lighting in 3-color blue palette.
 */
export function CargoVesselHeroVector({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 720 460"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Modern Maritime Vessel and Port Inspection Illustration"
    >
      <defs>
        <linearGradient id="skyBackdrop" x1="360" y1="0" x2="360" y2="460" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0E4B8C" stopOpacity="0.55" />
          <stop offset="65%" stopColor="#0B2C5F" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#071B3B" />
        </linearGradient>
        <linearGradient id="horizonGlow" x1="80" y1="280" x2="640" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22A7E0" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.04" />
        </linearGradient>
        <linearGradient id="vesselHull" x1="120" y1="260" x2="620" y2="340" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0A2246" />
          <stop offset="60%" stopColor="#0E346B" />
          <stop offset="100%" stopColor="#134A8E" />
        </linearGradient>
        <linearGradient id="seaSurface" x1="360" y1="326" x2="360" y2="460" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1A8ED1" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#071B3B" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* Clean Rounded Editorial Frame */}
      <rect width="720" height="460" rx="24" fill="url(#skyBackdrop)" />

      {/* Atmospheric Light Sweep */}
      <ellipse cx="520" cy="140" rx="220" ry="150" fill="url(#horizonGlow)" />

      {/* Subtle Architectural Latitude Lines */}
      <path d="M0 115H720M0 190H720M0 265H720" stroke="#FFFFFF" strokeOpacity="0.06" />

      {/* Distant Industrial Port Skyline & Gantry Cranes */}
      <g opacity="0.5">
        <rect x="46" y="256" width="54" height="72" rx="3" fill="#0B2C5F" />
        <rect x="108" y="274" width="38" height="54" rx="2" fill="#0D3C78" />
        {/* Port Gantry Crane 1 */}
        <path d="M74 328V154H112V328" stroke="#93C5FD" strokeWidth="2" />
        <path d="M52 170H234L204 154H74" stroke="#E0F2FE" strokeWidth="2" />
        <path d="M74 190L112 224M112 190L74 224M74 238L112 272M112 238L74 272" stroke="#93C5FD" strokeOpacity="0.5" strokeWidth="1.2" />
        <line x1="196" y1="170" x2="196" y2="232" stroke="#BAE6FD" strokeWidth="1.5" strokeDasharray="3 3" />
      </g>

      {/* Modern Bulk & Container Vessel */}
      <g>
        {/* Bridge Superstructure (Crisp White Editorial Contrast) */}
        <path d="M506 266V174H582V266H506Z" fill="#F8FAFC" />
        <path d="M582 174L598 182V266H582V174Z" fill="#CBD5E1" />
        <rect x="518" y="150" width="56" height="24" rx="2" fill="#FFFFFF" />
        {/* Bridge Windows */}
        <rect x="524" y="157" width="44" height="7" rx="1.5" fill="#0B2C5F" />
        <rect x="524" y="186" width="12" height="6" rx="1" fill="#0D62B2" />
        <rect x="542" y="186" width="12" height="6" rx="1" fill="#0D62B2" />
        <rect x="560" y="186" width="12" height="6" rx="1" fill="#0D62B2" />
        <rect x="524" y="204" width="12" height="6" rx="1" fill="#0D62B2" fillOpacity="0.7" />
        <rect x="542" y="204" width="12" height="6" rx="1" fill="#0D62B2" fillOpacity="0.7" />
        <rect x="560" y="204" width="12" height="6" rx="1" fill="#0D62B2" fillOpacity="0.7" />

        {/* Funnel in Signature 3-Color Blue */}
        <path d="M554 150L562 116H582L586 150H554Z" fill="#0D62B2" />
        <path d="M560 124H583L584 132H558L560 124Z" fill="#22A7E0" />
        <line x1="540" y1="150" x2="540" y2="112" stroke="#E2E8F0" strokeWidth="2" />
        <line x1="528" y1="124" x2="552" y2="124" stroke="#E2E8F0" strokeWidth="1.6" />

        {/* Cargo Stacks / Hatches */}
        <rect x="218" y="242" width="76" height="24" rx="2" fill="#1E6FBC" />
        <rect x="226" y="224" width="32" height="18" rx="1.5" fill="#FFFFFF" />
        <rect x="260" y="224" width="32" height="18" rx="1.5" fill="#38BDF8" />

        <rect x="308" y="242" width="84" height="24" rx="2" fill="#0D62B2" />
        <rect x="314" y="222" width="36" height="20" rx="1.5" fill="#22A7E0" />
        <rect x="352" y="222" width="36" height="20" rx="1.5" fill="#E2E8F0" />
        <rect x="330" y="204" width="36" height="18" rx="1.5" fill="#FFFFFF" />

        <rect x="406" y="242" width="84" height="24" rx="2" fill="#1E6FBC" />
        <rect x="414" y="224" width="34" height="18" rx="1.5" fill="#E0F2FE" />
        <rect x="450" y="224" width="34" height="18" rx="1.5" fill="#22A7E0" />

        {/* Vessel Deck Crane */}
        <path d="M298 266V188" stroke="#E2E8F0" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M298 196L368 154" stroke="#BAE6FD" strokeWidth="2.4" strokeLinecap="round" />

        {/* Vessel Hull */}
        <path
          d="M116 266H612L598 328H164C144 328 130 308 116 266Z"
          fill="url(#vesselHull)"
        />
        {/* Crisp White Hull Trim */}
        <path d="M120 272H611" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="2" />
        {/* Waterline Anti-fouling Band */}
        <path d="M148 312H602L598 328H164C157 328 152 321 148 312Z" fill="#071B3B" />

        {/* Plimsoll Load Line Mark */}
        <g transform="translate(362, 294)">
          <circle cx="0" cy="0" r="8" stroke="#FFFFFF" strokeWidth="1.6" />
          <line x1="-13" y1="0" x2="13" y2="0" stroke="#38BDF8" strokeWidth="2" />
          <line x1="17" y1="-7" x2="17" y2="7" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="1.2" />
          <line x1="17" y1="-5" x2="23" y2="-5" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="1.2" />
          <line x1="17" y1="0" x2="23" y2="0" stroke="#38BDF8" strokeWidth="1.4" />
          <line x1="17" y1="5" x2="23" y2="5" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="1.2" />
        </g>
      </g>

      {/* Calm Luminous Sea Surface */}
      <path d="M0 328H720V460H0V328Z" fill="url(#seaSurface)" />
      <path d="M0 328H720" stroke="#7DD3FC" strokeOpacity="0.7" strokeWidth="2" />
      <path
        d="M44 352C112 344 180 360 248 352C316 344 384 360 452 352C520 344 588 360 676 352"
        stroke="#FFFFFF"
        strokeOpacity="0.22"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M116 378C186 372 256 386 326 378C396 372 466 386 536 378C586 373 626 377 664 380"
        stroke="#7DD3FC"
        strokeOpacity="0.2"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Crisp Editorial Callout Cards inside Illustration */}
      <g>
        <rect x="34" y="38" width="186" height="58" rx="14" fill="#FFFFFF" fillOpacity="0.95" />
        <circle cx="56" cy="67" r="10" fill="#EBF3FA" />
        <path d="M52 67L55 70L61 64" stroke="#0D62B2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <text x="74" y="61" fill="#64748B" fontSize="9.5" fontWeight="600" letterSpacing="0.06em">VERIFIED ASSURANCE</text>
        <text x="74" y="77" fill="#0B2C5F" fontSize="12.5" fontWeight="700">UNECE &amp; ISO 8217</text>
      </g>

      <g>
        <rect x="498" y="378" width="190" height="54" rx="14" fill="#0B2C5F" fillOpacity="0.88" stroke="#FFFFFF" strokeOpacity="0.22" />
        <circle cx="520" cy="405" r="5" fill="#22A7E0" />
        <text x="534" y="400" fill="#BAE6FD" fontSize="9.5" fontWeight="600" letterSpacing="0.06em">PORT COVERAGE</text>
        <text x="534" y="416" fill="#FFFFFF" fontSize="12" fontWeight="700">24/7 Indonesia Dispatch</text>
      </g>
    </svg>
  );
}

export type ServiceVectorKind =
  | "draft"
  | "bunker"
  | "supervision"
  | "lashing"
  | "steel"
  | "tally"
  | "lab";

/**
 * Clean Editorial Service Header Vectors (Light-friendly, Corporate Blue Spectrum)
 */
export function ServiceVector({
  kind,
  className = "h-32 w-full",
}: {
  kind: ServiceVectorKind;
  className?: string;
}) {
  switch (kind) {
    case "draft":
      return (
        <svg viewBox="0 0 280 130" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="svDraft" x1="0" y1="0" x2="280" y2="130" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0B2C5F" />
              <stop offset="55%" stopColor="#0D62B2" />
              <stop offset="100%" stopColor="#22A7E0" />
            </linearGradient>
          </defs>
          <rect width="280" height="130" rx="16" fill="url(#svDraft)" />
          <path d="M44 74H234L220 100H68L44 74Z" fill="#FFFFFF" fillOpacity="0.95" />
          <path d="M60 91H225L220 100H68L60 91Z" fill="#0B2C5F" fillOpacity="0.85" />
          <circle cx="140" cy="83" r="6" stroke="#0D62B2" strokeWidth="1.8" />
          <line x1="128" y1="83" x2="152" y2="83" stroke="#22A7E0" strokeWidth="2" />
          <path d="M24 103C68 97 112 109 156 103C200 97 236 107 262 102" stroke="#BAE6FD" strokeWidth="2" strokeLinecap="round" />
          <rect x="64" y="24" width="84" height="28" rx="8" fill="#FFFFFF" fillOpacity="0.16" stroke="#FFFFFF" strokeOpacity="0.3" />
          <text x="76" y="42" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="monospace">11.84 M</text>
          <line x1="106" y1="52" x2="106" y2="92" stroke="#BAE6FD" strokeDasharray="3 3" strokeWidth="1.5" />
        </svg>
      );
    case "bunker":
      return (
        <svg viewBox="0 0 280 130" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="svBunker" x1="0" y1="0" x2="280" y2="130" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0B2C5F" />
              <stop offset="60%" stopColor="#0E5EA8" />
              <stop offset="100%" stopColor="#22A7E0" />
            </linearGradient>
          </defs>
          <rect width="280" height="130" rx="16" fill="url(#svBunker)" />
          <rect x="44" y="30" width="70" height="72" rx="10" fill="#FFFFFF" fillOpacity="0.96" />
          <rect x="54" y="56" width="50" height="36" rx="5" fill="#22A7E0" fillOpacity="0.28" />
          <path d="M54 68H104" stroke="#0D62B2" strokeWidth="2" />
          <text x="56" y="47" fill="#0B2C5F" fontSize="9.5" fontWeight="700">ISO 8217</text>
          <path d="M114 66H168V78H186" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <circle cx="208" cy="74" r="24" fill="#FFFFFF" fillOpacity="0.96" />
          <circle cx="208" cy="74" r="16" stroke="#0D62B2" strokeOpacity="0.25" strokeWidth="2" />
          <path d="M208 74L219 62" stroke="#0D62B2" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="208" cy="74" r="3.5" fill="#0B2C5F" />
        </svg>
      );
    case "supervision":
      return (
        <svg viewBox="0 0 280 130" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="svSup" x1="0" y1="0" x2="280" y2="130" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0B2C5F" />
              <stop offset="50%" stopColor="#0D62B2" />
              <stop offset="100%" stopColor="#22A7E0" />
            </linearGradient>
          </defs>
          <rect width="280" height="130" rx="16" fill="url(#svSup)" />
          <path d="M58 104V28H176" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <path d="M58 54L96 28" stroke="#BAE6FD" strokeWidth="2" />
          <line x1="152" y1="28" x2="152" y2="62" stroke="#BAE6FD" strokeWidth="2" strokeDasharray="3 3" />
          <rect x="120" y="62" width="64" height="30" rx="5" fill="#FFFFFF" fillOpacity="0.96" />
          <line x1="136" y1="62" x2="136" y2="92" stroke="#0D62B2" strokeOpacity="0.2" strokeWidth="1.5" />
          <line x1="152" y1="62" x2="152" y2="92" stroke="#0D62B2" strokeOpacity="0.2" strokeWidth="1.5" />
          <line x1="168" y1="62" x2="168" y2="92" stroke="#0D62B2" strokeOpacity="0.2" strokeWidth="1.5" />
          <circle cx="222" cy="52" r="18" fill="#FFFFFF" fillOpacity="0.18" stroke="#FFFFFF" strokeOpacity="0.45" />
          <path d="M214 52L220 58L231 46" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="36" y1="104" x2="244" y2="104" stroke="#BAE6FD" strokeOpacity="0.7" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "lashing":
      return (
        <svg viewBox="0 0 280 130" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="svLash" x1="0" y1="0" x2="280" y2="130" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0B2C5F" />
              <stop offset="55%" stopColor="#0D62B2" />
              <stop offset="100%" stopColor="#22A7E0" />
            </linearGradient>
          </defs>
          <rect width="280" height="130" rx="16" fill="url(#svLash)" />
          <rect x="86" y="34" width="108" height="58" rx="8" fill="#FFFFFF" fillOpacity="0.96" />
          <line x1="86" y1="34" x2="194" y2="92" stroke="#0D62B2" strokeOpacity="0.35" strokeWidth="2" />
          <line x1="194" y1="34" x2="86" y2="92" stroke="#0D62B2" strokeOpacity="0.35" strokeWidth="2" />
          <line x1="44" y1="102" x2="90" y2="42" stroke="#BAE6FD" strokeWidth="2.5" strokeDasharray="5 3" />
          <line x1="236" y1="102" x2="190" y2="42" stroke="#BAE6FD" strokeWidth="2.5" strokeDasharray="5 3" />
          <circle cx="44" cy="102" r="5" fill="#FFFFFF" />
          <circle cx="236" cy="102" r="5" fill="#FFFFFF" />
          <line x1="30" y1="104" x2="250" y2="104" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="2" />
        </svg>
      );
    case "steel":
      return (
        <svg viewBox="0 0 280 130" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="svSteel" x1="0" y1="0" x2="280" y2="130" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0B2C5F" />
              <stop offset="55%" stopColor="#0D62B2" />
              <stop offset="100%" stopColor="#22A7E0" />
            </linearGradient>
          </defs>
          <rect width="280" height="130" rx="16" fill="url(#svSteel)" />
          <circle cx="94" cy="68" r="32" fill="#FFFFFF" fillOpacity="0.96" />
          <circle cx="94" cy="68" r="20" stroke="#0D62B2" strokeOpacity="0.4" strokeWidth="2.2" />
          <circle cx="94" cy="68" r="9" fill="#0B2C5F" />
          <path d="M160 40H224M160 94H224M192 40V94" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
          <path d="M148 28H236" stroke="#BAE6FD" strokeDasharray="4 4" strokeWidth="1.5" />
        </svg>
      );
    case "tally":
      return (
        <svg viewBox="0 0 280 130" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="svTally" x1="0" y1="0" x2="280" y2="130" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0B2C5F" />
              <stop offset="55%" stopColor="#0D62B2" />
              <stop offset="100%" stopColor="#22A7E0" />
            </linearGradient>
          </defs>
          <rect width="280" height="130" rx="16" fill="url(#svTally)" />
          <rect x="38" y="38" width="116" height="60" rx="7" fill="#FFFFFF" fillOpacity="0.95" />
          <line x1="62" y1="38" x2="62" y2="98" stroke="#0D62B2" strokeOpacity="0.2" strokeWidth="2" />
          <line x1="86" y1="38" x2="86" y2="98" stroke="#0D62B2" strokeOpacity="0.2" strokeWidth="2" />
          <line x1="110" y1="38" x2="110" y2="98" stroke="#0D62B2" strokeOpacity="0.2" strokeWidth="2" />
          <line x1="134" y1="38" x2="134" y2="98" stroke="#0D62B2" strokeOpacity="0.2" strokeWidth="2" />
          <rect x="174" y="28" width="64" height="76" rx="10" fill="#FFFFFF" fillOpacity="0.18" stroke="#FFFFFF" strokeOpacity="0.45" />
          <line x1="188" y1="48" x2="224" y2="48" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="188" y1="62" x2="218" y2="62" stroke="#BAE6FD" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M188 80L196 88L216 70" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "lab":
      return (
        <svg viewBox="0 0 280 130" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="svLab" x1="0" y1="0" x2="280" y2="130" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0B2C5F" />
              <stop offset="55%" stopColor="#0D62B2" />
              <stop offset="100%" stopColor="#22A7E0" />
            </linearGradient>
          </defs>
          <rect width="280" height="130" rx="16" fill="url(#svLab)" />
          <path
            d="M84 26H118M94 26V54L66 96C64 99 66 102 70 102H132C136 102 138 99 136 96L108 54V26"
            fill="#FFFFFF"
            fillOpacity="0.96"
          />
          <path d="M77 80H125L133 95C134 97 132 99 129 99H73C70 99 68 97 69 95L77 80Z" fill="#22A7E0" fillOpacity="0.65" />
          <rect x="158" y="34" width="84" height="62" rx="10" fill="#FFFFFF" fillOpacity="0.16" stroke="#FFFFFF" strokeOpacity="0.35" />
          <path d="M170 78L186 60L202 68L226 46" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="226" cy="46" r="4" fill="#BAE6FD" />
        </svg>
      );
  }
}

export function PrecisionCompassVector({
  activeStep,
  className = "w-48",
}: {
  activeStep: number;
  className?: string;
}) {
  const rotation = activeStep * 90;
  return (
    <svg viewBox="0 0 240 240" fill="none" className={className} aria-hidden="true">
      <circle cx="120" cy="120" r="108" stroke="#FFFFFF" strokeOpacity="0.18" strokeDasharray="4 6" />
      <circle cx="120" cy="120" r="82" fill="#FFFFFF" fillOpacity="0.08" stroke="#FFFFFF" strokeOpacity="0.38" strokeWidth="1.5" />
      <circle cx="120" cy="120" r="54" stroke="#BAE6FD" strokeOpacity="0.3" strokeWidth="1.2" />

      <text x="113" y="26" fill="#FFFFFF" fontSize="11" fontWeight="700">01</text>
      <text x="214" y="124" fill="#BAE6FD" fontSize="11" fontWeight="700">02</text>
      <text x="113" y="224" fill="#FFFFFF" fontSize="11" fontWeight="700">03</text>
      <text x="12" y="124" fill="#BAE6FD" fontSize="11" fontWeight="700">04</text>

      <g
        style={{
          transform: `rotate(${rotation}deg)`,
          transformOrigin: "120px 120px",
          transition: "transform 1100ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <path d="M120 46L131 120L120 132L109 120L120 46Z" fill="#FFFFFF" />
        <path d="M120 194L128 120L120 112L112 120L120 194Z" fill="#22A7E0" />
        <circle cx="120" cy="120" r="8" fill="#0B2C5F" stroke="#FFFFFF" strokeWidth="2.4" />
      </g>
    </svg>
  );
}

/**
 * Clean Light-Mode Editorial Indonesia Port Network Map
 */
export function IndonesiaPortsMapVector({ className = "w-full h-auto" }: { className?: string }) {
  const ports = [
    { name: "Belawan", x: 108, y: 92 },
    { name: "Batam", x: 172, y: 120 },
    { name: "Merak / Cilegon", x: 214, y: 210 },
    { name: "Jakarta (HQ)", x: 248, y: 218, primary: true },
    { name: "Surabaya / Gresik", x: 320, y: 230 },
    { name: "Banjarmasin", x: 356, y: 172 },
    { name: "Balikpapan", x: 394, y: 142 },
    { name: "Makassar", x: 446, y: 196 },
    { name: "Morowali", x: 472, y: 162 },
    { name: "Sorong", x: 612, y: 158 },
  ];

  return (
    <svg
      viewBox="0 0 720 290"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="PT. Neo Dinamika Usaha Indonesia Port Coverage Map"
    >
      {/* Subtle Archipelago Shapes in Corporate Soft Blue */}
      <g fill="#DCEBFA" stroke="#0D62B2" strokeOpacity="0.35" strokeWidth="1.2">
        <path d="M74 62L112 86L158 144L198 192L186 208L142 162L98 112L66 76Z" />
        <path d="M210 214L282 222L356 234L364 244L290 238L216 228Z" />
        <path d="M376 238L416 240L460 246L454 254L374 246Z" />
        <path d="M306 102L368 88L410 116L404 166L362 184L312 168L298 134Z" />
        <path d="M442 114L488 110L472 138L492 158L472 186L450 202L436 184L448 152L434 134Z" />
        <path d="M522 126L544 136L534 172L516 164Z" />
        <path d="M582 146L638 142L688 176L686 226L642 214L604 188Z" />
      </g>

      {/* Curved Dispatch Arcs from Jakarta HQ */}
      <g stroke="#22A7E0" strokeOpacity="0.45" strokeWidth="1.4" strokeDasharray="4 4">
        {ports
          .filter((p) => !p.primary)
          .map((port) => (
            <path
              key={`route-${port.name}`}
              d={`M248 218 Q ${(248 + port.x) / 2} ${Math.min(218, port.y) - 26} ${port.x} ${port.y}`}
            />
          ))}
      </g>

      {/* Port Markers */}
      {ports.map((port) => (
        <g key={port.name}>
          <circle
            cx={port.x}
            cy={port.y}
            r={port.primary ? 12 : 7}
            fill={port.primary ? "#0B2C5F" : "#22A7E0"}
            fillOpacity={port.primary ? "0.18" : "0.22"}
          />
          <circle
            cx={port.x}
            cy={port.y}
            r={port.primary ? 5 : 3.4}
            fill={port.primary ? "#0B2C5F" : "#0D62B2"}
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
          <text
            x={port.x + 8}
            y={port.y + (port.primary ? 17 : -6)}
            fill={port.primary ? "#0B2C5F" : "#334155"}
            fontSize={port.primary ? "11" : "9.5"}
            fontWeight={port.primary ? "700" : "600"}
          >
            {port.name}
          </text>
        </g>
      ))}
    </svg>
  );
}
