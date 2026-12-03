"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Anchor, CheckCircle2, Clock } from "lucide-react";
import { useLocale } from "@/lib/i18n";

interface PortNode {
  id: string;
  name: string;
  shortLabel: string;
  region: string;
  x: number;
  y: number;
  labelX: number;
  labelY: number;
  labelAnchor?: "start" | "middle" | "end";
  primary?: boolean;
  mobilization: { en: string; id: string };
  capabilities: string[];
}

const PORTS: PortNode[] = [
  {
    id: "belawan",
    name: "Belawan",
    shortLabel: "Belawan",
    region: "North Sumatra",
    x: 108,
    y: 92,
    labelX: 118,
    labelY: 88,
    labelAnchor: "start",
    mobilization: { en: "24/7 Regional Team", id: "Tim Regional 24/7" },
    capabilities: ["Agri & Palm Bulk", "Draft Survey", "Container Tally"],
  },
  {
    id: "batam",
    name: "Batam",
    shortLabel: "Batam",
    region: "Riau Islands",
    x: 172,
    y: 120,
    labelX: 183,
    labelY: 118,
    labelAnchor: "start",
    mobilization: { en: "Rapid Marine Launch", id: "Mobilisasi Cepat" },
    capabilities: ["Marine Bunker Survey", "Lashing Survey", "Offshore Project Cargo"],
  },
  {
    id: "cilegon",
    name: "Merak / Cigading",
    shortLabel: "Merak / Cigading",
    region: "Banten",
    x: 214,
    y: 210,
    labelX: 202,
    labelY: 204,
    labelAnchor: "end",
    mobilization: { en: "< 2 Hours Dispatch", id: "Dispatch < 2 Jam" },
    capabilities: ["Steel Product Inspection", "Bulk Draft Survey", "Lashing & Securing"],
  },
  {
    id: "jakarta",
    name: "Jakarta / Tanjung Priok (HQ)",
    shortLabel: "Jakarta (HQ)",
    region: "DKI Jakarta",
    x: 248,
    y: 218,
    labelX: 248,
    labelY: 256,
    labelAnchor: "middle",
    primary: true,
    mobilization: { en: "Head Office · Immediate", id: "Kantor Pusat · Langsung" },
    capabilities: [
      "All Marine Surveys",
      "Bunker & Draft",
      "Stuffing / Tally",
      "Laboratory Coordination",
    ],
  },
  {
    id: "surabaya",
    name: "Surabaya / Gresik",
    shortLabel: "Surabaya / Gresik",
    region: "East Java",
    x: 320,
    y: 230,
    labelX: 332,
    labelY: 235,
    labelAnchor: "start",
    mobilization: { en: "24/7 East Java Desk", id: "Tim Jawa Timur 24/7" },
    capabilities: ["Steel & General Cargo", "Loading Supervision", "Container Inspection"],
  },
  {
    id: "banjarmasin",
    name: "Banjarmasin / Taboneo",
    shortLabel: "Banjarmasin",
    region: "South Kalimantan",
    x: 356,
    y: 172,
    labelX: 344,
    labelY: 175,
    labelAnchor: "end",
    mobilization: { en: "Anchorage Ready", id: "Siap di Anchorage" },
    capabilities: ["Coal Draft Survey", "Barge & Mother Vessel", "Lab Sampling"],
  },
  {
    id: "balikpapan",
    name: "Balikpapan / Samarinda",
    shortLabel: "Balikpapan / Samarinda",
    region: "East Kalimantan",
    x: 394,
    y: 142,
    labelX: 394,
    labelY: 124,
    labelAnchor: "middle",
    mobilization: { en: "24/7 Coal & Fuel Team", id: "Tim Batubara & Fuel 24/7" },
    capabilities: ["Coal Draft Survey", "Marine Bunker Survey", "Sampling & Analysis"],
  },
  {
    id: "makassar",
    name: "Makassar",
    shortLabel: "Makassar",
    region: "South Sulawesi",
    x: 446,
    y: 196,
    labelX: 458,
    labelY: 204,
    labelAnchor: "start",
    mobilization: { en: "Eastern Hub Ready", id: "Hub Indonesia Timur" },
    capabilities: ["Draft Survey", "Agri & Bulk Supervision", "Tally & Stuffing"],
  },
  {
    id: "morowali",
    name: "Morowali",
    shortLabel: "Morowali",
    region: "Central Sulawesi",
    x: 472,
    y: 162,
    labelX: 484,
    labelY: 158,
    labelAnchor: "start",
    mobilization: { en: "Industrial Mineral Desk", id: "Tim Mineral & Smelter" },
    capabilities: ["Nickel & Mineral Draft", "Steel / Ferronickel Check", "Lashing Survey"],
  },
  {
    id: "sorong",
    name: "Sorong",
    shortLabel: "Sorong",
    region: "Southwest Papua",
    x: 612,
    y: 158,
    labelX: 623,
    labelY: 156,
    labelAnchor: "start",
    mobilization: { en: "On-Call Deployment", id: "Penugasan On-Call" },
    capabilities: ["Bunker Verification", "Project Cargo Lashing", "Loading Supervision"],
  },
];

export function InteractivePortsMap() {
  const { locale } = useLocale();
  const [activeId, setActiveId] = useState<string>("jakarta");
  const activePort = PORTS.find((p) => p.id === activeId) ?? PORTS[3];

  function handlePortKeyDown(e: React.KeyboardEvent<SVGGElement>, id: string) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setActiveId(id);
    }
  }

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-slate-100 bg-[#F8FBFF] p-3 sm:p-4">
        <svg
          viewBox="0 0 720 290"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full"
          aria-label="Interactive Indonesia Port Coverage Map"
        >
          {/* Archipelago Silhouettes */}
          <g fill="#DCEBFA" stroke="#0D62B2" strokeOpacity="0.32" strokeWidth="1.2">
            <path d="M74 62L112 86L158 144L198 192L186 208L142 162L98 112L66 76Z" />
            <path d="M210 214L282 222L356 234L364 244L290 238L216 228Z" />
            <path d="M376 238L416 240L460 246L454 254L374 246Z" />
            <path d="M306 102L368 88L410 116L404 166L362 184L312 168L298 134Z" />
            <path d="M442 114L488 110L472 138L492 158L472 186L450 202L436 184L448 152L434 134Z" />
            <path d="M522 126L544 136L534 172L516 164Z" />
            <path d="M582 146L638 142L688 176L686 226L642 214L604 188Z" />
          </g>

          {/* Curved Dispatch Arcs from Jakarta HQ */}
          <g stroke="#22A7E0" strokeWidth="1.35" strokeDasharray="4 4">
            {PORTS.filter((p) => !p.primary).map((port) => {
              const highlighted = port.id === activeId;
              return (
                <path
                  key={`route-${port.id}`}
                  d={`M248 218 Q ${(248 + port.x) / 2} ${Math.min(218, port.y) - 26} ${port.x} ${port.y}`}
                  strokeOpacity={highlighted ? 0.95 : 0.32}
                  strokeWidth={highlighted ? 2.2 : 1.25}
                />
              );
            })}
          </g>

          {/* Interactive Keyboard-Accessible Port Nodes */}
          {PORTS.map((port) => {
            const isSelected = port.id === activeId;
            return (
              <g
                key={port.id}
                role="button"
                tabIndex={0}
                aria-label={`${port.name}, ${port.region}`}
                aria-pressed={isSelected}
                onClick={() => setActiveId(port.id)}
                onMouseEnter={() => setActiveId(port.id)}
                onFocus={() => setActiveId(port.id)}
                onKeyDown={(e) => handlePortKeyDown(e, port.id)}
                className="cursor-pointer outline-none focus-visible:outline-none [&:focus-visible_circle.port-focus-ring]:opacity-100"
              >
                {/* Keyboard focus ring */}
                <circle
                  cx={port.x}
                  cy={port.y}
                  r={18}
                  fill="none"
                  stroke="#0D62B2"
                  strokeWidth="2"
                  strokeDasharray="3 2"
                  className="port-focus-ring opacity-0 transition-opacity"
                />
                {/* Larger invisible hit circle for easy pointer/touch selection */}
                <circle cx={port.x} cy={port.y} r={16} fill="transparent" />
                <circle
                  cx={port.x}
                  cy={port.y}
                  r={isSelected ? 15 : port.primary ? 11 : 7}
                  fill={isSelected ? "#0D62B2" : port.primary ? "#0B2C5F" : "#22A7E0"}
                  fillOpacity={isSelected ? 0.22 : 0.16}
                />
                <circle
                  cx={port.x}
                  cy={port.y}
                  r={isSelected ? 5.8 : port.primary ? 4.8 : 3.8}
                  fill={isSelected ? "#0B2C5F" : port.primary ? "#0B2C5F" : "#0D62B2"}
                  stroke="#FFFFFF"
                  strokeWidth="1.8"
                />
                <text
                  x={port.labelX}
                  y={port.labelY}
                  textAnchor={port.labelAnchor ?? "start"}
                  fill={isSelected ? "#0B2C5F" : "#334155"}
                  fontSize={isSelected || port.primary ? "10.5" : "9.5"}
                  fontWeight={isSelected || port.primary ? "700" : "600"}
                  className="hidden sm:block"
                >
                  {port.shortLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Mobile Touch-Friendly Port Pill Selector (replaces tiny sub-5px SVG labels on < 640px) */}
      <div
        role="group"
        aria-label={locale === "id" ? "Pilih pelabuhan Indonesia" : "Select Indonesian port"}
        className="flex flex-wrap gap-1.5 sm:hidden"
      >
        {PORTS.map((port) => {
          const isSelected = port.id === activeId;
          return (
            <button
              key={`pill-${port.id}`}
              type="button"
              onClick={() => setActiveId(port.id)}
              aria-pressed={isSelected}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D62B2] ${
                isSelected
                  ? "ndu-gradient-primary text-white shadow-xs"
                  : "border border-slate-200 bg-white text-[#0B2C5F] hover:border-[#0D62B2]/40"
              }`}
            >
              {port.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Animated Selected Port Inspector Panel */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activePort.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-2xl border border-[#0D62B2]/20 bg-gradient-to-r from-[#F4F8FD] to-white p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B2C5F] text-white">
                <Anchor className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-[#0B2C5F]">{activePort.name}</p>
                <p className="text-xs text-slate-500">{activePort.region}</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF3FA] px-3 py-1 text-xs font-bold text-[#0D62B2]">
              <Clock className="h-3.5 w-3.5" />
              {activePort.mobilization[locale]}
            </span>
          </div>

          <div className="mt-3.5 flex flex-wrap gap-2">
            {activePort.capabilities.map((cap) => (
              <span
                key={cap}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-[#0B2C5F]"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-[#22A7E0]" />
                {cap}
              </span>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
