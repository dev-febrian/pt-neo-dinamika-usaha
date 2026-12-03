import type { ServiceVectorKind } from "@/components/vectors/MaritimeVectors";

export const OFFICIAL_THIRTEEN_SERVICES: Array<{
  code: string;
  title: string;
  detail: string;
}> = [
  {
    code: "01",
    title: "Loading & Discharging Supervision",
    detail: "General Cargo, Bulk Cargo, Petroleum, Chemical, Crude & Palm Oil",
  },
  {
    code: "02",
    title: "Pre-Shipment / Pre-Loading Inspection",
    detail: "Pre-shipment condition, packaging, marking & specification verification",
  },
  {
    code: "03",
    title: "Quantity Determination Services",
    detail: "Tally, Draught Survey, Bulk Volumetric Survey and Bunker",
  },
  {
    code: "04",
    title: "Quality Determination Services",
    detail: "Representative Sampling & Standardized Analysis",
  },
  {
    code: "05",
    title: "Cargo Damage / Loss Survey & Investigation",
    detail: "Independent root-cause assessment and loss quantification",
  },
  {
    code: "06",
    title: "Quality Control Services",
    detail: "End-to-end industrial & commodity QA/QC monitoring",
  },
  {
    code: "07",
    title: "On/Off Hire ROB Bunker & Condition Survey",
    detail: "Remaining On Board fuel & vessel condition certification at charter handover",
  },
  {
    code: "08",
    title: "Lashing & Towing Survey",
    detail: "Cargo securing, sea-fastening & towage readiness verification",
  },
  {
    code: "09",
    title: "Engine & Hull Survey / Inspection",
    detail: "Technical marine hull and machinery condition inspection",
  },
  {
    code: "10",
    title: "Hold / Tank / Container Cleanliness Survey",
    detail: "Cargo space fitness, cleanliness, and watertight integrity verification",
  },
  {
    code: "11",
    title: "Tank Calibration",
    detail: "Accurate volume table verification and storage/vessel tank calibration",
  },
  {
    code: "12",
    title: "Claim Handling Consultancy",
    detail: "Technical advisory for marine cargo claims and trade dispute resolution",
  },
  {
    code: "13",
    title: "Laboratory Analysis Service",
    detail: "Conducted with our Authorized Partnership Laboratory",
  },
];

export const OFFICIAL_LEGALS_LICENSES = [
  {
    title: "Company Deed of Establishment",
    detail: "By Notary Rita Permanasari, S.H. in Jakarta",
    reference: "Notarial Deed · Jakarta",
  },
  {
    title: "Ratification of Legal Entity",
    detail: "Issued by Minister of Law & Human Rights of Republic of Indonesia in Jakarta",
    reference: "Kemenkumham RI",
  },
  {
    title: "Company's Tax Identity Number (NPWP)",
    detail: "Issued by Directorate General of Taxation in Jakarta",
    reference: "43.874.883.2-003.000",
  },
  {
    title: "Taxable Enterprise Confirmation (PKP)",
    detail: "Issued by Directorate General of Taxation in Jakarta",
    reference: "Registered PKP",
  },
  {
    title: "Business Registration Number (NIB)",
    detail: "Issued by Minister of Investment / Head of BKPM in Jakarta",
    reference: "1210210052569",
  },
  {
    title: "Company's Operating License",
    detail: "Issued by Minister of Investment / Head of BKPM in Jakarta",
    reference: "12102100525690001",
  },
];

export const OFFICIAL_ACCREDITATIONS = [
  {
    body: "KAN",
    fullName: "Komite Akreditasi Nasional",
    code: "LSSM-072-IDN · 02900000LSSM072",
  },
  {
    body: "UKAS",
    fullName: "UKAS Management Systems",
    code: "5965 · Reg. Number 59Q24020",
  },
  {
    body: "IAF",
    fullName: "International Accreditation Forum",
    code: "Member of Multilateral Recognition Arrangement",
  },
];

export const FIELD_ACTIVITIES_SLOTS: Array<{
  id: string;
  title: string;
  category: string;
  vector: ServiceVectorKind;
  image: string;
}> = [
  { id: "act-draft", title: "Draft Survey", category: "Vessel Quantity", vector: "draft", image: "/images/activities/act-draft.webp" },
  { id: "act-loading", title: "Loading & Unloading Supervision", category: "Port Operations", vector: "supervision", image: "/images/activities/act-loading.webp" },
  { id: "act-bunker", title: "Bunker Survey", category: "Marine Fuel", vector: "bunker", image: "/images/activities/act-bunker.webp" },
  { id: "act-tally", title: "Tally Survey", category: "Cargo Count", vector: "tally", image: "/images/activities/act-tally.webp" },
  { id: "act-stuffing", title: "Stuffing & Unstuffing", category: "Container Ops", vector: "tally", image: "/images/activities/act-stuffing.webp" },
  { id: "act-project", title: "Project Cargo", category: "Heavy Lift & Lashing", vector: "lashing", image: "/images/activities/act-project.webp" },
  { id: "act-steel", title: "Steel Product Inspection", category: "Steel Coils & Pipes", vector: "steel", image: "/images/activities/act-steel.webp" },
  { id: "act-preloading", title: "Pre-Loading Survey", category: "Pre-Shipment QA", vector: "supervision", image: "/images/activities/act-preloading.webp" },
  { id: "act-coal", title: "Sampling of Coal", category: "Coal & Minerals", vector: "lab", image: "/images/activities/act-coal.webp" },
  { id: "act-agri", title: "Agriculture Product Inspection", category: "Agri Bulk Cargo", vector: "lab", image: "/images/activities/act-agri.webp" },
];

export const OFFICIAL_CLIENTS: string[] = [
  "Mediterranean Shipping Company (MSC)",
  "DSV Global Transport and Logistics",
  "Indomobil Prima Energi",
  "PT. Bloomindo Bumi Energi",
  "MacWorld Industries Limited",
  "Trusted Shipping Limited",
  "Viking Marine Services",
  "PT. UNIChemCandi Indonesia",
  "PT. Pelayaran Amasnusa Persada",
  "PT. Pelayaran Lestari Abadi Sakti",
  "PT. Krisvita Sandwipa Putra",
  "PT. Royal Sentra Energi",
  "PT. SHA Solo",
  "PT. Sentosa Laju Energy",
  "PT. Batara Elok Semesta Terpadu",
  "PT. Mest Indonesia",
  "PT. Pilar Lima Samudera",
  "PT. Worldbridge Indo Jaya",
  "PT. Merbaujaya Indahraya Group",
  "PT. Julong Logistic",
  "PT. Timurjaya Indomakmur",
  "Sultra Prima Lestari (SPL)",
  "PT. Henrison Inti Persada",
  "Medcopapua Hijau Selaras",
  "Damai Lintas Maritim",
  "PT. Ganda Parade Arthanami",
  "Bruhat",
  "PT. Kalimaya Transport Indonesia (KTI)",
  "PT. Multi Mas Chemindo",
  "PT. Mahakarya Jasa Utama Mandiri",
  "PT. Vissasa Parama Nati",
];

export const OFFICIAL_PARTNERSHIPS = [
  {
    name: "Admiral Testing Services (M) Sdn Bhd",
    role: "International Testing & Marine Survey Partner (Malaysia)",
  },
  {
    name: "Marine Cargo Bureau Far East",
    role: "Regional Marine Cargo & Inspection Partner (Far East)",
  },
];

export const OFFICIAL_OFFICES_AND_CONTACTS = {
  headOffice: {
    label: "Head Office (Jakarta)",
    address: "Graha MIR Lantai 6 Zona A1, Jl. Pemuda No. 9, Jakarta Timur 13220, Indonesia",
    phone: "+62-21-29368919",
  },
  operationSite: {
    label: "Operation Site (Gresik)",
    address: "Jl. Citandui No. 18, Kebomas, Gresik - Indonesia",
    phone: "+62-813-9963-5721",
  },
  whatsappNumbers: [
    "+62-817-5411-718",
    "+62-813-9963-5721",
    "+62-877-6314-3042",
    "+62-813-1911-7127",
  ],
  emails: [
    "marketing@neodinamikausaha.com",
    "haryono@neodinamikausaha.com",
    "bakti@neodinamikausaha.com",
    "jalifata@neodinamikausaha.com",
    "taufik@neodinamikausaha.com",
  ],
};
