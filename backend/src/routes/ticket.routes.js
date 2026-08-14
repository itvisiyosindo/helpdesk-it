const express = require('express');
const multer = require('multer');
const path = require('path');
const authMiddleware = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const {
  getTickets,
  createTicket,
  getTicketById,
  updateTicket,
  addComment,
  getStats,
  exportExcel,
} = require('../controllers/ticket.controller');

const router = express.Router();

// Multer storage configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, 'ticket-' + uniqueSuffix + ext);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|xlsx|txt/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname || mimetype) {
      return cb(null, true);
    }
    cb(new Error('Tipe file tidak diizinkan.'));
  },
});

// All routes require authentication
router.use(authMiddleware);

router.get('/stats', adminOnly, getStats);
router.get('/export', adminOnly, exportExcel);
router.get('/', getTickets);
router.post('/', upload.array('attachments', 5), createTicket);
router.get('/:id', getTicketById);
router.patch('/:id', adminOnly, updateTicket);
router.post('/:id/comments', addComment);

module.exports = router;
