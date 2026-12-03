import crypto from "crypto";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/security/password";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@neodinamikausaha.com").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMe!NDU2026#Secure";

  const admin = await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "System Administrator",
      passwordHash: hashPassword(adminPassword),
      role: "SUPER_ADMIN",
      isActive: true,
    },
  });

  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      companyName: "PT. Neo Dinamika Usaha",
      tagline: "Accurate, Independent, and Timely Results",
      heroTitle: "Independent Surveyor You Can Rely On",
      heroSubtitle:
        "PT. Neo Dinamika Usaha provides independent marine & cargo inspection, technical consulting, and laboratory analysis services with certified expertise across all Indonesian ports.",
      aboutTitle: "Independent Inspection, Consulting & Laboratory Analysis",
      aboutSummary:
        "PT. Neo Dinamika Usaha is an independent surveyor company engaged in inspection, consulting, and laboratory analysis services. Committed to delivering the best service to clients, we employ experienced experts with certified expertise across diverse inspection types to ensure reliable commercial assurance.",
      officeAddress:
        "Graha MIR Lantai 6 Zona A1, Jl. Pemuda No. 9, Jakarta Timur 13220, Indonesia",
      officePhone: "+62-21-29368919",
      whatsappPrimary: "+62-817-5411-718",
      whatsappSecondary: "+62-813-9963-5721",
      emailMarketing: "marketing@neodinamikausaha.com",
      emailOperations: "jalifata@neodinamikausaha.com",
      announcementEnabled: true,
      announcementText:
        "Fast Response & 24/7 Support Across All Indonesian Ports",
      careersEnabled: true,
      maintenanceMode: false,
      updatedById: admin.id,
    },
  });

  const sampleJobs = [
    {
      slug: "senior-marine-draft-surveyor",
      title: "Senior Marine Draft & Cargo Surveyor",
      department: "Marine Operations",
      location: "Jakarta (Tanjung Priok) & Nationwide Port Deployment",
      employmentType: "FULL_TIME" as const,
      experienceLevel: "3–5 Years",
      salaryRange: "Competitive + Field Allowance",
      summary:
        "Lead independent marine draft surveys, vessel tank/hold inspections, and bulk cargo quantity determination across Indonesian commercial ports.",
      responsibilities: [
        "Execute initial and final draft surveys on bulk carriers, barges, and mother vessels according to UNECE international standards.",
        "Supervise loading and discharging operations to ensure cargo integrity and prevent shortage claims.",
        "Prepare accurate, auditable survey reports and certificates within agreed SLA timelines.",
        "Coordinate closely with vessel masters, port authorities, ship agents, and client representatives.",
      ],
      requirements: [
        "Diploma/Bachelor's degree in Maritime Studies, Naval Architecture, Marine Engineering, or relevant field.",
        "Minimum 3 years hands-on experience as a Marine Draft / Cargo Surveyor.",
        "Strong command of hydrostatic tables, trim/list corrections, and density measurements.",
        "Willing to work flexible hours and deploy to ports across Indonesia on short notice.",
      ],
      benefits: [
        "Competitive base salary + vessel attendance & offshore allowances",
        "BPJS Kesehatan & Ketenagakerjaan + field safety PPE kit",
        "Professional marine surveyor certification sponsorship",
      ],
      status: "PUBLISHED" as const,
    },
    {
      slug: "lashing-and-steel-product-inspector",
      title: "Lashing & Steel Product Inspector",
      department: "Industrial & Cargo Inspection",
      location: "Cilegon / Gresik / Jakarta",
      employmentType: "FULL_TIME" as const,
      experienceLevel: "2–4 Years",
      salaryRange: "Negotiable + Project Incentive",
      summary:
        "Perform pre-loading steel quality checks, cargo securing/lashing evaluations, and stowage supervision for heavy industrial shipments.",
      responsibilities: [
        "Inspect steel coils, plates, billets, and structural steel for surface condition, dimensions, and packaging compliance.",
        "Evaluate lashing, dunnage, welding, and securing arrangements onboard vessels per IMO CSS Code.",
        "Document photographic evidence and issue detailed pre-loading and lashing certificates.",
      ],
      requirements: [
        "Bachelor's degree in Metallurgical, Mechanical, Industrial, or Marine Engineering.",
        "Experience in steel inspection, project cargo, or marine warranty/lashing surveys.",
        "Familiar with IMO Code of Safe Practice for Cargo Stowage and Securing (CSS Code).",
      ],
      benefits: [
        "Technical certification upskilling & career progression",
        "Health coverage & operational travel allowance",
      ],
      status: "PUBLISHED" as const,
    },
    {
      slug: "marine-bunker-surveyor",
      title: "Marine Bunker Surveyor",
      department: "Marine Operations",
      location: "Batam / Merak / Balikpapan",
      employmentType: "CONTRACT" as const,
      experienceLevel: "2+ Years",
      salaryRange: "Competitive + Night/Port Allowance",
      summary:
        "Conduct independent bunker quantity surveys (BQS) and representative fuel oil sampling in compliance with ISO 8217 and SS 600 standards.",
      responsibilities: [
        "Measure bunker barge and receiving vessel tanks before and after delivery.",
        "Verify temperature, density, water-cut, and continuous drip sampling integrity.",
        "Identify discrepancies and issue formal Letters of Protest when needed.",
      ],
      requirements: [
        "Minimum 2 years experience in Bunker Quantity Survey (BQS) or petroleum gauging.",
        "Understanding of ASTM tables, ISO 8217 fuel standards, and bunker custody transfer protocols.",
        "High integrity, detail-oriented, and physically fit for marine boarding.",
      ],
      benefits: [
        "Performance-based assignment bonus",
        "Full safety gear & marine insurance coverage",
      ],
      status: "PUBLISHED" as const,
    },
    {
      slug: "laboratory-analyst-coal-mineral",
      title: "Laboratory Analyst (Coal & Minerals)",
      department: "Laboratory Analysis",
      location: "Jakarta Timur / Kalimantan",
      employmentType: "FULL_TIME" as const,
      experienceLevel: "1–3 Years",
      salaryRange: "Competitive",
      summary:
        "Perform standardized sample preparation and laboratory chemical/physical analysis supporting independent commodity certification.",
      responsibilities: [
        "Conduct proximate/ultimate coal analysis, moisture testing, and mineral assaying per ASTM/ISO methods.",
        "Maintain laboratory instrument calibration, QA/QC logs, and HSE compliance.",
        "Compile verified analytical certificates for technical review.",
      ],
      requirements: [
        "Diploma/Bachelor's degree in Chemistry, Chemical Engineering, or Analytical Chemistry.",
        "Familiarity with ISO/IEC 17025 laboratory quality management systems.",
        "Strong analytical precision and documentation discipline.",
      ],
      benefits: [
        "Structured lab career path & ISO 17025 training",
        "Comprehensive health benefits",
      ],
      status: "PUBLISHED" as const,
    },
  ];

  for (const job of sampleJobs) {
    await prisma.jobPosting.upsert({
      where: { slug: job.slug },
      update: {},
      create: {
        ...job,
        createdById: admin.id,
      },
    });
  }

  const inquiryCount = await prisma.surveyInquiry.count();
  if (inquiryCount === 0) {
    await prisma.surveyInquiry.create({
      data: {
        companyName: "PT Nusantara Maritime Logistics",
        contactName: "Budi Santoso",
        email: "ops@nusantaralogistics.example.com",
        phone: "+62 812-3456-7890",
        serviceType: "Marine Draft Survey",
        portLocation: "Tanjung Priok, Jakarta",
        vesselName: "MV Pacific Horizon",
        estimatedDate: "2026-12-10",
        message: "Requesting initial and final draft survey for 42,000 MT bulk cargo discharge.",
        status: "NEW",
      },
    });
  }

  const sampleCerts = [
    {
      certificateNo: "NDU-2026-DS-0842",
      serviceType: "Marine Draft Survey",
      vesselOrBatch: "MV Nusantara Carrier",
      commodity: "Thermal Coal (48,500 MT)",
      portLocation: "Samarinda Anchorage, East Kalimantan",
      issuedDate: "2026-11-18",
      status: "VALID" as const,
    },
    {
      certificateNo: "NDU-2026-BQ-0319",
      serviceType: "Marine Bunker Survey",
      vesselOrBatch: "MT Pacific Voyager",
      commodity: "VLSFO Marine Fuel (1,250 MT)",
      portLocation: "Tanjung Priok, Jakarta",
      issuedDate: "2026-11-22",
      status: "VALID" as const,
    },
    {
      certificateNo: "NDU-2026-LS-0514",
      serviceType: "Lashing & Securing Survey",
      vesselOrBatch: "MV Jaya Industrial",
      commodity: "Hot Rolled Steel Coils (14,200 MT)",
      portLocation: "Cigading Port, Cilegon",
      issuedDate: "2026-11-26",
      status: "VALID" as const,
    },
  ];

  for (const cert of sampleCerts) {
    await prisma.surveyCertificate.upsert({
      where: { certificateNo: cert.certificateNo },
      update: {},
      create: {
        ...cert,
        createdById: admin.id,
      },
    });
  }

  const knowledgeCount = await prisma.aiKnowledgeEntry.count();
  if (knowledgeCount === 0) {
    await prisma.aiKnowledgeEntry.createMany({
      data: [
        {
          title: "Dokumen Persiapan Survei Ekspor–Impor (L/C & Bill of Lading)",
          category: "Export-Import",
          keywords: [
            "dokumen",
            "syarat",
            "berkas",
            "bill of lading",
            "b/l",
            "packing list",
            "shipping instruction",
            "documents",
            "requirements",
            "prepare",
          ],
          answerId:
            "**Dokumen yang Umumnya Disiapkan Klien Sebelum Survei:**\n• *Shipping Instruction (SI)* / *Nomination Letter* resmi penunjukan surveyor.\n• *Vessel Particulars* & jadwal *ETA/ETB* kapal di pelabuhan.\n• *Cargo Manifest / Packing List* atau spesifikasi komoditas (untuk *steel*, *coal*, atau kontainer).\n• Untuk *Draft Survey*, kapal menyiapkan *Hydrostatic Tables* & *Sounding Tables* di atas kapal.",
          answerEn:
            "**Documents Typically Needed Before Survey Mobilization:**\n• Official *Nomination Letter* / *Shipping Instruction (SI)*.\n• *Vessel Particulars* and estimated *ETA/ETB* at the port.\n• *Cargo Manifest / Packing List* or commodity specification (steel, coal, bunker, or container).\n• For *Draft Surveys*, the vessel provides certified *Hydrostatic & Sounding Tables* onboard.",
          isActive: true,
          createdById: admin.id,
        },
        {
          title: "Estimasi Waktu Terbit Laporan & Sertifikat Survei",
          category: "Operations SLA",
          keywords: [
            "berapa lama",
            "estimasi waktu",
            "lama proses",
            "kapan keluar",
            "turnaround",
            "sla",
            "how long",
            "lead time",
            "report delivery",
          ],
          answerId:
            "**Estimasi Waktu Penerbitan Laporan & Sertifikat:**\n• **Preliminary / Daily Report:** Dikirim berkala setiap hari selama operasional bongkar muat berlangsung.\n• **Final Survey Report & Official Certificate:** Umumnya diterbitkan dalam **1–3 hari kerja** setelah *final survey* selesai (untuk analisis laboratorium komoditas tertentu mengikuti metode pengujian ASTM/ISO terkait).",
          answerEn:
            "**Report & Certificate Turnaround Time:**\n• **Preliminary / Daily Updates:** Issued progressively throughout vessel loading/discharging.\n• **Final Survey Report & Official Certificate:** Typically issued within **1–3 business days** after final survey completion (laboratory testing timelines depend on the required ASTM/ISO analytical suite).",
          isActive: true,
          createdById: admin.id,
        },
      ],
    });
  }

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      actorEmail: admin.email,
      action: "SYSTEM_SEED",
      resourceType: "DATABASE",
      resourceId: crypto.randomUUID(),
      metadata: { message: "Initial database seed completed" },
    },
  });

  console.log(`Seed complete. Admin account ready: ${admin.email}`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
