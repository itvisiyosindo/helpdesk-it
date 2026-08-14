require('dotenv').config();

const { PrismaClient } = require('@prisma/client');
const { PrismaMariaDb } = require('@prisma/adapter-mariadb');
const bcrypt = require('bcryptjs');

const adapter = new PrismaMariaDb({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'helpdesk',
  connectionLimit: 5,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@helpdesk.com' },
    update: {},
    create: {
      nama: 'Administrator IT',
      email: 'admin@helpdesk.com',
      password: adminPassword,
      role: 'admin',
    },
  });
  console.log('✅ Admin created:', admin.email);

  // Create IT staff (admin role)
  const staffPassword = await bcrypt.hash('staff123', 10);
  const staff = await prisma.user.upsert({
    where: { email: 'budi.it@helpdesk.com' },
    update: {},
    create: {
      nama: 'Budi Santoso',
      email: 'budi.it@helpdesk.com',
      password: staffPassword,
      role: 'admin',
    },
  });
  console.log('✅ IT Staff created:', staff.email);

  // Create sample pegawai
  const pegawaiPassword = await bcrypt.hash('pegawai123', 10);

  const pegawai1 = await prisma.user.upsert({
    where: { email: 'siti@company.com' },
    update: {},
    create: {
      nama: 'Siti Nurhaliza',
      email: 'siti@company.com',
      password: pegawaiPassword,
      role: 'pegawai',
    },
  });

  const pegawai2 = await prisma.user.upsert({
    where: { email: 'andi@company.com' },
    update: {},
    create: {
      nama: 'Andi Prasetyo',
      email: 'andi@company.com',
      password: pegawaiPassword,
      role: 'pegawai',
    },
  });

  const pegawai3 = await prisma.user.upsert({
    where: { email: 'dewi@company.com' },
    update: {},
    create: {
      nama: 'Dewi Kartika',
      email: 'dewi@company.com',
      password: pegawaiPassword,
      role: 'pegawai',
    },
  });

  console.log('✅ Pegawai created:', pegawai1.email, pegawai2.email, pegawai3.email);

  // Create sample tickets
  const tickets = await Promise.all([
    prisma.ticket.create({
      data: {
        userId: pegawai1.id,
        judul: 'Laptop tidak bisa connect WiFi',
        deskripsi: 'Laptop saya tidak bisa terkoneksi ke jaringan WiFi kantor sejak pagi ini. Sudah coba restart tapi tetap tidak bisa.',
        kategori: 'Jaringan',
        prioritas: 'tinggi',
        status: 'baru',
      },
    }),
    prisma.ticket.create({
      data: {
        userId: pegawai2.id,
        judul: 'Permintaan install software Adobe Acrobat',
        deskripsi: 'Saya membutuhkan Adobe Acrobat Pro untuk kebutuhan editing dan signing dokumen PDF.',
        kategori: 'Software',
        prioritas: 'sedang',
        status: 'diproses',
        assignedTo: staff.id,
      },
    }),
    prisma.ticket.create({
      data: {
        userId: pegawai1.id,
        judul: 'Printer lantai 3 error paper jam',
        deskripsi: 'Printer HP LaserJet di lantai 3 terus menunjukkan error paper jam padahal kertas sudah dicek tidak ada yang nyangkut.',
        kategori: 'Hardware',
        prioritas: 'sedang',
        status: 'selesai',
        assignedTo: admin.id,
      },
    }),
    prisma.ticket.create({
      data: {
        userId: pegawai3.id,
        judul: 'Akun email tidak bisa login',
        deskripsi: 'Saya tidak bisa login ke email kantor @company.com. Muncul pesan "Invalid credentials" padahal password sudah benar.',
        kategori: 'Akun & Akses',
        prioritas: 'tinggi',
        status: 'baru',
      },
    }),
    prisma.ticket.create({
      data: {
        userId: pegawai2.id,
        judul: 'Monitor kedua tidak terdeteksi',
        deskripsi: 'Monitor tambahan yang baru dipasang tidak terdeteksi oleh laptop. Kabel sudah dicoba ganti tapi tetap sama.',
        kategori: 'Hardware',
        prioritas: 'rendah',
        status: 'butuh_info',
        assignedTo: staff.id,
      },
    }),
  ]);

  console.log('✅ Sample tickets created:', tickets.length, 'tiket');

  // Create sample comments
  await prisma.ticketComment.createMany({
    data: [
      {
        ticketId: tickets[1].id,
        userId: staff.id,
        isiKomentar: 'Baik, saya akan proses instalasi Adobe Acrobat Pro. Mohon siapkan laptop Anda besok pagi ya.',
      },
      {
        ticketId: tickets[1].id,
        userId: pegawai2.id,
        isiKomentar: 'Siap, besok pagi saya siapkan laptopnya. Terima kasih.',
      },
      {
        ticketId: tickets[2].id,
        userId: admin.id,
        isiKomentar: 'Sudah dicek, ternyata ada kertas yang sobek kecil di dalam roller. Sudah dibersihkan dan printer berfungsi normal kembali.',
      },
      {
        ticketId: tickets[4].id,
        userId: staff.id,
        isiKomentar: 'Bisa diinfokan tipe laptop dan tipe monitor yang digunakan? Apakah menggunakan kabel HDMI atau DisplayPort?',
      },
    ],
  });

  console.log('✅ Sample comments created');
  console.log('');
  console.log('========================================');
  console.log('  Seed selesai! Akun untuk testing:');
  console.log('  Admin:   admin@helpdesk.com / admin123');
  console.log('  IT Staff: budi.it@helpdesk.com / staff123');
  console.log('  Pegawai: siti@company.com / pegawai123');
  console.log('  Pegawai: andi@company.com / pegawai123');
  console.log('  Pegawai: dewi@company.com / pegawai123');
  console.log('========================================');
}

main()
  .catch(function (e) {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async function () {
    await prisma.$disconnect();
  });
