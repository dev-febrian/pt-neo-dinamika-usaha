export interface ArticleNumberedItem {
  title: string;
  body: string;
}

export interface ArticleSection {
  heading?: string;
  paragraphs?: string[];
  items?: ArticleNumberedItem[];
}

export interface BlogArticle {
  id: string;
  slug: string;
  category: string;
  publishedAt: string; // ISO YYYY-MM-DD
  readTimeMinutes: number;
  author: string;
  coverImage: string;
  status: "PUBLISHED" | "DRAFT";
  featured: boolean;
  title: {
    id: string;
    en: string;
  };
  excerpt: {
    id: string;
    en: string;
  };
  content: {
    id: ArticleSection[];
    en: ArticleSection[];
  };
}

export const ARTICLE_CATEGORY_PRESETS = [
  "Marine Surveyor",
  "Lashing Surveyor",
  "Cargo & Steel Inspection",
  "Company Information",
  "Maritime Standards",
] as const;

export const ARTICLE_COVER_PRESETS: Array<{ label: string; src: string }> = [
  { label: "Steel Product Inspection", src: "/images/services/07-steel-product-inspection.webp" },
  { label: "Project Cargo & Lashing", src: "/images/services/06-project-cargo-lashing.webp" },
  { label: "Loading & Unloading Supervision", src: "/images/services/03-loading-unloading-supervision.webp" },
  { label: "Marine Bunker Survey", src: "/images/services/02-marine-bunker-survey.webp" },
  { label: "Marine Draft Survey", src: "/images/services/01-marine-draft-survey.webp" },
  { label: "Marine Tally Survey", src: "/images/services/04-marine-tally-survey.webp" },
  { label: "Stuffing & Unstuffing", src: "/images/services/05-stuffing-unstuffing-survey.webp" },
  { label: "Pre-Loading Survey", src: "/images/services/08-pre-loading-survey.webp" },
  { label: "Coal & Mineral Sampling", src: "/images/services/09-coal-mineral-sampling.webp" },
  { label: "Agricultural Inspection", src: "/images/services/10-agricultural-inspection.webp" },
];

export const DEFAULT_BLOG_ARTICLES: BlogArticle[] = [
  {
    id: "art-steel-product-inspection",
    slug: "steel-product-inspection-menjaga-kualitas-dan-keamanan",
    category: "Lashing Surveyor",
    publishedAt: "2024-01-27",
    readTimeMinutes: 5,
    author: "Tim Teknis PT. Neo Dinamika Usaha",
    coverImage: "/images/services/07-steel-product-inspection.webp",
    status: "PUBLISHED",
    featured: true,
    title: {
      id: "Steel Product Inspection: Menjaga Kualitas dan Keamanan",
      en: "Steel Product Inspection: Safeguarding Quality and Safety",
    },
    excerpt: {
      id: "Produk baja memainkan peran sentral dalam berbagai industri, dari konstruksi hingga manufaktur. Pelajari 11 tahapan kunci pemeriksaan produk baja dari bahan baku hingga pengiriman akhir.",
      en: "Steel products play a central role across construction and manufacturing industries. Explore the 11 critical stages of steel product inspection from raw material verification to final shipment.",
    },
    content: {
      id: [
        {
          paragraphs: [
            "Produk baja memainkan peran sentral dalam berbagai industri, dari konstruksi hingga manufaktur. Namun, untuk memastikan keandalan dan keamanan produk baja, pemeriksaan secara menyeluruh menjadi kunci. Proses pemeriksaan produk baja melibatkan berbagai tahap, dimulai dari bahan baku hingga produk jadi. Dalam artikel ini, kita akan menjelajahi pentingnya pemeriksaan produk baja dan tahapan yang terlibat.",
          ],
        },
        {
          heading: "Tahapan Utama Pemeriksaan Produk Baja",
          items: [
            {
              title: "Pemeriksaan Bahan Baku: Memastikan Kualitas Awal",
              body: "Sebelum memasuki tahap produksi, bahan baku seperti billet atau gulungan baja diperiksa untuk memastikan kualitasnya. Komposisi kimia dan sifat mekanis bahan harus sesuai dengan spesifikasi yang ditetapkan.",
            },
            {
              title: "Pemeriksaan Dimensi: Menjaga Ketepatan Ukuran",
              body: "Ukuran yang tepat adalah kunci dalam produk baja. Dimensi produk harus sesuai dengan toleransi yang ditentukan dan memenuhi standar industri untuk menjaga kualitas.",
            },
            {
              title: "Pemeriksaan Visual: Menemukan Ketidaksempurnaan Permukaan",
              body: "Pemeriksaan visual dilakukan untuk menemukan cacat seperti retak, goresan, atau ketidaksempurnaan lainnya pada permukaan baja. Konsistensi warna, tekstur, dan penyelesaian juga menjadi fokus.",
            },
            {
              title: "Pengujian Sifat Mekanis: Menjamin Kinerja",
              body: "Pengujian sifat mekanis seperti kekuatan tarik, kekuatan luluh, pemanjangan, kekerasan, dan ketahanan terhadap dampak dilakukan untuk memastikan produk memenuhi kriteria kinerja yang ditetapkan.",
            },
            {
              title: "Pengujian Non-Destructive (NDT): Menemukan Cacat Tanpa Merusak",
              body: "Metode seperti pengujian ultrasonik, pengujian partikel magnetik, atau pengujian radiografik digunakan untuk mendeteksi cacat internal tanpa merusak produk baja.",
            },
            {
              title: "Pemeriksaan Las: Menjaga Kualitas Sambungan",
              body: "Jika produk baja melibatkan pengelasan, pemeriksaan dilakukan pada sambungan las untuk memastikan kualitas, integritas, dan kepatuhan pada prosedur pengelasan.",
            },
            {
              title: "Pemeriksaan Pelapisan: Melindungi dari Korosi",
              body: "Jika produk memiliki lapisan pelindung, pemeriksaan dilakukan untuk memastikan ketebalan, daya lekat, dan keseragaman pelapisan, serta memastikan perlindungan terhadap korosi.",
            },
            {
              title: "Pemeriksaan Kemasan: Memastikan Keamanan Selama Pengiriman",
              body: "Kemasan produk baja diperiksa untuk memastikan perlindungan yang memadai selama pengangkutan dan penyimpanan. Labeling dan dokumentasi juga diperiksa untuk ketepatan dan kepatuhan.",
            },
            {
              title: "Tinjauan Dokumentasi: Menyelidiki Riwayat Produk",
              body: "Semua dokumen terkait, termasuk sertifikat material dan laporan pengujian, direview untuk memastikan ketepatan dan kepatuhan.",
            },
            {
              title: "Kepatuhan dengan Standar dan Regulasi: Memenuhi Persyaratan Industri",
              body: "Pastikan produk baja mematuhi standar industri, regulasi, dan spesifikasi pelanggan yang ditetapkan.",
            },
            {
              title: "Pemeriksaan Akhir: Memastikan Kualitas Sebelum Pengiriman",
              body: "Pemeriksaan terakhir dilakukan sebelum pengiriman untuk memastikan bahwa produk baja memenuhi semua persyaratan kualitas dan keamanan.",
            },
          ],
        },
        {
          heading: "Penutup",
          paragraphs: [
            "Pemeriksaan produk baja bukan hanya tentang menjaga kualitas, tetapi juga tentang memastikan keamanan dan kepatuhan. Dengan melakukan pemeriksaan secara teratur dan menyeluruh, kita dapat mencegah cacat, meningkatkan kualitas produk, dan meningkatkan efisiensi rantai pasok secara keseluruhan.",
          ],
        },
      ],
      en: [
        {
          paragraphs: [
            "Steel products play a central role across industries ranging from construction to heavy manufacturing. To guarantee reliability and structural safety, comprehensive inspection is essential. The steel inspection process spans multiple checkpoints from raw materials through finished goods ready for shipment.",
          ],
        },
        {
          heading: "11 Key Stages of Steel Product Inspection",
          items: [
            {
              title: "Raw Material Inspection: Ensuring Initial Quality",
              body: "Before production begins, raw materials such as billets or steel coils are inspected to confirm that their chemical composition and mechanical properties match established specifications.",
            },
            {
              title: "Dimensional Inspection: Maintaining Measurement Precision",
              body: "Accurate sizing is vital in steel fabrication. Product dimensions must fall within defined tolerances and comply with recognized industry standards.",
            },
            {
              title: "Visual Inspection: Identifying Surface Imperfections",
              body: "Thorough visual checks uncover defects such as cracks, scratches, rust, or surface irregularities, while verifying consistency in finish, texture, and appearance.",
            },
            {
              title: "Mechanical Property Testing: Verifying Performance",
              body: "Mechanical evaluations—including tensile strength, yield strength, elongation, hardness, and impact resistance—confirm that the steel meets operational performance criteria.",
            },
            {
              title: "Non-Destructive Testing (NDT): Detecting Internal Flaws Safely",
              body: "Techniques such as ultrasonic testing, magnetic particle inspection, and radiographic testing detect hidden internal defects without damaging the steel product.",
            },
            {
              title: "Weld Inspection: Ensuring Joint Integrity",
              body: "Whenever welding is involved, weld joints are thoroughly inspected for structural integrity, quality, and adherence to certified welding procedures.",
            },
            {
              title: "Coating Inspection: Guarding Against Corrosion",
              body: "Protective coatings are checked for uniform thickness, adhesion strength, and coverage to ensure dependable long-term resistance against corrosion.",
            },
            {
              title: "Packaging Inspection: Protecting Goods in Transit",
              body: "Packaging is examined to verify adequate physical protection during handling, storage, and maritime transport, alongside accurate labeling and shipping marks.",
            },
            {
              title: "Documentation Review: Tracing Product History",
              body: "All supporting records—including mill test certificates and laboratory inspection reports—are audited for completeness, accuracy, and traceability.",
            },
            {
              title: "Standards & Regulatory Compliance",
              body: "Verification confirms that every steel batch adheres to national and international standards, trade regulations, and contractual buyer specifications.",
            },
            {
              title: "Final Pre-Shipment Inspection",
              body: "A final release inspection is executed prior to dispatch to confirm that all steel products meet every quality, quantity, and safety requirement.",
            },
          ],
        },
        {
          heading: "Conclusion",
          paragraphs: [
            "Steel product inspection is not solely about maintaining quality—it safeguards safety and regulatory compliance. Through regular and rigorous inspection, stakeholders prevent defects, elevate product reliability, and strengthen overall supply chain efficiency.",
          ],
        },
      ],
    },
  },
  {
    id: "art-surveyor-lashing",
    slug: "surveyor-lashing-ensuring-safe-and-secure-cargo-handling",
    category: "Marine Surveyor",
    publishedAt: "2024-01-23",
    readTimeMinutes: 4,
    author: "Tim Teknis PT. Neo Dinamika Usaha",
    coverImage: "/images/services/06-project-cargo-lashing.webp",
    status: "PUBLISHED",
    featured: false,
    title: {
      id: "Surveyor Lashing: Ensuring Safe and Secure Cargo Handling",
      en: "Surveyor Lashing: Ensuring Safe and Secure Cargo Handling",
    },
    excerpt: {
      id: "Keamanan pengangkutan muatan laut sangat bergantung pada pengikatan yang tepat. Simak mengapa surveyor lashing vital bagi keamanan kargo, kepatuhan regulasi, dan efisiensi operasional.",
      en: "Safe maritime cargo transport depends heavily on proper securing methods. Learn why lashing surveyors are vital for cargo safety, regulatory compliance, and operational efficiency.",
    },
    content: {
      id: [
        {
          paragraphs: [
            "Pentingnya keamanan dalam pengangkutan muatan tidak dapat dipandang sebelah mata. Salah satu aspek penting dalam proses ini adalah surveyor lashing, di mana ahli pengawas memainkan peran vital untuk memastikan bahwa muatan terikat secara aman dan kuat selama perjalanan laut.",
          ],
        },
        {
          heading: "Mengapa Surveyor Lashing Penting?",
          items: [
            {
              title: "Keamanan Muatan",
              body: "Surveyor lashing bertujuan untuk memastikan bahwa muatan yang diangkut aman dan tidak mengalami kerusakan selama perjalanan. Dengan menggunakan teknik dan material lashing yang tepat, surveyor dapat mengurangi risiko kerugian atau kerusakan pada muatan.",
            },
            {
              title: "Kepatuhan Terhadap Regulasi",
              body: "Industri maritim memiliki regulasi ketat terkait pengikatan dan pengamanan muatan. Surveyor lashing memastikan bahwa prosedur-prosedur ini diikuti dengan benar, membantu kapal dan perusahaan pelayaran mematuhi standar keamanan yang ditetapkan.",
            },
            {
              title: "Efisiensi Operasional",
              body: "Proses lashing yang baik dapat meningkatkan efisiensi operasional. Dengan memastikan bahwa muatan terikat dengan aman dan sesuai, waktu yang dibutuhkan untuk pemuatan dan pembongkaran dapat diminimalkan, meningkatkan produktivitas dan keefisienan keseluruhan.",
            },
          ],
        },
        {
          heading: "Peran Utama Surveyor Lashing",
          items: [
            {
              title: "Pemilihan Material yang Tepat",
              body: "Surveyor lashing bertanggung jawab untuk memilih material pengikat yang sesuai dengan karakteristik muatan. Ini termasuk mempertimbangkan berat, bentuk, dan kebutuhan khusus muatan yang diangkut.",
            },
            {
              title: "Pengawasan Selama Proses Pemuatan dan Pembongkaran",
              body: "Surveyor lashing harus hadir selama proses pemuatan dan pembongkaran untuk memastikan bahwa muatan dikendalikan dengan benar. Mereka dapat memberikan petunjuk langsung kepada pekerja di lapangan untuk memastikan keamanan dan kepatuhan.",
            },
            {
              title: "Pemeriksaan Rutin dan Pengujian Keteguhan",
              body: "Sebelum keberangkatan dan selama perjalanan, surveyor lashing melaksanakan pemeriksaan rutin dan pengujian keteguhan untuk memastikan bahwa ikatan tetap kuat dan tahan terhadap guncangan, getaran, dan kondisi laut lainnya.",
            },
          ],
        },
        {
          heading: "Penutup",
          paragraphs: [
            "Surveyor lashing memainkan peran sentral dalam memastikan keamanan dan kepatuhan dalam pengangkutan muatan laut. Dengan memahami pentingnya peran mereka, perusahaan pelayaran dan kapal dapat meningkatkan efisiensi operasional dan mengurangi risiko kerugian.",
            "Melibatkan surveyor lashing yang kompeten membantu memastikan kepatuhan regulasi sekaligus memberikan kepastian bahwa muatan dapat mencapai pelabuhan tujuan dengan aman dan tanpa kerusakan.",
          ],
        },
      ],
      en: [
        {
          paragraphs: [
            "Safety in maritime cargo transportation can never be overlooked. A cornerstone of secure sea transit is the lashing surveyor—a specialized technical inspector responsible for verifying that cargo is properly fastened and secured throughout its voyage.",
          ],
        },
        {
          heading: "Why Is a Lashing Surveyor Essential?",
          items: [
            {
              title: "Cargo Safety",
              body: "Lashing surveyors ensure that cargo remains stable and undamaged throughout transit. By specifying proper securing techniques and materials, they substantially minimize the risk of shifting, loss, or physical damage.",
            },
            {
              title: "Regulatory Compliance",
              body: "The maritime sector enforces strict cargo-securing codes. Lashing surveyors confirm that all securing procedures follow mandatory maritime safety regulations, keeping vessels and shipping operators compliant.",
            },
            {
              title: "Operational Efficiency",
              body: "Well-engineered lashing streamlines port operations. Properly planned securing shortens loading and discharging turnaround times while boosting overall productivity.",
            },
          ],
        },
        {
          heading: "Core Responsibilities of a Lashing Surveyor",
          items: [
            {
              title: "Selecting Appropriate Securing Materials",
              body: "Surveyors evaluate cargo weight, geometry, center of gravity, and special handling requirements to recommend suitable chains, wire ropes, turnbuckles, and dunnage.",
            },
            {
              title: "On-Site Supervision During Loading & Discharging",
              body: "Present throughout cargo operations, lashing surveyors guide stevedores and field teams directly to maintain strict safety discipline and securing accuracy.",
            },
            {
              title: "Routine Inspection & Tension Verification",
              body: "Prior to sailing, surveyors inspect every securing point and verify lashing tension so restraints withstand vessel rolling, pitching, vibration, and heavy weather at sea.",
            },
          ],
        },
        {
          heading: "Closing",
          paragraphs: [
            "Lashing surveyors play a pivotal role in safeguarding maritime cargo transport and regulatory adherence. Recognizing their contribution enables vessel operators and cargo owners to elevate operational efficiency while mitigating costly transit losses.",
          ],
        },
      ],
    },
  },
  {
    id: "art-loading-unloading-supervision",
    slug: "pengawasan-loading-unloading-menjaga-integritas-selama-proses-bongkar-muat",
    category: "Lashing Surveyor",
    publishedAt: "2024-01-22",
    readTimeMinutes: 4,
    author: "Tim Teknis PT. Neo Dinamika Usaha",
    coverImage: "/images/services/03-loading-unloading-supervision.webp",
    status: "PUBLISHED",
    featured: false,
    title: {
      id: "Pengawasan Loading & Unloading: Menjaga Integritas Selama Proses Bongkar Muat",
      en: "Loading & Unloading Supervision: Preserving Cargo Integrity Throughout Handling",
    },
    excerpt: {
      id: "Proses loading dan unloading merupakan tahap kritis rantai pasok. Pahami 6 peran pengawasan bongkar muat dalam menjaga kuantitas, kualitas, keamanan, dan transparansi barang.",
      en: "Loading and unloading represent critical links in the supply chain. Discover the 6 core roles of handling supervision in protecting cargo quantity, quality, safety, and transparency.",
    },
    content: {
      id: [
        {
          paragraphs: [
            "Proses loading (pengisian) dan unloading (pembongkaran) merupakan tahap penting dalam kegiatan pengangkutan barang, baik melalui jalur laut, darat, maupun udara. Untuk memastikan bahwa barang dikirimkan dengan aman dan sesuai dengan standar yang ditetapkan, pengawasan loading & unloading menjadi suatu keharusan. Artikel ini akan membahas peran kritis dari layanan pengawasan loading & unloading dalam menjaga integritas dan kualitas barang selama proses bongkar muat.",
          ],
        },
        {
          heading: "Enam Peran Kritis Pengawasan Loading & Unloading",
          items: [
            {
              title: "Pentingnya Pengawasan Loading & Unloading",
              body: "Pengawasan loading & unloading memiliki peran sentral dalam memastikan bahwa barang tidak hanya tiba di lokasi tujuan dengan selamat, tetapi juga dalam kondisi yang baik. Dengan adanya pengawasan, risiko kerusakan, kehilangan, atau penyimpangan dari ketentuan kontrak dapat diminimalkan.",
            },
            {
              title: "Ketelitian dalam Pencatatan dan Pengukuran",
              body: "Supervisor loading & unloading bertanggung jawab untuk mencatat dan mengukur barang dengan teliti. Hal ini termasuk jumlah, berat, dimensi, dan kondisi barang. Dengan catatan yang akurat, perusahaan dapat memantau setiap tahap pengiriman dan memiliki dasar untuk menyelesaikan sengketa yang mungkin timbul.",
            },
            {
              title: "Pengendalian Kualitas Barang",
              body: "Proses pengawasan tidak hanya terfokus pada kuantitas tetapi juga pada kualitas barang. Supervisor harus memastikan bahwa barang tidak rusak selama proses loading & unloading. Jika terdapat kerusakan atau cacat, hal ini harus segera dicatat dan dilaporkan agar dapat diambil tindakan perbaikan yang sesuai.",
            },
            {
              title: "Kepatuhan Terhadap Prosedur Keamanan",
              body: "Pengawasan loading & unloading juga melibatkan memastikan bahwa prosedur keamanan diikuti dengan ketat. Hal ini termasuk penggunaan peralatan yang tepat, pencegahan kecelakaan kerja, dan kepatuhan terhadap regulasi keamanan yang berlaku.",
            },
            {
              title: "Transparansi dan Komunikasi yang Efektif",
              body: "Supervisor loading & unloading berperan sebagai penghubung antara pihak-pihak yang terlibat dalam proses pengangkutan. Komunikasi yang efektif antara supervisor, pihak pengirim, dan penerima sangat penting untuk memastikan bahwa semua pihak memiliki pemahaman yang jelas tentang status dan kondisi barang.",
            },
            {
              title: "Pencegahan Kecurangan dan Pencurian",
              body: "Pengawasan juga berfungsi sebagai langkah pencegahan terhadap kecurangan dan pencurian. Dengan adanya pengawasan yang ketat, risiko kehilangan barang atau tindakan tidak etis dapat diminimalkan, menciptakan lingkungan yang lebih aman dan terpercaya.",
            },
          ],
        },
        {
          heading: "Kesimpulan",
          paragraphs: [
            "Pengawasan loading & unloading merupakan bagian integral dari rantai pasokan modern. Dengan memberikan perhatian khusus pada setiap tahap proses bongkar muat, perusahaan dapat memastikan bahwa barang tiba dengan aman, dalam kondisi yang baik, dan sesuai dengan ketentuan kontrak. Pengawasan yang cermat tidak hanya melibatkan aspek kuantitatif tetapi juga kualitatif, menjadikannya langkah kritis dalam menjaga integritas dan keamanan selama proses pengiriman barang.",
          ],
        },
      ],
      en: [
        {
          paragraphs: [
            "Loading and unloading operations represent pivotal checkpoints across sea, land, and air freight transport. Ensuring cargo is handled safely and in strict conformity with contractual standards makes independent supervision indispensable.",
          ],
        },
        {
          heading: "Six Critical Pillars of Loading & Unloading Supervision",
          items: [
            {
              title: "Safeguarding Cargo Arrival Condition",
              body: "Supervision ensures goods arrive not only on schedule, but also intact and compliant. Active oversight minimizes damage, shortage, and deviations from contract terms.",
            },
            {
              title: "Rigorous Tallying & Measurement",
              body: "Supervisors meticulously verify piece counts, weights, dimensions, and physical condition—creating authoritative records that track every movement and protect parties against disputes.",
            },
            {
              title: "Continuous Quality Control",
              body: "Oversight addresses both quantity and physical quality. Any defect, moisture exposure, or handling damage is documented and reported immediately so corrective measures can be taken without delay.",
            },
            {
              title: "Strict Safety Compliance",
              body: "Supervisors verify proper lifting gear usage, safe rigging practices, workplace accident prevention, and adherence to port safety regulations.",
            },
            {
              title: "Transparent Stakeholder Communication",
              body: "Acting as an impartial liaison between shippers, vessel crews, terminal operators, and receivers, supervisors keep every party aligned on live cargo status and condition.",
            },
            {
              title: "Fraud & Pilferage Prevention",
              body: "Continuous independent presence deters unauthorized tampering, miscounts, and pilferage—fostering a secure and trustworthy port transfer environment.",
            },
          ],
        },
        {
          heading: "Conclusion",
          paragraphs: [
            "Loading and unloading supervision is an integral component of modern logistics. Combining quantitative precision with qualitative inspection protects commercial integrity across every phase of cargo transfer.",
          ],
        },
      ],
    },
  },
  {
    id: "art-bunker-survey",
    slug: "pentingnya-bunker-survey-dalam-pengoperasian-kapal",
    category: "Marine Surveyor",
    publishedAt: "2024-01-22",
    readTimeMinutes: 4,
    author: "Tim Teknis PT. Neo Dinamika Usaha",
    coverImage: "/images/services/02-marine-bunker-survey.webp",
    status: "PUBLISHED",
    featured: false,
    title: {
      id: "Pentingnya Bunker Survey dalam Pengoperasian Kapal",
      en: "The Importance of Bunker Survey in Vessel Operations",
    },
    excerpt: {
      id: "Bunker survey memastikan ketepatan volume, kualitas bahan bakar, manajemen persediaan, kepatuhan regulasi lingkungan, serta pencegahan ketidaksesuaian selama pengisian bahan bakar kapal.",
      en: "Bunker surveys ensure fuel measurement accuracy, marine fuel quality verification, inventory control, environmental compliance, and dispute prevention during vessel refueling.",
    },
    content: {
      id: [
        {
          paragraphs: [
            "Bunker survey merupakan salah satu aspek kritis dalam pengoperasian kapal. Prosedur ini dilakukan untuk memastikan bahwa kapal memiliki cukup pasokan bahan bakar, atau bunker, yang diperlukan untuk menjalankan mesin dan sistem lainnya selama pelayaran. Bunker survey melibatkan pengukuran, pemantauan, dan dokumentasi akurat terkait persediaan bahan bakar kapal. Artikel ini akan membahas pentingnya bunker survey dalam keberhasilan pengoperasian kapal.",
          ],
        },
        {
          heading: "Lima Manfaat Utama Bunker Survey",
          items: [
            {
              title: "Ketepatan Pengukuran Bunker",
              body: "Bunker survey membantu memastikan ketepatan pengukuran jumlah bahan bakar yang dimuat atau digunakan oleh kapal. Dengan melakukan survey secara teratur, operator kapal dapat memantau konsumsi bahan bakar dan mendeteksi adanya ketidaksesuaian atau kebocoran yang dapat mengakibatkan kerugian finansial dan lingkungan.",
            },
            {
              title: "Pemantauan Kualitas Bahan Bakar",
              body: "Selain kuantitas, kualitas bahan bakar juga merupakan aspek krusial dalam pengoperasian kapal. Bunker survey mencakup pengawasan terhadap parameter kualitas seperti kepadatan, kelembaban, dan kandungan sulfur. Pemantauan ini penting untuk memastikan bahwa bahan bakar yang digunakan sesuai dengan standar internasional, yang dapat mempengaruhi kinerja mesin dan memenuhi peraturan lingkungan.",
            },
            {
              title: "Manajemen Persediaan Bunker",
              body: "Bunker survey membantu dalam manajemen persediaan bunker dengan memberikan gambaran yang jelas tentang tingkat konsumsi bahan bakar kapal. Dengan informasi ini, operator kapal dapat merencanakan pembelian bunker dengan lebih efisien, menghindari kekurangan bahan bakar selama pelayaran, dan mengoptimalkan biaya operasional.",
            },
            {
              title: "Kepatuhan Regulasi dan Lingkungan",
              body: "Bunker survey juga berperan dalam memastikan bahwa kapal mematuhi regulasi lingkungan terkait emisi gas buang. Dengan memantau kandungan sulfur dalam bahan bakar, operator dapat mengidentifikasi potensi pelanggaran dan mengambil langkah-langkah untuk meminimalkan dampak lingkungan.",
            },
            {
              title: "Pencegahan Penipuan dan Kecurangan",
              body: "Bunker survey memiliki peran penting dalam mencegah penipuan dan kecurangan terkait dengan pengisian bahan bakar. Dengan dokumentasi yang akurat dan transparan, risiko praktik-praktik yang tidak etis dapat dikurangi, dan pemilik kapal dapat memastikan bahwa mereka mendapatkan pasokan bahan bakar yang sesuai dengan kesepakatan.",
            },
          ],
        },
        {
          heading: "Kesimpulan",
          paragraphs: [
            "Bunker survey adalah aspek vital dalam pengoperasian kapal yang tidak boleh diabaikan. Dengan melakukan survey secara teratur, operator kapal dapat memastikan ketepatan pengukuran, memantau kualitas bahan bakar, mengelola persediaan dengan efisien, mematuhi regulasi lingkungan, dan mencegah potensi penipuan. Keberhasilan pengoperasian kapal tidak hanya bergantung pada keandalan mesin dan peralatan, tetapi juga pada manajemen yang efektif terhadap persediaan bunker.",
          ],
        },
      ],
      en: [
        {
          paragraphs: [
            "A bunker survey is a vital discipline in commercial vessel operations, ensuring ships receive the exact fuel quantity and specification required to power main engines and auxiliary systems reliably throughout a voyage.",
          ],
        },
        {
          heading: "Five Essential Roles of Bunker Surveys",
          items: [
            {
              title: "Accurate Fuel Quantity Measurement",
              body: "Independent tank gauging verifies the exact volume loaded or remaining on board, allowing operators to track consumption accurately and detect discrepancies or leakage before losses escalate.",
            },
            {
              title: "Fuel Quality Monitoring",
              body: "Beyond volume, representative sampling checks density, water content, viscosity, and sulfur limits against international marine fuel standards to protect main engine reliability.",
            },
            {
              title: "Effective Bunker Inventory Management",
              body: "Reliable consumption data helps fleet managers schedule refueling efficiently, prevent mid-voyage shortages, and optimize overall voyage operating expenses.",
            },
            {
              title: "Environmental & Regulatory Compliance",
              body: "Monitoring sulfur content and fuel documentation ensures vessels remain fully compliant with maritime emission regulations and port state controls.",
            },
            {
              title: "Dispute & Short-Delivery Prevention",
              body: "Impartial measurement and transparent documentation deter short-delivery practices and confirm that vessel owners receive the exact fuel volume agreed upon.",
            },
          ],
        },
        {
          heading: "Conclusion",
          paragraphs: [
            "Consistent bunker surveying is fundamental to dependable shipping operations. Accurate measurement, fuel quality oversight, inventory visibility, and regulatory compliance collectively protect both vessel machinery and commercial budgets.",
          ],
        },
      ],
    },
  },
  {
    id: "art-survei-draft",
    slug: "memahami-survei-draft-dalam-operasi-maritim",
    category: "Marine Surveyor",
    publishedAt: "2024-01-19",
    readTimeMinutes: 4,
    author: "Tim Teknis PT. Neo Dinamika Usaha",
    coverImage: "/images/services/01-marine-draft-survey.webp",
    status: "PUBLISHED",
    featured: false,
    title: {
      id: "Memahami Survei Draft dalam Operasi Maritim",
      en: "Understanding Draft Surveys in Maritime Operations",
    },
    excerpt: {
      id: "Survei draft menyediakan metode akurat untuk menentukan berat muatan kapal berdasarkan perbedaan kedalaman air. Pelajari signifikansi, 5 langkah pelaksanaan, dan manfaatnya.",
      en: "Draft surveys provide a reliable scientific method for determining bulk cargo weight from vessel displacement changes. Learn its significance, 5 execution steps, and operational benefits.",
    },
    content: {
      id: [
        {
          heading: "Pendahuluan",
          paragraphs: [
            "Survei draft memainkan peran penting dalam operasi maritim, menyediakan metode yang dapat diandalkan untuk menentukan berat muatan yang dibawa oleh kapal. Survei ini melibatkan pengukuran perbedaan kedalaman air di sekitar kapal sebelum dan setelah pemuatan, dengan tujuan menghitung volume dan berat muatan. Tujuan utamanya adalah memastikan bahwa kapal beroperasi dalam batas beban yang aman, meningkatkan efisiensi dan keamanan dalam transportasi maritim.",
          ],
        },
        {
          heading: "Signifikansi Survei Draft",
          paragraphs: [
            "Survei draft sangat penting dalam menjaga stabilitas dan keamanan kapal selama pemuatan dan bongkar muatan. Dengan memahami berat muatan yang tepat, operator kapal dapat mengoptimalkan kinerja kapal dan menghindari risiko kelebihan muatan, yang dapat menyebabkan masalah keamanan dan pelanggaran peraturan maritim.",
          ],
        },
        {
          heading: "Langkah-langkah Survei Draft Kapal",
          items: [
            {
              title: "Persiapan Peralatan",
              body: "Sebelum memulai survei, persiapkan peralatan seperti tape ukur, alat pengukur kedalaman air, dan instrumen penunjuk draft kapal.",
            },
            {
              title: "Pengukuran Sebelum Pemuatan",
              body: "Lakukan pengukuran draft kapal sebelum pemuatan muatan. Ambil beberapa titik pengukuran di berbagai bagian kapal untuk mendapatkan gambaran yang akurat.",
            },
            {
              title: "Proses Pemuatan",
              body: "Awasi proses pemuatan muatan dengan cermat. Rekam draft kapal secara berkala selama pemuatan untuk memantau perubahan berat.",
            },
            {
              title: "Pengukuran Setelah Pemuatan",
              body: "Setelah selesai pemuatan, ulangi pengukuran draft kapal untuk menghitung perbedaan kedalaman air sebelum dan sesudah pemuatan.",
            },
            {
              title: "Perhitungan Berat Muatan",
              body: "Gunakan perbedaan draft untuk menghitung volume dan berat muatan dengan memperhitungkan faktor koreksi seperti deformasi kapal dan trim.",
            },
          ],
        },
        {
          heading: "Manfaat Survei Draft",
          items: [
            {
              title: "Optimisasi Beban Kapal",
              body: "Dengan memahami berat muatan yang tepat, operator kapal dapat mengoptimalkan beban kapal untuk meningkatkan efisiensi dan kinerja operasional.",
            },
            {
              title: "Keamanan Operasional",
              body: "Survei draft membantu mencegah kelebihan muatan, yang dapat menyebabkan ketidakstabilan dan membahayakan keamanan kapal serta awak kapal.",
            },
            {
              title: "Kepatuhan Peraturan Maritim",
              body: "Mematuhi batas draft yang ditetapkan oleh peraturan maritim merupakan langkah penting untuk mematuhi standar keamanan dan peraturan di perairan internasional.",
            },
          ],
        },
        {
          heading: "Kesimpulan",
          paragraphs: [
            "Survei draft kapal adalah proses yang kritis dalam industri maritim untuk memastikan kapal beroperasi dalam batas beban yang aman. Dengan memahami metode ini, pelaku industri dapat meningkatkan efisiensi operasional dan memastikan keamanan dalam pengangkutan muatan melintasi laut.",
          ],
        },
      ],
      en: [
        {
          heading: "Introduction",
          paragraphs: [
            "Draft surveying plays a foundational role in maritime bulk trade, providing a scientifically sound method for determining the weight of cargo loaded onto or discharged from a vessel by measuring changes in waterline displacement before and after cargo operations.",
          ],
        },
        {
          heading: "Significance of Draft Surveys",
          paragraphs: [
            "Accurate draft surveys protect vessel stability and seaworthiness throughout loading and discharging. Knowing exact cargo weight allows operators to optimize payload efficiency while avoiding dangerous overloading and regulatory breaches.",
          ],
        },
        {
          heading: "Five Steps of a Vessel Draft Survey",
          items: [
            {
              title: "Equipment Preparation",
              body: "Prepare calibrated measuring tapes, sounding tools, hydrometers for dock-water density, and vessel hydrostatic tables before inspection begins.",
            },
            {
              title: "Initial Draft Reading (Before Loading)",
              body: "Record forward, midship, and aft draft marks on both port and starboard sides prior to loading, along with ballast, fresh water, and fuel quantities.",
            },
            {
              title: "Monitoring During Loading",
              body: "Observe cargo loading closely and record interim draft readings to track weight progression and trim balance.",
            },
            {
              title: "Final Draft Reading (After Loading)",
              body: "Upon completion of loading, repeat full six-point draft readings and deductible soundings to determine net vessel displacement change.",
            },
            {
              title: "Cargo Weight Calculation",
              body: "Apply hydrostatic corrections for trim, list, hull deflection (hogging/sagging), water density, and deductibles to calculate certified cargo tonnage.",
            },
          ],
        },
        {
          heading: "Operational Benefits",
          items: [
            {
              title: "Load Optimization",
              body: "Precise tonnage figures allow operators to maximize vessel carrying capacity safely and efficiently.",
            },
            {
              title: "Operational Safety",
              body: "Prevents overloading and structural stress that could compromise stability and crew safety at sea.",
            },
            {
              title: "Maritime Regulatory Compliance",
              body: "Ensures strict compliance with international load line conventions and port depth restrictions.",
            },
          ],
        },
        {
          heading: "Conclusion",
          paragraphs: [
            "Vessel draft surveying is an indispensable maritime discipline that protects safe load limits, commercial accuracy, and reliable sea transportation.",
          ],
        },
      ],
    },
  },
];

export function slugifyArticleTitle(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

export function formatArticleDate(isoDate: string, locale: "id" | "en", numeric = false): string {
  if (!isoDate) return "";
  if (numeric) {
    return isoDate.slice(0, 10);
  }
  const parsed = new Date(`${isoDate.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

/**
 * Converts structured ArticleSection[] to clean editable markdown-like text for the Admin CMS editor.
 */
export function serializeArticleSections(sections: ArticleSection[]): string {
  const blocks: string[] = [];
  for (const sec of sections) {
    const lines: string[] = [];
    if (sec.heading) {
      lines.push(`## ${sec.heading}`);
    }
    if (sec.paragraphs && sec.paragraphs.length > 0) {
      for (const p of sec.paragraphs) {
        if (p.trim()) lines.push(p.trim());
      }
    }
    if (sec.items && sec.items.length > 0) {
      sec.items.forEach((item, idx) => {
        lines.push(`${idx + 1}. ${item.title}: ${item.body}`);
      });
    }
    if (lines.length > 0) {
      blocks.push(lines.join("\n"));
    }
  }
  return blocks.join("\n\n");
}

/**
 * Parses clean Admin CMS text (`## Heading`, `1. Title: Body`, and plain paragraphs)
 * into structured ArticleSection[].
 */
export function parseArticleSections(raw: string): ArticleSection[] {
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const sections: ArticleSection[] = [];
  let current: ArticleSection = {};

  const flush = () => {
    const hasHeading = Boolean(current.heading?.trim());
    const hasParas = Boolean(current.paragraphs && current.paragraphs.length > 0);
    const hasItems = Boolean(current.items && current.items.length > 0);
    if (hasHeading || hasParas || hasItems) {
      sections.push(current);
    }
    current = {};
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith("## ") || line.startsWith("### ")) {
      flush();
      current.heading = line.replace(/^#{2,3}\s+/, "").trim();
      continue;
    }

    const numMatch = line.match(/^\d+\.\s+(.+)$/);
    if (numMatch) {
      const rest = numMatch[1];
      const colonIdx = rest.indexOf(":");
      const item: ArticleNumberedItem =
        colonIdx > 0 && colonIdx < 95
          ? {
              title: rest.slice(0, colonIdx).trim(),
              body: rest.slice(colonIdx + 1).trim(),
            }
          : {
              title: rest.trim(),
              body: "",
            };
      if (!current.items) current.items = [];
      current.items.push(item);
      continue;
    }

    if (!current.paragraphs) current.paragraphs = [];
    current.paragraphs.push(line);
  }

  flush();
  return sections;
}

export function estimateReadTimeMinutes(sections: ArticleSection[]): number {
  let words = 0;
  for (const sec of sections) {
    if (sec.heading) words += sec.heading.split(/\s+/).length;
    if (sec.paragraphs) {
      for (const p of sec.paragraphs) words += p.split(/\s+/).length;
    }
    if (sec.items) {
      for (const it of sec.items) {
        words += it.title.split(/\s+/).length + it.body.split(/\s+/).length;
      }
    }
  }
  return Math.max(1, Math.round(words / 185));
}

export function getPublishedArticlesOrdered(articles: BlogArticle[]): BlogArticle[] {
  return [...articles]
    .filter((a) => a.status === "PUBLISHED")
    .sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.publishedAt.localeCompare(a.publishedAt);
    });
}
