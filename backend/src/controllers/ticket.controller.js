const prisma = require('../config/db');
const path = require('path');
const fs = require('fs');
const XLSX = require('xlsx');

async function getTickets(req, res) {
  try {
    const { status, kategori, prioritas, assigned_to, search, page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {};

    // Pegawai only sees their own tickets
    if (req.user.role === 'pegawai') {
      where.userId = req.user.id;
    }

    if (status) where.status = status;
    if (kategori) where.kategori = kategori;
    if (prioritas) where.prioritas = prioritas;
    if (assigned_to) where.assignedTo = parseInt(assigned_to);
    if (search) {
      where.judul = { contains: search };
    }

    const [tickets, total] = await Promise.all([
      prisma.ticket.findMany({
        where,
        include: {
          user: { select: { id: true, nama: true, email: true } },
          assignee: { select: { id: true, nama: true, email: true } },
          _count: { select: { comments: true, attachments: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      prisma.ticket.count({ where }),
    ]);

    return res.json({
      tickets,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('Get tickets error:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
}

async function createTicket(req, res) {
  try {
    const { judul, deskripsi, kategori, prioritas } = req.body;

    if (!judul || !deskripsi || !kategori) {
      return res.status(400).json({ message: 'Judul, deskripsi, dan kategori wajib diisi.' });
    }

    const ticketData = {
      userId: req.user.id,
      judul,
      deskripsi,
      kategori,
      prioritas: prioritas || 'sedang',
    };

    const ticket = await prisma.ticket.create({
      data: ticketData,
      include: {
        user: { select: { id: true, nama: true, email: true } },
        assignee: { select: { id: true, nama: true, email: true } },
        _count: { select: { comments: true, attachments: true } },
      },
    });

    // Handle file attachments
    if (req.files && req.files.length > 0) {
      const attachments = req.files.map(function (file) {
        return {
          ticketId: ticket.id,
          fileUrl: '/uploads/' + file.filename,
        };
      });

      await prisma.attachment.createMany({ data: attachments });
    }

    // Emit Socket.IO event
    const io = req.app.get('io');
    if (io) {
      const fullTicket = await prisma.ticket.findUnique({
        where: { id: ticket.id },
        include: {
          user: { select: { id: true, nama: true, email: true } },
          assignee: { select: { id: true, nama: true, email: true } },
          attachments: true,
          _count: { select: { comments: true, attachments: true } },
        },
      });
      io.to('admin').emit('ticket:created', fullTicket);
    }

    return res.status(201).json({ message: 'Tiket berhasil dibuat.', ticket });
  } catch (error) {
    console.error('Create ticket error:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
}

async function getTicketById(req, res) {
  try {
    const { id } = req.params;

    const ticket = await prisma.ticket.findUnique({
      where: { id: parseInt(id) },
      include: {
        user: { select: { id: true, nama: true, email: true, role: true } },
        assignee: { select: { id: true, nama: true, email: true } },
        comments: {
          include: {
            user: { select: { id: true, nama: true, email: true, role: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
        attachments: true,
      },
    });

    if (!ticket) {
      return res.status(404).json({ message: 'Tiket tidak ditemukan.' });
    }

    // Pegawai can only see their own tickets
    if (req.user.role === 'pegawai' && ticket.userId !== req.user.id) {
      return res.status(403).json({ message: 'Anda tidak memiliki akses ke tiket ini.' });
    }

    return res.json({ ticket });
  } catch (error) {
    console.error('Get ticket by id error:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
}

async function updateTicket(req, res) {
  try {
    const { id } = req.params;
    const { status, assignedTo } = req.body;

    const ticket = await prisma.ticket.findUnique({ where: { id: parseInt(id) } });

    if (!ticket) {
      return res.status(404).json({ message: 'Tiket tidak ditemukan.' });
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (assignedTo !== undefined) updateData.assignedTo = assignedTo ? parseInt(assignedTo) : null;

    const updatedTicket = await prisma.ticket.update({
      where: { id: parseInt(id) },
      data: updateData,
      include: {
        user: { select: { id: true, nama: true, email: true } },
        assignee: { select: { id: true, nama: true, email: true } },
        _count: { select: { comments: true, attachments: true } },
      },
    });

    // Emit Socket.IO event
    const io = req.app.get('io');
    if (io) {
      io.to('admin').emit('ticket:updated', updatedTicket);
      io.to('user:' + updatedTicket.userId).emit('ticket:updated', updatedTicket);
    }

    return res.json({ message: 'Tiket berhasil diperbarui.', ticket: updatedTicket });
  } catch (error) {
    console.error('Update ticket error:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
}

async function addComment(req, res) {
  try {
    const { id } = req.params;
    const { isiKomentar } = req.body;

    if (!isiKomentar) {
      return res.status(400).json({ message: 'Isi komentar wajib diisi.' });
    }

    const ticket = await prisma.ticket.findUnique({ where: { id: parseInt(id) } });

    if (!ticket) {
      return res.status(404).json({ message: 'Tiket tidak ditemukan.' });
    }

    // Pegawai can only comment on their own tickets
    if (req.user.role === 'pegawai' && ticket.userId !== req.user.id) {
      return res.status(403).json({ message: 'Anda tidak memiliki akses ke tiket ini.' });
    }

    const comment = await prisma.ticketComment.create({
      data: {
        ticketId: parseInt(id),
        userId: req.user.id,
        isiKomentar,
      },
      include: {
        user: { select: { id: true, nama: true, email: true, role: true } },
      },
    });

    // Emit Socket.IO event
    const io = req.app.get('io');
    if (io) {
      const commentData = { ...comment, ticketId: parseInt(id) };
      io.to('admin').emit('ticket:commented', commentData);
      io.to('user:' + ticket.userId).emit('ticket:commented', commentData);
    }

    return res.status(201).json({ message: 'Komentar berhasil ditambahkan.', comment });
  } catch (error) {
    console.error('Add comment error:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
}

async function getStats(req, res) {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [total, baru, diproses, selesai, baruHariIni] = await Promise.all([
      prisma.ticket.count(),
      prisma.ticket.count({ where: { status: 'baru' } }),
      prisma.ticket.count({ where: { status: 'diproses' } }),
      prisma.ticket.count({ where: { status: 'selesai' } }),
      prisma.ticket.count({ where: { status: 'baru', createdAt: { gte: today } } }),
    ]);

    return res.json({ total, baru, diproses, selesai, baruHariIni });
  } catch (error) {
    console.error('Get stats error:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
}

async function exportExcel(req, res) {
  try {
    const { weekStart } = req.query;

    if (!weekStart) {
      return res.status(400).json({ message: 'Parameter weekStart wajib diisi (format: YYYY-MM-DD).' });
    }

    // Calculate week range (Monday to Sunday)
    const startDate = new Date(weekStart);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 7);

    // Fetch tickets in the date range
    const tickets = await prisma.ticket.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
      include: {
        user: { select: { id: true, nama: true, email: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    // Format helper
    function formatTanggal(date) {
      var d = new Date(date);
      var day = String(d.getDate()).padStart(2, '0');
      var month = String(d.getMonth() + 1).padStart(2, '0');
      var year = d.getFullYear();
      return day + '/' + month + '/' + year;
    }

    function formatStatus(status) {
      var map = {
        baru: 'Baru',
        diproses: 'Diproses',
        selesai: 'Selesai',
        ditolak: 'Ditolak',
        butuh_info: 'Butuh Info',
      };
      return map[status] || status;
    }

    function formatPrioritas(p) {
      var map = { rendah: 'Rendah', sedang: 'Sedang', tinggi: 'Tinggi' };
      return map[p] || p;
    }

    // Period label
    var endDisplay = new Date(endDate);
    endDisplay.setDate(endDisplay.getDate() - 1);
    var periodLabel = formatTanggal(startDate) + ' — ' + formatTanggal(endDisplay);

    // Get current year
    var year = startDate.getFullYear();

    // Build worksheet data
    var wsData = [];

    // Row 1: Title
    wsData.push(['REKAP LAPORAN MINGGUAN - TAHUN ' + year, '', '', '', '', '', '', '', '']);
    // Row 2: Subtitle
    wsData.push(['IT HELPDESK - TECHNOLOGY SUPPORT AND DEVELOPMENT', '', '', '', '', '', '', '', '']);
    // Row 3: Reporter (admin yang login)
    wsData.push([req.user.nama + ' | IT Helpdesk Admin', '', '', '', '', '', '', '', '']);
    // Row 4: Period
    wsData.push(['Periode: ' + periodLabel, '', '', '', '', '', '', '', '']);
    // Row 5: Empty spacer
    wsData.push([]);

    // Row 6: Headers
    wsData.push([
      'No.',
      'Tanggal',
      'Nama Pemohon',
      'Judul Tiket',
      'Deskripsi',
      'Kategori',
      'Prioritas',
      'Status',
      'Ditangani Oleh',
    ]);

    // Data rows
    if (tickets.length === 0) {
      wsData.push(['', '', '', '— Tidak ada tiket pada periode ini —', '', '', '', '', '']);
    } else {
      tickets.forEach(function (ticket, index) {
        wsData.push([
          index + 1,
          formatTanggal(ticket.createdAt),
          ticket.user?.nama || '-',
          ticket.judul,
          ticket.deskripsi,
          ticket.kategori,
          formatPrioritas(ticket.prioritas),
          formatStatus(ticket.status),
          req.user.nama,
        ]);
      });
    }

    // Create worksheet
    var ws = XLSX.utils.aoa_to_sheet(wsData);

    // Column widths
    ws['!cols'] = [
      { wch: 5 },   // No
      { wch: 14 },  // Tanggal
      { wch: 22 },  // Nama Pemohon
      { wch: 40 },  // Judul Tiket
      { wch: 50 },  // Deskripsi
      { wch: 16 },  // Kategori
      { wch: 12 },  // Prioritas
      { wch: 14 },  // Status
      { wch: 22 },  // Ditangani Oleh
    ];

    // Merge cells for header rows (A1:I1, A2:I2, A3:I3, A4:I4)
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 8 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 8 } },
      { s: { r: 2, c: 0 }, e: { r: 2, c: 8 } },
      { s: { r: 3, c: 0 }, e: { r: 3, c: 8 } },
    ];

    // Create workbook
    var wb = XLSX.utils.book_new();
    var sheetName = 'Rekap Minggu ' + formatTanggal(startDate).replace(/\//g, '-');
    XLSX.utils.book_append_sheet(wb, ws, sheetName.substring(0, 31));

    // Generate buffer
    var buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    // Generate filename
    var fileName = 'Rekap_Laporan_Mingguan_' + weekStart + '.xlsx';

    // Send file
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="' + fileName + '"');
    res.setHeader('Content-Length', buffer.length);

    return res.send(buffer);
  } catch (error) {
    console.error('Export excel error:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan saat mengekspor data.' });
  }
}

module.exports = { getTickets, createTicket, getTicketById, updateTicket, addComment, getStats, exportExcel };
