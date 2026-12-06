const mongoose = require('mongoose');

const siteSettingSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'default', unique: true },
    siteName: { type: String, default: 'Kawan Legal' },
    tagline: { type: String, default: 'Setiap Masalah Hukum Punya Jalan Keluar.' },
    logoUrl: { type: String, default: '' },
    faviconUrl: { type: String, default: '' },
    contactEmail: { type: String, default: 'halo@kawanlegal.id' },
    contactPhone: { type: String, default: '+62 21 5088 2400' },
    contactAddress: {
      type: String,
      default: 'Gedung Graha Hukum Lt. 8, Jl. Jend. Sudirman Kav. 45, Jakarta Selatan 12930',
    },
    operatingHours: { type: String, default: 'Senin – Jumat, 08.30 – 17.30 WIB' },
    socialLinks: {
      instagram: { type: String, default: 'https://instagram.com/kawanlegal.id' },
      linkedin: { type: String, default: 'https://linkedin.com/company/kawanlegal' },
      twitter: { type: String, default: '' },
    },
    seoDefault: {
      metaTitle: { type: String, default: 'Kawan Legal — Platform Layanan Hukum Digital Indonesia' },
      metaDescription: {
        type: String,
        default:
          'Konsultasi hukum online dan pemesanan jasa pengacara profesional terverifikasi di Indonesia.',
      },
    },
    enabledConsultationTypes: {
      chat: { type: Boolean, default: true },
      video: { type: Boolean, default: true },
      phone: { type: Boolean, default: true },
      in_person: { type: Boolean, default: true },
    },
    platformFeePercent: { type: Number, default: 5 },
    cancellationPolicy: {
      type: String,
      default:
        'Pembatalan konsultasi yang dilakukan minimal 24 jam sebelum jadwal dapat mengajukan pengembalian dana 100%. Pembatalan kurang dari 24 jam dikenakan biaya administrasi 25%. Jika pengacara menolak permintaan, dana dikembalikan penuh.',
    },
    maintenanceMode: { type: Boolean, default: false },
    navigation: [
      {
        label: String,
        href: String,
        order: Number,
      },
    ],
    banners: [
      {
        title: String,
        subtitle: String,
        ctaLabel: String,
        ctaHref: String,
        imageUrl: String,
        isActive: { type: Boolean, default: true },
      },
    ],
    footer: {
      aboutText: {
        type: String,
        default:
          'Kawan Legal adalah platform layanan hukum digital yang menghubungkan masyarakat dan pelaku usaha dengan advokat terverifikasi secara transparan dan profesional.',
      },
      copyrightText: {
        type: String,
        default: '© 2026 Kawan Legal. Seluruh hak cipta dilindungi.',
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteSetting', siteSettingSchema);
