const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email dan password wajib diisi.' });
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return res.status(401).json({ message: 'Email atau password salah.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Email atau password salah.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, nama: user.nama },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    const userData = {
      id: user.id,
      nama: user.nama,
      email: user.email,
      role: user.role,
    };

    return res.json({ message: 'Login berhasil.', token, user: userData });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
}

async function register(req, res) {
  try {
    const { nama, email, password, role } = req.body;

    if (!nama || !email || !password) {
      return res.status(400).json({ message: 'Nama, email, dan password wajib diisi.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password minimal 6 karakter.' });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });

    if (existingUser) {
      return res.status(409).json({ message: 'Email sudah terdaftar.' });
    }

    // Only admin can create admin accounts
    let assignedRole = 'pegawai';
    if (role === 'admin') {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Hanya admin yang bisa membuat akun admin.' });
      }
      assignedRole = 'admin';
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        nama,
        email,
        password: hashedPassword,
        role: assignedRole,
      },
    });

    const userData = {
      id: user.id,
      nama: user.nama,
      email: user.email,
      role: user.role,
    };

    return res.status(201).json({ message: 'Registrasi berhasil.', user: userData });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
}

async function getProfile(req, res) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, nama: true, email: true, role: true, createdAt: true },
    });

    if (!user) {
      return res.status(404).json({ message: 'User tidak ditemukan.' });
    }

    return res.json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
}

async function getAdminUsers(req, res) {
  try {
    const users = await prisma.user.findMany({
      where: { role: 'admin' },
      select: { id: true, nama: true, email: true, role: true },
    });

    return res.json({ users });
  } catch (error) {
    console.error('Get admin users error:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
}

module.exports = { login, register, getProfile, getAdminUsers };
