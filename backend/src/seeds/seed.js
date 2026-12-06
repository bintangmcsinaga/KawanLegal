require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const Lawyer = require('../models/Lawyer');
const LawyerSpecialization = require('../models/LawyerSpecialization');
const LawyerPortfolio = require('../models/LawyerPortfolio');
const LawyerSchedule = require('../models/LawyerSchedule');
const Service = require('../models/Service');
const Category = require('../models/Category');
const Article = require('../models/Article');
const Faq = require('../models/Faq');
const Testimonial = require('../models/Testimonial');
const Page = require('../models/Page');
const SiteSetting = require('../models/SiteSetting');
const Consultation = require('../models/Consultation');
const ConsultationMessage = require('../models/ConsultationMessage');
const Booking = require('../models/Booking');
const Proposal = require('../models/Proposal');
const Transaction = require('../models/Transaction');
const Invoice = require('../models/Invoice');
const Review = require('../models/Review');
const Notification = require('../models/Notification');

async function seed() {
  await connectDB();

  console.log('[Seed] Clearing existing collections...');
  await Promise.all([
    User.deleteMany({}),
    Lawyer.deleteMany({}),
    LawyerSpecialization.deleteMany({}),
    LawyerPortfolio.deleteMany({}),
    LawyerSchedule.deleteMany({}),
    Service.deleteMany({}),
    Category.deleteMany({}),
    Article.deleteMany({}),
    Faq.deleteMany({}),
    Testimonial.deleteMany({}),
    Page.deleteMany({}),
    SiteSetting.deleteMany({}),
    Consultation.deleteMany({}),
    ConsultationMessage.deleteMany({}),
    Booking.deleteMany({}),
    Proposal.deleteMany({}),
    Transaction.deleteMany({}),
    Invoice.deleteMany({}),
    Review.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  const adminPass = await bcrypt.hash('Admin123!', 10);
  const lawyerPass = await bcrypt.hash('Lawyer123!', 10);
  const custPass = await bcrypt.hash('Customer123!', 10);

  // 1. Users
  const admin = await User.create({
    name: 'Administrator Kawan Legal',
    email: 'admin@kawanlegal.id',
    passwordHash: adminPass,
    role: 'admin',
    phone: '+62 811 9000 100',
    city: 'Jakarta Selatan',
  });

  const [customer1, customer2] = await User.create([
    {
      name: 'Budi Santoso',
      email: 'budi.santoso@email.com',
      passwordHash: custPass,
      role: 'customer',
      phone: '+62 812 3456 7890',
      city: 'Jakarta Barat',
      address: 'Jl. Kebon Jeruk Raya No. 14, Jakarta Barat',
    },
    {
      name: 'Siti Rahmawati',
      email: 'siti.rahma@email.com',
      passwordHash: custPass,
      role: 'customer',
      phone: '+62 813 9876 5432',
      city: 'Bandung',
      address: 'Jl. Riau No. 48, Bandung',
    },
  ]);

  const lawyerUsers = await User.create([
    {
      name: 'Hendra Wijaya',
      email: 'hendra.wijaya@kawanlegal.id',
      passwordHash: lawyerPass,
      role: 'lawyer',
      phone: '+62 811 2233 4401',
      city: 'Jakarta Selatan',
    },
    {
      name: 'Nadia Kusuma Putri',
      email: 'nadia.kusuma@kawanlegal.id',
      passwordHash: lawyerPass,
      role: 'lawyer',
      phone: '+62 811 2233 4402',
      city: 'Jakarta Pusat',
    },
    {
      name: 'Arief Pratama',
      email: 'arief.pratama@kawanlegal.id',
      passwordHash: lawyerPass,
      role: 'lawyer',
      phone: '+62 811 2233 4403',
      city: 'Surabaya',
    },
    {
      name: 'Dewi Lestari Gunawan',
      email: 'dewi.lestari@kawanlegal.id',
      passwordHash: lawyerPass,
      role: 'lawyer',
      phone: '+62 811 2233 4404',
      city: 'Bandung',
    },
    {
      name: 'Rizky Hidayat',
      email: 'rizky.hidayat@kawanlegal.id',
      passwordHash: lawyerPass,
      role: 'lawyer',
      phone: '+62 811 2233 4405',
      city: 'Yogyakarta',
    },
  ]);

  // 2. Specializations
  const specsData = [
    { name: 'Hukum Perdata', slug: 'hukum-perdata', description: 'Sengketa perdata, perjanjian, dan wanprestasi.' },
    { name: 'Hukum Pidana', slug: 'hukum-pidana', description: 'Pendampingan penyidikan, penuntutan, dan persidangan pidana.' },
    { name: 'Hukum Keluarga', slug: 'hukum-keluarga', description: 'Perceraian, hak asuh anak, harta bersama, dan waris.' },
    { name: 'Hukum Bisnis', slug: 'hukum-bisnis', description: 'Pendirian badan usaha, kontrak komersial, dan kepatuhan korporasi.' },
    { name: 'Hukum Ketenagakerjaan', slug: 'hukum-ketenagakerjaan', description: 'Perselisihan hubungan industrial, PHK, dan perjanjian kerja.' },
    { name: 'Hukum Pertanahan', slug: 'hukum-pertanahan', description: 'Sengketa tanah, sertifikat hak, dan transaksi properti.' },
    { name: 'Kekayaan Intelektual', slug: 'kekayaan-intelektual', description: 'Pendaftaran dan sengketa merek, hak cipta, dan paten.' },
    { name: 'Hukum Administrasi Negara', slug: 'hukum-administrasi-negara', description: 'Sengketa TUN dan perizinan administrasi pemerintahan.' },
  ];
  const specs = await LawyerSpecialization.create(specsData);
  const specMap = new Map(specs.map((s) => [s.slug, s]));

  // 3. Lawyers
  const [lawyer1, lawyer2, lawyer3, lawyer4, lawyer5] = await Lawyer.create([
    {
      user: lawyerUsers[0]._id,
      slug: 'hendra-wijaya-sh-mh',
      fullName: 'Hendra Wijaya',
      professionalTitle: 'S.H., M.H., Advokat',
      profilePhoto: '',
      biography:
        'Advokat litigasi dan konsultan hukum bisnis dengan pengalaman lebih dari 12 tahun menangani sengketa komersial, wanprestasi kontrak, serta restrukturisasi perusahaan di tingkat Pengadilan Negeri hingga Mahkamah Agung.',
      specializations: [specMap.get('hukum-bisnis')._id, specMap.get('hukum-perdata')._id],
      specializationNames: ['Hukum Bisnis', 'Hukum Perdata'],
      experienceYears: 12,
      education: [
        { institution: 'Universitas Indonesia', degree: 'Magister Hukum (M.H.) — Hukum Ekonomi', year: '2016' },
        { institution: 'Universitas Gadjah Mada', degree: 'Sarjana Hukum (S.H.)', year: '2012' },
      ],
      organization: 'PERADI (Perhimpunan Advokat Indonesia)',
      licenseNumber: 'KTPA-14.02891',
      licenseVerified: true,
      practiceLocation: 'Jakarta Selatan',
      consultationFee: 350000,
      consultationTypes: ['chat', 'video', 'phone', 'in_person'],
      isAvailable: true,
      verificationStatus: 'approved',
      isPublished: true,
      isFeatured: true,
      ratingAvg: 4.9,
      reviewCount: 1,
    },
    {
      user: lawyerUsers[1]._id,
      slug: 'nadia-kusuma-putri-sh-llm',
      fullName: 'Nadia Kusuma Putri',
      professionalTitle: 'S.H., LL.M., Advokat & Mediator',
      profilePhoto: '',
      biography:
        'Berfokus pada hukum keluarga, pembagian waris, mediasi sengketa perdata, serta perlindungan hak anak. Mengedepankan penyelesaian bermartabat, terukur, dan menjaga kerahasiaan keluarga klien.',
      specializations: [specMap.get('hukum-keluarga')._id, specMap.get('hukum-perdata')._id],
      specializationNames: ['Hukum Keluarga', 'Hukum Perdata'],
      experienceYears: 9,
      education: [
        { institution: 'Leiden University', degree: 'LL.M. Civil Law', year: '2018' },
        { institution: 'Universitas Padjadjaran', degree: 'Sarjana Hukum (S.H.)', year: '2015' },
      ],
      organization: 'PERADI & Pusat Mediasi Nasional',
      licenseNumber: 'KTPA-17.04112',
      licenseVerified: true,
      practiceLocation: 'Jakarta Pusat',
      consultationFee: 300000,
      consultationTypes: ['chat', 'video', 'phone'],
      isAvailable: true,
      verificationStatus: 'approved',
      isPublished: true,
      isFeatured: true,
      ratingAvg: 5.0,
      reviewCount: 1,
    },
    {
      user: lawyerUsers[2]._id,
      slug: 'arief-pratama-sh-mh',
      fullName: 'Arief Pratama',
      professionalTitle: 'S.H., M.H., Advokat',
      profilePhoto: '',
      biography:
        'Berpengalaman mendampingi klien dalam perkara pidana umum dan khusus, sengketa pertanahan, serta perselisihan hubungan industrial di wilayah Jawa Timur dan nasional.',
      specializations: [
        specMap.get('hukum-pidana')._id,
        specMap.get('hukum-pertanahan')._id,
        specMap.get('hukum-ketenagakerjaan')._id,
      ],
      specializationNames: ['Hukum Pidana', 'Hukum Pertanahan', 'Hukum Ketenagakerjaan'],
      experienceYears: 11,
      education: [
        { institution: 'Universitas Airlangga', degree: 'Magister Hukum (M.H.)', year: '2017' },
        { institution: 'Universitas Airlangga', degree: 'Sarjana Hukum (S.H.)', year: '2013' },
      ],
      organization: 'PERADI',
      licenseNumber: 'KTPA-15.08321',
      licenseVerified: true,
      practiceLocation: 'Surabaya',
      consultationFee: 275000,
      consultationTypes: ['chat', 'video', 'phone', 'in_person'],
      isAvailable: true,
      verificationStatus: 'approved',
      isPublished: true,
      isFeatured: true,
      ratingAvg: 4.8,
      reviewCount: 0,
    },
    {
      user: lawyerUsers[3]._id,
      slug: 'dewi-lestari-gunawan-sh-mkn',
      fullName: 'Dewi Lestari Gunawan',
      professionalTitle: 'S.H., M.Kn., Konsultan HKI & Korporasi',
      profilePhoto: '',
      biography:
        'Membantu pelaku usaha rintisan, UMKM, dan korporasi dalam penyusunan kontrak komersial, perlindungan merek dan hak cipta, perizinan usaha, serta sengketa administrasi negara.',
      specializations: [
        specMap.get('kekayaan-intelektual')._id,
        specMap.get('hukum-bisnis')._id,
        specMap.get('hukum-administrasi-negara')._id,
      ],
      specializationNames: ['Kekayaan Intelektual', 'Hukum Bisnis', 'Hukum Administrasi Negara'],
      experienceYears: 8,
      education: [
        { institution: 'Universitas Padjadjaran', degree: 'Magister Kenotariatan (M.Kn.)', year: '2018' },
        { institution: 'Universitas Parahyangan', degree: 'Sarjana Hukum (S.H.)', year: '2015' },
      ],
      organization: 'PERADI & AKHKI',
      licenseNumber: 'KTPA-18.01954',
      licenseVerified: true,
      practiceLocation: 'Bandung',
      consultationFee: 250000,
      consultationTypes: ['chat', 'video', 'phone'],
      isAvailable: true,
      verificationStatus: 'approved',
      isPublished: true,
      isFeatured: true,
      ratingAvg: 4.9,
      reviewCount: 0,
    },
    {
      user: lawyerUsers[4]._id,
      slug: 'rizky-hidayat-sh',
      fullName: 'Rizky Hidayat',
      professionalTitle: 'S.H., Advokat',
      profilePhoto: '',
      biography:
        'Advokat muda dengan fokus pada sengketa perdata, ketenagakerjaan, dan pendampingan hukum UMKM di Daerah Istimewa Yogyakarta.',
      specializations: [specMap.get('hukum-perdata')._id, specMap.get('hukum-ketenagakerjaan')._id],
      specializationNames: ['Hukum Perdata', 'Hukum Ketenagakerjaan'],
      experienceYears: 4,
      education: [{ institution: 'Universitas Gadjah Mada', degree: 'Sarjana Hukum (S.H.)', year: '2020' }],
      organization: 'PERADI',
      licenseNumber: 'KTPA-22.09412',
      licenseVerified: false,
      practiceLocation: 'Yogyakarta',
      consultationFee: 200000,
      consultationTypes: ['chat', 'video'],
      isAvailable: true,
      verificationStatus: 'pending',
      isPublished: false,
      isFeatured: false,
      ratingAvg: 0,
      reviewCount: 0,
    },
  ]);

  // 4. Schedules for all lawyers
  await LawyerSchedule.create(
    [lawyer1, lawyer2, lawyer3, lawyer4, lawyer5].map((l) => ({
      lawyer: l._id,
      slotDurationMinutes: 60,
    }))
  );

  // 5. Portfolios (privacy-compliant, no client identities revealed)
  await LawyerPortfolio.create([
    {
      lawyer: lawyer1._id,
      title: 'Pendampingan Penyelesaian Sengketa Kontrak Distribusi Nasional',
      category: 'Litigasi',
      description:
        'Mewakili perusahaan manufaktur dalam penyelesaian sengketa wanprestasi kontrak distribusi senilai lebih dari Rp 8 miliar hingga tercapainya akta perdamaian di Pengadilan Negeri.',
      year: 2024,
      isPublished: true,
      isVerifiedByAdmin: true,
    },
    {
      lawyer: lawyer1._id,
      title: 'Penyusunan Perjanjian Pemegang Saham & Restrukturisasi Korporasi',
      category: 'Pendampingan Perusahaan',
      description:
        'Menyusun struktur perjanjian pemegang saham (SHA), audit kepatuhan hukum (legal due diligence), dan tata kelola perusahaan untuk sektor logistik.',
      year: 2023,
      isPublished: true,
      isVerifiedByAdmin: true,
    },
    {
      lawyer: lawyer2._id,
      title: 'Mediasi Pembagian Harta Waris dan Kesepakatan Keluarga',
      category: 'Non-Litigasi',
      description:
        'Memfasilitasi mediasi keluarga lintas generasi terkait aset properti dan usaha keluarga hingga tercapai kesepakatan akta pembagian waris tanpa litigasi panjang.',
      year: 2025,
      isPublished: true,
      isVerifiedByAdmin: true,
    },
    {
      lawyer: lawyer2._id,
      title: 'Pembicara Seminar Nasional Hukum Keluarga & Perlindungan Anak',
      category: 'Seminar & Kegiatan',
      description:
        'Menjadi narasumber mengenai mekanisme mediasi efektif dalam perkara hak asuh anak di lingkungan peradilan umum dan agama.',
      year: 2024,
      isPublished: true,
      isVerifiedByAdmin: true,
    },
    {
      lawyer: lawyer3._id,
      title: 'Pendampingan Sengketa Sertifikat Ganda Lahan Komersial',
      category: 'Pengalaman Perkara',
      description:
        'Menangani pemeriksaan bukti kepemilikan dan litigasi perdata-TUN terkait sengketa tumpang tindih sertifikat hak milik di wilayah Jawa Timur.',
      year: 2024,
      isPublished: true,
      isVerifiedByAdmin: true,
    },
    {
      lawyer: lawyer4._id,
      title: 'Audit & Pendaftaran Portofolio Merek Sektor F&B dan Teknologi',
      category: 'Non-Litigasi',
      description:
        'Mendampingi pendaftaran lebih dari 30 kelas merek, penyusunan perjanjian lisensi waralaba, serta penanganan keberatan merek di DJKI.',
      year: 2025,
      isPublished: true,
      isVerifiedByAdmin: true,
    },
  ]);

  // 6. Services (8 initial categories from PRD 4.4)
  const services = await Service.create([
    {
      name: 'Hukum Perdata',
      slug: 'hukum-perdata',
      category: 'Hukum Perdata',
      shortDescription: 'Sengketa perdata, perjanjian, wanprestasi, dan perbuatan melawan hukum.',
      description:
        'Pendampingan konsultasi, somasi, mediasi, hingga gugatan perdata untuk menyelesaikan perselisihan kontrak, utang-piutang, maupun perbuatan melawan hukum secara terukur.',
      scope: ['Telaah kontrak & bukti perdata', 'Penyusunan surat somasi', 'Mediasi & negosiasi', 'Pendampingan gugatan di Pengadilan Negeri'],
      requiredDocuments: ['KTP / Identitas Pemohon', 'Salinan perjanjian atau kontrak terkait', 'Bukti korespondensi & pembayaran'],
      estimatedProcess: '2 – 6 bulan (tergantung tahapan litigasi/non-litigasi)',
      pricingType: 'proposal',
      priceMin: 3500000,
      priceMax: 25000000,
      lawyers: [lawyer1._id, lawyer2._id],
      sortOrder: 1,
    },
    {
      name: 'Hukum Pidana',
      slug: 'hukum-pidana',
      category: 'Hukum Pidana',
      shortDescription: 'Konsultasi dan pendampingan hukum pada tahap pelaporan, penyidikan, hingga persidangan.',
      description:
        'Pendampingan hak hukum bagi pelapor, saksi, maupun terlapor/terdakwa sejak tahap kepolisian, kejaksaan, hingga persidangan di pengadilan.',
      scope: ['Analisis kronologi & pasal', 'Pendampingan pelaporan kepolisian', 'Pendampingan pemeriksaan BAP', 'Pembelaan di persidangan'],
      requiredDocuments: ['Identitas resmi', 'Kronologi tertulis peristiwa', 'Dokumen atau bukti awal terkait'],
      estimatedProcess: 'Menyesuaikan tahapan proses peradilan pidana',
      pricingType: 'proposal',
      priceMin: 5000000,
      priceMax: 50000000,
      lawyers: [lawyer3._id],
      sortOrder: 2,
    },
    {
      name: 'Hukum Keluarga',
      slug: 'hukum-keluarga',
      category: 'Hukum Keluarga',
      shortDescription: 'Perceraian, hak asuh anak, harta bersama, perjanjian pranikah, dan waris.',
      description:
        'Layanan konsultasi dan pendampingan perkara keluarga yang mengutamakan kerahasiaan, kepentingan terbaik anak, serta penyelesaian adil secara hukum.',
      scope: ['Perjanjian pranikah / pisah harta', 'Mediasi keluarga', 'Gugatan perceraian & hak asuh', 'Penetapan ahli waris'],
      requiredDocuments: ['KTP & Kartu Keluarga', 'Buku Nikah / Akta Perkawinan', 'Akta Kelahiran Anak (jika relevan)'],
      estimatedProcess: '1 – 4 bulan',
      pricingType: 'range',
      priceMin: 4000000,
      priceMax: 18000000,
      lawyers: [lawyer2._id],
      sortOrder: 3,
    },
    {
      name: 'Hukum Bisnis',
      slug: 'hukum-bisnis',
      category: 'Hukum Bisnis',
      shortDescription: 'Pendirian usaha, penyusunan kontrak komersial, dan legalitas korporasi.',
      description:
        'Dukungan hukum menyeluruh untuk perusahaan, UMKM, dan startup dalam merancang kontrak yang melindungi kepentingan usaha serta memenuhi kepatuhan regulasi.',
      scope: ['Drafting & review kontrak bisnis', 'Perjanjian pemegang saham (SHA)', 'Legal opinion & due diligence', 'Pendampingan sengketa dagang'],
      requiredDocuments: ['Akta Pendirian & SK Kemenkumham', 'NIB / Perizinan usaha', 'Draft kontrak atau struktur transaksi'],
      estimatedProcess: '5 – 21 hari kerja (non-litigasi)',
      pricingType: 'range',
      priceMin: 2500000,
      priceMax: 20000000,
      lawyers: [lawyer1._id, lawyer4._id],
      sortOrder: 4,
    },
    {
      name: 'Hukum Ketenagakerjaan',
      slug: 'hukum-ketenagakerjaan',
      category: 'Hukum Ketenagakerjaan',
      shortDescription: 'Perselisihan hubungan industrial, PHK, peraturan perusahaan, dan perjanjian kerja.',
      description:
        'Pendampingan bagi pekerja maupun perusahaan dalam menyusun perjanjian kerja, menyelesaikan perselisihan bipartit/tripartit, hingga Pengadilan Hubungan Industrial.',
      scope: ['Review PKWT/PKWTT & Peraturan Perusahaan', 'Perundingan bipartit & mediasi Disnaker', 'Perhitungan hak pesangon', 'Pendampingan PHI'],
      requiredDocuments: ['Perjanjian kerja / SK pengangkatan', 'Slip gaji atau bukti hubungan kerja', 'Surat peringatan atau surat PHK'],
      estimatedProcess: '3 minggu – 3 bulan',
      pricingType: 'proposal',
      priceMin: 3000000,
      priceMax: 15000000,
      lawyers: [lawyer3._id],
      sortOrder: 5,
    },
    {
      name: 'Hukum Pertanahan',
      slug: 'hukum-pertanahan',
      category: 'Hukum Pertanahan',
      shortDescription: 'Sengketa tanah, verifikasi dokumen kepemilikan, dan pendampingan transaksi properti.',
      description:
        'Pemeriksaan riwayat hak atas tanah, penyelesaian sengketa batas atau sertifikat ganda, serta pendampingan hukum jual beli aset properti bernilai tinggi.',
      scope: ['Uji tuntas sertifikat & riwayat tanah', 'Mediasi sengketa batas/kepemilikan', 'Pendampingan BPN', 'Litigasi sengketa tanah'],
      requiredDocuments: ['Salinan SHM / SHGB / Girik', 'SPPT PBB terakhir', 'Riwayat transaksi / AJB'],
      estimatedProcess: '1 – 6 bulan',
      pricingType: 'proposal',
      priceMin: 5000000,
      priceMax: 35000000,
      lawyers: [lawyer3._id, lawyer1._id],
      sortOrder: 6,
    },
    {
      name: 'Kekayaan Intelektual',
      slug: 'kekayaan-intelektual',
      category: 'Kekayaan Intelektual',
      shortDescription: 'Pendaftaran merek, hak cipta, paten, serta penanganan pelanggaran HKI.',
      description:
        'Perlindungan aset tidak berwujud bisnis Anda mulai dari penelusuran kelas merek, pendaftaran resmi, perjanjian lisensi, hingga penindakan pelanggaran.',
      scope: ['Penelusuran & pendaftaran merek', 'Pencatatan hak cipta', 'Perjanjian lisensi & waralaba', 'Somasi pelanggaran HKI'],
      requiredDocuments: ['Logo/etiket merek atau karya cipta', 'Identitas pemohon / badan hukum', 'Surat pernyataan kepemilikan'],
      estimatedProcess: '7 hari kerja (pengajuan) – mengikuti proses DJKI',
      pricingType: 'range',
      priceMin: 2000000,
      priceMax: 12000000,
      lawyers: [lawyer4._id],
      sortOrder: 7,
    },
    {
      name: 'Hukum Administrasi Negara',
      slug: 'hukum-administrasi-negara',
      category: 'Hukum Administrasi Negara',
      shortDescription: 'Permasalahan keputusan tata usaha negara dan administrasi pemerintahan.',
      description:
        'Konsultasi dan pendampingan upaya administratif, keberatan, banding administratif, serta gugatan terhadap keputusan pejabat tata usaha negara di PTUN.',
      scope: ['Analisis keputusan TUN (KTUN)', 'Penyusunan upaya administratif', 'Pendampingan gugatan PTUN'],
      requiredDocuments: ['Salinan Keputusan TUN terkait', 'Bukti kepentingan hukum pemohon', 'Korespondensi dengan instansi terkait'],
      estimatedProcess: '2 – 5 bulan',
      pricingType: 'proposal',
      priceMin: 5000000,
      priceMax: 30000000,
      lawyers: [lawyer4._id],
      sortOrder: 8,
    },
  ]);

  // 7. Categories & Articles
  const categories = await Category.create([
    { name: 'Hukum Perdata', slug: 'hukum-perdata', description: 'Panduan perjanjian dan sengketa perdata.' },
    { name: 'Hukum Pidana', slug: 'hukum-pidana', description: 'Hak hukum dan prosedur perkara pidana.' },
    { name: 'Hukum Bisnis', slug: 'hukum-bisnis', description: 'Legalitas usaha, kontrak, dan korporasi.' },
    { name: 'Hukum Keluarga', slug: 'hukum-keluarga', description: 'Perkawinan, hak asuh, dan kewarisan.' },
    { name: 'Tips & Edukasi Hukum', slug: 'tips-edukasi-hukum', description: 'Panduan praktis memahami hak dan prosedur hukum.' },
  ]);
  const catMap = new Map(categories.map((c) => [c.slug, c]));

  await Article.create([
    {
      title: 'Hal Penting yang Wajib Diperiksa Sebelum Menandatangani Kontrak Bisnis',
      slug: 'hal-penting-sebelum-menandatangani-kontrak-bisnis',
      excerpt:
        'Memahami klausul ruang lingkup, mekanisme pembayaran, wanprestasi, dan penyelesaian sengketa dapat mencegah kerugian besar di kemudian hari.',
      content: `Kontrak bisnis merupakan fondasi kepastian hukum bagi para pihak yang bekerja sama. Namun, dalam praktiknya masih banyak pelaku usaha yang menandatangani perjanjian tanpa menelaah klausul krusial secara menyeluruh.\n\n1. Identitas dan Kewenangan Para Pihak\nPastikan pihak yang menandatangani kontrak memiliki kewenangan sah sesuai Anggaran Dasar perusahaan atau surat kuasa yang berlaku.\n\n2. Ruang Lingkup Pekerjaan dan Standar Penerimaan\nDefinisikan secara spesifik apa yang menjadi kewajiban masing-masing pihak, tenggat waktu, serta indikator penyelesaian agar tidak menimbulkan tafsir ganda.\n\n3. Klausul Wanprestasi dan Keadaan Kahar (Force Majeure)\nAtur secara tegas prosedur pemberitahuan somasi, masa perbaikan (cure period), denda keterlambatan, serta batasan keadaan kahar.\n\n4. Mekanisme Penyelesaian Sengketa\nTentukan pilihan forum penyelesaian sengketa — baik melalui musyawarah, mediasi, arbitrase, maupun pengadilan negeri yang disepakati.\n\nApabila nilai transaksi signifikan atau bersifat jangka panjang, berkonsultasi dengan advokat hukum bisnis sebelum penandatanganan merupakan langkah mitigasi risiko yang paling efektif.`,
      author: admin._id,
      authorName: 'Hendra Wijaya, S.H., M.H.',
      category: catMap.get('hukum-bisnis')._id,
      metaTitle: 'Checklist Penting Sebelum Menandatangani Kontrak Bisnis | Kawan Legal',
      metaDescription: 'Panduan memeriksa klausul kontrak bisnis agar terhindar dari risiko wanprestasi.',
      status: 'published',
      isFeatured: true,
      viewsCount: 412,
      publishedAt: new Date(Date.now() - 86400000 * 10),
    },
    {
      title: 'Perbedaan Wanprestasi dan Perbuatan Melawan Hukum dalam Perkara Perdata',
      slug: 'perbedaan-wanprestasi-dan-perbuatan-melawan-hukum',
      excerpt:
        'Kesalahan memilih dasar gugatan antara wanprestasi dan PMH sering menjadi alasan gugatan tidak dapat diterima di pengadilan.',
      content: `Dalam praktik hukum perdata Indonesia, memahami perbedaan antara wanprestasi (Pasal 1243 KUHPerdata) dan Perbuatan Melawan Hukum atau PMH (Pasal 1365 KUHPerdata) sangat menentukan keberhasilan upaya hukum.\n\nWanprestasi timbul apabila sebelumnya telah ada hubungan perjanjian yang sah antara para pihak, lalu salah satu pihak tidak memenuhi kewajibannya, memenuhi secara terlambat, atau tidak sesuai kesepakatan.\n\nSebaliknya, Perbuatan Melawan Hukum tidak mensyaratkan adanya perjanjian sebelumnya. PMH terjadi apabila suatu tindakan melanggar undang-undang, hak subjektif orang lain, kesusilaan, atau kepatutan yang menimbulkan kerugian.\n\nSebelum mengajukan somasi atau gugatan, advokat akan memeriksa kronologi dan alat bukti tertulis guna memastikan dasar hukum yang tepat.`,
      author: admin._id,
      authorName: 'Tim Redaksi Kawan Legal',
      category: catMap.get('hukum-perdata')._id,
      status: 'published',
      isFeatured: true,
      viewsCount: 328,
      publishedAt: new Date(Date.now() - 86400000 * 7),
    },
    {
      title: 'Panduan Awal Menyelesaikan Pembagian Waris Secara Musyawarah dan Sah Secara Hukum',
      slug: 'panduan-pembagian-waris-musyawarah-sah-hukum',
      excerpt:
        'Langkah sistematis menginventarisasi harta peninggalan, menentukan ahli waris yang sah, hingga menerbitkan penetapan atau akta pembagian waris.',
      content: `Perselisihan waris umumnya berakar pada kurangnya dokumentasi aset serta perbedaan pemahaman mengenai hak masing-masing ahli waris.\n\nLangkah pertama yang dianjurkan adalah melakukan inventarisasi aset dan kewajiban pewaris secara terbuka bersama seluruh ahli waris. Selanjutnya, pastikan sistem hukum waris yang berlaku (KUHPerdata, Hukum Islam/KHI, atau Hukum Adat) telah dipahami dengan benar.\n\nApabila seluruh ahli waris mencapai kesepakatan, kesepakatan tersebut sebaiknya dituangkan dalam Akta Pembagian Waris atau dimohonkan penetapan pengadilan agar memiliki kekuatan hukum dalam proses balik nama sertifikat tanah maupun pencairan rekening.`,
      author: admin._id,
      authorName: 'Nadia Kusuma Putri, S.H., LL.M.',
      category: catMap.get('hukum-keluarga')._id,
      status: 'published',
      isFeatured: true,
      viewsCount: 289,
      publishedAt: new Date(Date.now() - 86400000 * 4),
    },
    {
      title: 'Hak-Hak Warga Negara Saat Dipanggil sebagai Saksi atau Terlapor di Kepolisian',
      slug: 'hak-warga-negara-saat-dipanggil-kepolisian',
      excerpt:
        'Mengetahui hak pendampingan penasihat hukum, hak membaca Berita Acara Pemeriksaan (BAP), dan prosedur panggilan yang sah.',
      content: `Menerima surat panggilan dari kepolisian sering kali menimbulkan kecemasan. Memahami prosedur hukum acara pidana (KUHAP) membantu Anda bersikap tenang dan melindungi hak-hak hukum Anda.\n\n1. Periksa Kelengkapan Surat Panggilan\nPastikan surat panggilan mencantumkan dasar perkara, status Anda (saksi atau terlapor), waktu, serta tempat pemeriksaan dengan tenggang waktu yang wajar.\n\n2. Hak Didampingi Advokat\nAnda berhak berkonsultasi terlebih dahulu dan didampingi penasihat hukum sesuai ketentuan yang berlaku.\n\n3. Hak Membaca Ulang BAP Sebelum Menandatangani\nAnda berhak membaca seluruh keterangan yang dicatat dalam Berita Acara Pemeriksaan dan meminta perbaikan apabila terdapat kekeliruan redaksi sebelum menandatanganinya.`,
      author: admin._id,
      authorName: 'Arief Pratama, S.H., M.H.',
      category: catMap.get('hukum-pidana')._id,
      status: 'published',
      isFeatured: false,
      viewsCount: 245,
      publishedAt: new Date(Date.now() - 86400000 * 2),
    },
    {
      title: 'Mengapa Kepatuhan Perlindungan Data Pribadi (UU PDP) Penting bagi Bisnis Digital',
      slug: 'kepatuhan-perlindungan-data-pribadi-uu-pdp',
      excerpt:
        'Ringkasan kewajiban pengendali data berdasarkan UU No. 27 Tahun 2022 dan langkah praktis menyusun kebijakan privasi yang patuh.',
      content: `Berlakunya UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP) mewajibkan setiap pelaku usaha yang mengumpulkan data pelanggan untuk memiliki dasar pemrosesan yang sah, pemberitahuan privasi yang jelas, serta pengamanan teknis terhadap dokumen dan data sensitif.\n\nPelaku usaha perlu memastikan pemisahan data publik dan data pribadi, pembatasan akses berbasis peran, serta mekanisme retensi dan penghapusan dokumen sesuai ketentuan.`,
      author: admin._id,
      authorName: 'Dewi Lestari Gunawan, S.H., M.Kn.',
      category: catMap.get('tips-edukasi-hukum')._id,
      status: 'published',
      isFeatured: false,
      viewsCount: 190,
      publishedAt: new Date(Date.now() - 86400000),
    },
  ]);

  // 8. FAQs
  await Faq.create([
    {
      question: 'Bagaimana proses verifikasi pengacara di Kawan Legal?',
      answer:
        'Setiap advokat wajib mengunggah dokumen profesi seperti Kartu Tanda Pengenal Advokat (KTPA), Berita Acara Sumpah, dan identitas resmi. Profil tidak akan dipublikasikan di direktori sebelum ditinjau dan disetujui oleh tim administrator Kawan Legal.',
      category: 'Pengacara',
      sortOrder: 1,
    },
    {
      question: 'Apa perbedaan antara Konsultasi Hukum dan Pemesanan Jasa (Booking) Pengacara?',
      answer:
        'Konsultasi Hukum digunakan untuk diskusi awal dengan tarif dan durasi yang jelas (via chat, video, telepon, atau tatap muka). Pemesanan Jasa (Booking) digunakan saat Anda membutuhkan pendampingan perkara atau penyusunan dokumen hukum secara menyeluruh melalui peninjauan perkara, penawaran biaya, dan kesepakatan ruang lingkup.',
      category: 'Layanan',
      sortOrder: 2,
    },
    {
      question: 'Apakah dokumen perkara yang saya unggah aman dan rahasia?',
      answer:
        'Ya. Seluruh dokumen konsultasi dan perkara disimpan pada penyimpanan privat yang terpisah dari aset publik, dibatasi hanya untuk pihak yang berwenang (klien dan pengacara terkait), serta diakses menggunakan tautan bertanda tangan (signed URL) dengan masa berlaku terbatas.',
      category: 'Keamanan & Privasi',
      sortOrder: 3,
    },
    {
      question: 'Apakah mengajukan booking otomatis membentuk hubungan kuasa hukum?',
      answer:
        'Tidak. Pengajuan booking merupakan permintaan peninjauan awal. Hubungan kuasa hukum baru terbentuk setelah pengacara menyelesaikan pemeriksaan konflik kepentingan, ruang lingkup dan biaya disepakati, serta surat kuasa atau perjanjian kerja sama ditandatangani sesuai ketentuan.',
      category: 'Layanan',
      sortOrder: 4,
    },
    {
      question: 'Bagaimana kebijakan pembatalan dan pengembalian dana konsultasi?',
      answer:
        'Pembatalan minimal 24 jam sebelum jadwal konsultasi berhak atas pengembalian dana penuh. Apabila pengacara menolak permintaan konsultasi, dana juga dikembalikan 100%.',
      category: 'Pembayaran',
      sortOrder: 5,
    },
  ]);

  // 9. Site Settings & CMS Pages
  await SiteSetting.create({
    key: 'default',
    navigation: [
      { label: 'Beranda', href: '/', order: 1 },
      { label: 'Layanan Hukum', href: '/layanan', order: 2 },
      { label: 'Cari Pengacara', href: '/pengacara', order: 3 },
      { label: 'Artikel Hukum', href: '/artikel', order: 4 },
      { label: 'Tentang Kami', href: '/tentang-kami', order: 5 },
      { label: 'FAQ', href: '/faq', order: 6 },
      { label: 'Kontak', href: '/kontak', order: 7 },
    ],
    banners: [
      {
        title: 'Pendampingan Hukum yang Transparan & Terukur',
        subtitle: 'Seluruh advokat di Kawan Legal telah melalui verifikasi izin praktik resmi.',
        ctaLabel: 'Temukan Pengacara',
        ctaHref: '/pengacara',
        isActive: true,
      },
    ],
  });

  await Page.create([
    {
      title: 'Homepage',
      slug: 'homepage',
      subtitle: 'Pengaturan section halaman utama Kawan Legal',
      status: 'published',
      blocks: [
        {
          type: 'hero',
          title: 'Setiap Masalah Hukum Punya Jalan Keluar.',
          subtitle:
            'Temukan bantuan hukum yang tepat bersama pengacara profesional terverifikasi. Konsultasikan kebutuhan Anda dan dapatkan pendampingan hukum yang transparan melalui Kawan Legal.',
          ctaLabel: 'Konsultasi Sekarang',
          ctaHref: '/pengacara',
          secondaryCtaLabel: 'Lihat Layanan Hukum',
          secondaryCtaHref: '/layanan',
          visible: true,
          order: 1,
        },
        {
          type: 'services',
          title: 'Bidang Layanan Hukum',
          subtitle: 'Pilih bidang hukum yang sesuai dengan kebutuhan pribadi maupun perusahaan Anda.',
          visible: true,
          order: 2,
        },
        {
          type: 'featured_lawyers',
          title: 'Advokat Terverifikasi Pilihan',
          subtitle: 'Kenali profil, spesialisasi, pengalaman, serta portofolio profesional sebelum berkonsultasi.',
          visible: true,
          order: 3,
        },
        {
          type: 'how_it_works',
          title: 'Cara Kerja Kawan Legal',
          subtitle: 'Empat langkah terstruktur untuk mendapatkan pendampingan hukum yang jelas.',
          visible: true,
          order: 4,
          items: [
            { step: '01', title: 'Pilih Pengacara & Bidang Hukum', desc: 'Telusuri direktori advokat terverifikasi berdasarkan spesialisasi, wilayah praktik, dan portofolio.' },
            { step: '02', title: 'Ajukan Konsultasi atau Jasa', desc: 'Tentukan jadwal konsultasi online/tatap muka atau kirim uraian perkara untuk penawaran jasa hukum.' },
            { step: '03', title: 'Konfirmasi & Pembayaran Transparan', desc: 'Biaya ditampilkan secara terbuka sejak awal lengkap dengan invoice resmi.' },
            { step: '04', title: 'Konsultasi & Pantau Progres', desc: 'Berkomunikasi secara aman, unggah dokumen privat, dan pantau tahapan pekerjaan secara berkala.' },
          ],
        },
        {
          type: 'why_us',
          title: 'Mengapa Memilih Kawan Legal',
          subtitle: 'Dirancang untuk membangun kepercayaan dan kepastian dalam setiap langkah hukum Anda.',
          visible: true,
          order: 5,
          items: [
            { title: 'Verifikasi Izin Praktik Ketat', desc: 'Setiap advokat melewati peninjauan dokumen KTPA dan Berita Acara Sumpah sebelum dipublikasikan.' },
            { title: 'Kerahasiaan Dokumen Terjaga', desc: 'Dokumen perkara disimpan di penyimpanan privat dengan pembatasan akses berbasis otorisasi.' },
            { title: 'Biaya & Ruang Lingkup Transparan', desc: 'Tarif konsultasi tertulis jelas; jasa pendampingan dilengkapi proposal ruang lingkup dan timeline.' },
            { title: 'Pemeriksaan Konflik Kepentingan', desc: 'Prosedur klarifikasi konflik kepentingan dilakukan sebelum pengacara menerima pendampingan perkara.' },
          ],
        },
        {
          type: 'articles',
          title: 'Artikel & Edukasi Hukum Terbaru',
          subtitle: 'Wawasan praktis mengenai hak, kewajiban, dan prosedur hukum di Indonesia.',
          visible: true,
          order: 6,
        },
        {
          type: 'testimonials',
          title: 'Pengalaman Klien Terverifikasi',
          subtitle: 'Ulasan nyata dari pengguna yang telah menyelesaikan konsultasi dan pendampingan hukum.',
          visible: true,
          order: 7,
        },
        {
          type: 'faq',
          title: 'Pertanyaan yang Sering Diajukan',
          subtitle: 'Informasi ringkas mengenai layanan, keamanan dokumen, dan kebijakan platform.',
          visible: true,
          order: 8,
        },
      ],
    },
    {
      title: 'Tentang Kami',
      slug: 'tentang-kami',
      subtitle: 'Menjembatani akses keadilan melalui layanan hukum digital yang transparan.',
      content: `Kawan Legal hadir sebagai platform layanan hukum digital yang menghubungkan masyarakat dan pelaku usaha dengan advokat profesional terverifikasi di Indonesia.\n\nKami percaya bahwa setiap orang berhak memperoleh informasi hukum yang jelas, mengenal rekam jejak profesional advokat yang mendampinginya, serta menjalani proses konsultasi dan pendampingan hukum secara terukur dan rahasia.\n\nSeluruh operasional Kawan Legal berpegang pada tiga nilai utama: Kepercayaan (Trust), Kejelasan (Clarity), dan Profesionalisme (Professionalism).`,
      status: 'published',
    },
    {
      title: 'Kebijakan Privasi',
      slug: 'kebijakan-privasi',
      subtitle: 'Komitmen perlindungan data pribadi dan kerahasiaan dokumen hukum.',
      content: `Kawan Legal berkomitmen melindungi data pribadi pengguna sesuai dengan UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP) serta prinsip kerahasiaan hubungan advokat dan klien.\n\nDokumen konsultasi dan perkara disimpan pada penyimpanan privat yang terpisah dari aset publik, hanya dapat diakses oleh pihak yang berwenang, serta tidak dibagikan kepada pihak ketiga tanpa dasar hukum atau persetujuan sah.`,
      status: 'published',
    },
  ]);

  // 10. Sample Consultations, Messages, Transactions, Invoices, Reviews, Testimonials
  const completedConsult = await Consultation.create({
    consultationCode: 'KSL-202601-A1B',
    customer: customer1._id,
    lawyer: lawyer1._id,
    consultationType: 'chat',
    category: 'Hukum Bisnis',
    subject: 'Peninjauan Kontrak Kerja Sama Distribusi',
    chronology:
      'Kami berencana menandatangani kontrak distribusi eksklusif selama 3 tahun dengan mitra regional. Mohon arahan terkait klausul terminasi dan perlindungan keterlambatan pembayaran.',
    scheduledDate: '2026-12-01',
    scheduledTime: '10:00',
    fee: 350000,
    platformFee: 17500,
    totalAmount: 367500,
    status: 'completed',
    conflictCheckConfirmed: true,
    completedAt: new Date(Date.now() - 86400000 * 3),
  });

  await ConsultationMessage.create([
    {
      consultation: completedConsult._id,
      sender: customer1._id,
      senderRole: 'customer',
      content: 'Selamat pagi Pak Hendra, terima kasih sudah menerima jadwal konsultasi. Kami ingin menanyakan klausul penalti keterlambatan pembayaran pada kontrak distribusi.',
    },
    {
      consultation: completedConsult._id,
      sender: lawyerUsers[0]._id,
      senderRole: 'lawyer',
      content: 'Selamat pagi Pak Budi. Saya sudah membaca uraian awal Anda. Untuk kontrak distribusi eksklusif 3 tahun, sebaiknya cantumkan target minimum pembelian per kuartal serta hak pengakhiran sepihak bila terjadi tunggakan melebihi 30 hari kalender.',
    },
    {
      consultation: completedConsult._id,
      sender: customer1._id,
      senderRole: 'customer',
      content: 'Baik Pak, sangat jelas. Apakah kami bisa lanjut ke pemesanan jasa review menyeluruh atas draf kontraknya?',
    },
    {
      consultation: completedConsult._id,
      sender: lawyerUsers[0]._id,
      senderRole: 'lawyer',
      content: 'Tentu, silakan ajukan melalui menu Pemesanan Jasa Hukum dan lampirkan draf kontraknya agar saya dapat mengirimkan penawaran ruang lingkup dan estimasi waktu pengerjaan.',
    },
  ]);

  const tx1 = await Transaction.create({
    transactionCode: 'TRX-202601-101',
    customer: customer1._id,
    lawyer: lawyer1._id,
    referenceType: 'consultation',
    referenceId: completedConsult._id,
    serviceName: 'Konsultasi Hukum Bisnis (chat)',
    amount: 350000,
    platformFee: 17500,
    totalAmount: 367500,
    paymentMethod: 'bank_transfer',
    status: 'paid',
    paidAt: new Date(Date.now() - 86400000 * 4),
  });

  await Invoice.create({
    invoiceNumber: 'INV-202601-101',
    transaction: tx1._id,
    customer: customer1._id,
    lawyer: lawyer1._id,
    items: [{ description: 'Konsultasi Hukum Bisnis — Hendra Wijaya (2026-12-01 10:00)', amount: 350000 }],
    subtotal: 350000,
    platformFee: 17500,
    total: 367500,
    status: 'paid',
  });

  const activeConsult = await Consultation.create({
    consultationCode: 'KSL-202602-C3D',
    customer: customer2._id,
    lawyer: lawyer2._id,
    consultationType: 'video',
    category: 'Hukum Keluarga',
    subject: 'Konsultasi Pembagian Harta Waris Keluarga',
    chronology:
      'Kami memerlukan panduan mengenai prosedur penetapan ahli waris dan pembagian aset rumah orang tua secara musyawarah.',
    scheduledDate: '2026-12-10',
    scheduledTime: '14:00',
    fee: 300000,
    platformFee: 15000,
    totalAmount: 315000,
    status: 'confirmed',
    conflictCheckConfirmed: true,
    meetingLink: 'https://meet.kawanlegal.id/ruang-ksl-c3d',
  });

  const tx2 = await Transaction.create({
    transactionCode: 'TRX-202602-102',
    customer: customer2._id,
    lawyer: lawyer2._id,
    referenceType: 'consultation',
    referenceId: activeConsult._id,
    serviceName: 'Konsultasi Hukum Keluarga (video)',
    amount: 300000,
    platformFee: 15000,
    totalAmount: 315000,
    paymentMethod: 'qris',
    status: 'paid',
    paidAt: new Date(Date.now() - 86400000),
  });

  await Invoice.create({
    invoiceNumber: 'INV-202602-102',
    transaction: tx2._id,
    customer: customer2._id,
    lawyer: lawyer2._id,
    items: [{ description: 'Konsultasi Hukum Keluarga — Nadia Kusuma Putri (2026-12-10 14:00)', amount: 300000 }],
    subtotal: 300000,
    platformFee: 15000,
    total: 315000,
    status: 'paid',
  });

  // Sample Reviews & Verified Testimonials
  const rev1 = await Review.create({
    customer: customer1._id,
    lawyer: lawyer1._id,
    referenceType: 'consultation',
    referenceId: completedConsult._id,
    rating: 5,
    comment:
      'Penjelasan Pak Hendra sangat terstruktur dan langsung menyentuh poin risiko kontrak bisnis kami. Proses konsultasi di Kawan Legal rapi dan transparan.',
    isVisible: true,
  });

  await Testimonial.create([
    {
      clientName: 'Budi Santoso',
      clientRole: 'Direktur Operasional — Jakarta Barat',
      serviceUsed: 'Konsultasi Hukum Bisnis',
      content:
        'Penjelasan Pak Hendra sangat terstruktur dan langsung menyentuh poin risiko kontrak bisnis kami. Proses konsultasi di Kawan Legal rapi dan transparan.',
      rating: 5,
      sourceReview: rev1._id,
      isVerified: true,
      isFeatured: true,
      sortOrder: 1,
    },
    {
      clientName: 'Siti Rahmawati',
      clientRole: 'Klien Terverifikasi — Bandung',
      serviceUsed: 'Konsultasi Hukum Keluarga',
      content:
        'Kami merasa tenang karena profil advokat jelas, biaya terbuka sejak awal, dan seluruh dokumen keluarga dijaga kerahasiaannya.',
      rating: 5,
      isVerified: true,
      isFeatured: true,
      sortOrder: 2,
    },
    {
      clientName: 'Andi Kurniawan',
      clientRole: 'Pemilik Usaha — Surabaya',
      serviceUsed: 'Pendampingan Hukum Bisnis',
      content:
        'Fitur penawaran jasa dan pemantauan progres sangat membantu. Kami selalu tahu tahapan pekerjaan hukum yang sedang berjalan.',
      rating: 5,
      isVerified: true,
      isFeatured: true,
      sortOrder: 3,
    },
  ]);

  // 11. Sample Booking with Proposal
  const booking1 = await Booking.create({
    bookingCode: 'BKG-202601-X9Y',
    customer: customer1._id,
    lawyer: lawyer1._id,
    service: services[3]._id,
    serviceCategory: 'Hukum Bisnis',
    title: 'Review & Penyusunan Ulang Kontrak Distribusi Eksklusif',
    caseDescription:
      'Membutuhkan penelaahan menyeluruh serta revisi 18 halaman draf kontrak distribusi dengan mitra di Jawa dan Sumatera, termasuk klausul jaminan pembayaran dan arbitrase.',
    urgency: 'segera',
    opposingParty: 'PT Distribusi Nusantara Makmur',
    conflictCheckStatus: 'clear',
    status: 'proposal_sent',
  });

  await Proposal.create({
    booking: booking1._id,
    lawyer: lawyer1._id,
    scopeOfWork:
      'Telaah hukum lengkap atas draf kontrak distribusi, identifikasi risiko komersial, penyusunan klausul revisi (redline), serta 2 sesi diskusi finalisasi dengan manajemen.',
    deliverables: [
      'Memo identifikasi risiko kontrak',
      'Dokumen kontrak hasil revisi (tracked changes & clean version)',
      '2x sesi pembahasan finalisasi',
    ],
    estimatedTimeline: '7 hari kerja sejak persetujuan dan pembayaran DP',
    totalFee: 6500000,
    dpFee: 3250000,
    termsNote: 'DP 50% di muka, pelunasan 50% setelah dokumen final diserahkan. Tidak termasuk pendampingan litigasi.',
    status: 'sent',
  });

  await Notification.create([
    {
      user: customer1._id,
      type: 'proposal_sent',
      title: 'Penawaran Jasa Hukum Diterima',
      message: 'Hendra Wijaya mengirim penawaran untuk BKG-202601-X9Y. Silakan tinjau di menu Pemesanan.',
      link: '/customer/bookings',
    },
    {
      user: admin._id,
      type: 'lawyer_registration',
      title: '1 Pengacara Menunggu Verifikasi',
      message: 'Rizky Hidayat, S.H. menunggu peninjauan verifikasi dokumen profesi.',
      link: '/admin/lawyers',
    },
  ]);

  console.log('[Seed] Seed completed successfully!');
  console.log('--- Demo Accounts ---');
  console.log('Admin:    admin@kawanlegal.id / Admin123!');
  console.log('Customer: budi.santoso@email.com / Customer123!');
  console.log('Lawyer:   hendra.wijaya@kawanlegal.id / Lawyer123!');
  console.log('Lawyer (Pending): rizky.hidayat@kawanlegal.id / Lawyer123!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('[Seed Error]', err);
  process.exit(1);
});
