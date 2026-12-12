const express = require('express');
const jwt = require('jsonwebtoken');
const { body } = require('express-validator');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const { handleValidationErrors, normalizeSkills } = require('../middleware/validate');

const router = express.Router();

const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });

/**
 * @route   POST /api/auth/register
 * @desc    Register a new student user and return JWT
 */
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('department').optional().isString().trim(),
    body('githubUrl')
      .optional({ values: 'falsy' })
      .isURL({ require_protocol: true })
      .withMessage('GitHub URL must be a valid URL starting with http:// or https://'),
    body('bio')
      .optional()
      .isString()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Bio cannot exceed 500 characters'),
    handleValidationErrors,
  ],
  asyncHandler(async (req, res) => {
    const { name, email, password, department, skills, githubUrl, bio } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new AppError('An account with this email already exists', 409);
    }

    const user = await User.create({
      name,
      email,
      password,
      department: department || '',
      skills: normalizeSkills(skills) || [],
      githubUrl: githubUrl || '',
      bio: bio || '',
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user,
    });
  })
);

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user and return JWT
 */
router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
    handleValidationErrors,
  ],
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      throw new AppError('Invalid email or password', 401);
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user,
    });
  })
);

/**
 * @route   GET /api/auth/me
 * @desc    Get currently authenticated user's profile
 */
router.get('/me', protect, (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
});

module.exports = router;
