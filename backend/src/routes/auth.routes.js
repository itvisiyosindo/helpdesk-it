const express = require('express');
const { login, register, getProfile, getAdminUsers } = require('../controllers/auth.controller');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.post('/login', login);
router.post('/register', register);
router.get('/profile', authMiddleware, getProfile);
router.get('/admin-users', authMiddleware, getAdminUsers);

module.exports = router;
