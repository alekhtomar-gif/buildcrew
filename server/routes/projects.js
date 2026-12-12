const express = require('express');
const { body, query } = require('express-validator');
const Project = require('../models/Project');
const { PROJECT_STATUSES } = require('../models/Project');
const Application = require('../models/Application');
const { seedDatabase } = require('../utils/seedData');
const { protect } = require('../middleware/auth');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const {
  handleValidationErrors,
  validateObjectId,
  normalizeSkills,
} = require('../middleware/validate');

const router = express.Router();

const POPULATE_FIELDS = [
  { path: 'creator', select: 'name email department skills githubUrl bio' },
  { path: 'contributors', select: 'name email department skills githubUrl bio' },
];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * @route   GET /api/projects
 * @desc    List projects with optional search, skill, and status filters
 */
router.get(
  '/',
  [
    query('status')
      .optional({ values: 'falsy' })
      .isIn(PROJECT_STATUSES)
      .withMessage(`Status must be one of: ${PROJECT_STATUSES.join(', ')}`),
    handleValidationErrors,
  ],
  asyncHandler(async (req, res) => {
    const { search, skill, status } = req.query;
    const filter = {};

    if (status) {
      filter.status = status;
    }

    if (skill && String(skill).trim()) {
      const skillTerms = String(skill)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      if (skillTerms.length > 0) {
        filter.requiredSkills = {
          $in: skillTerms.map((term) => new RegExp(escapeRegex(term), 'i')),
        };
      }
    }

    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { category: regex },
        { requiredSkills: regex },
      ];
    }

    const projects = await Project.find(filter)
      .populate(POPULATE_FIELDS)
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: projects.length,
      projects,
    });
  })
);

/**
 * @route   GET /api/projects/seed-reset
 * @desc    Reset and repopulate demo seed data on demand
 */
router.get(
  '/seed-reset',
  asyncHandler(async (_req, res) => {
    const summary = await seedDatabase({ reset: true });
    res.json({
      success: true,
      message: 'Demo database reset and seeded successfully',
      ...summary,
    });
  })
);

/**
 * @route   GET /api/projects/:id
 * @desc    Get single project by ID
 */
router.get(
  '/:id',
  validateObjectId('id'),
  asyncHandler(async (req, res) => {
    const project = await Project.findById(req.params.id).populate(POPULATE_FIELDS);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    res.json({
      success: true,
      project,
    });
  })
);

/**
 * @route   POST /api/projects
 * @desc    Create a new project
 */
router.post(
  '/',
  protect,
  [
    body('title').trim().notEmpty().withMessage('Project title is required'),
    body('description').trim().notEmpty().withMessage('Project description is required'),
    body('teamSize')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Team size must be an integer between 1 and 50'),
    body('deadline')
      .optional({ values: 'falsy' })
      .isISO8601()
      .withMessage('Deadline must be a valid ISO date'),
    body('status')
      .optional()
      .isIn(PROJECT_STATUSES)
      .withMessage(`Status must be one of: ${PROJECT_STATUSES.join(', ')}`),
    handleValidationErrors,
  ],
  asyncHandler(async (req, res) => {
    const { title, description, category, requiredSkills, teamSize, deadline, status } = req.body;

    const project = await Project.create({
      title,
      description,
      category: category || 'Software',
      requiredSkills: normalizeSkills(requiredSkills) || [],
      teamSize: teamSize !== undefined ? Number(teamSize) : 4,
      deadline: deadline || undefined,
      status: status || 'Open',
      creator: req.user._id,
      contributors: [],
    });

    await project.populate(POPULATE_FIELDS);

    res.status(201).json({
      success: true,
      project,
    });
  })
);

/**
 * @route   PUT /api/projects/:id
 * @desc    Update a project (creator only)
 */
router.put(
  '/:id',
  protect,
  validateObjectId('id'),
  [
    body('title').optional().trim().notEmpty().withMessage('Project title cannot be empty'),
    body('description')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Project description cannot be empty'),
    body('teamSize')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Team size must be an integer between 1 and 50'),
    body('deadline')
      .optional({ values: 'falsy' })
      .isISO8601()
      .withMessage('Deadline must be a valid ISO date'),
    body('status')
      .optional()
      .isIn(PROJECT_STATUSES)
      .withMessage(`Status must be one of: ${PROJECT_STATUSES.join(', ')}`),
    handleValidationErrors,
  ],
  asyncHandler(async (req, res) => {
    const project = await Project.findById(req.params.id);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (project.creator.toString() !== req.user._id.toString()) {
      throw new AppError('Only the project creator can update this project', 403);
    }

    const { title, description, category, requiredSkills, teamSize, deadline, status } = req.body;

    if (title !== undefined) project.title = title;
    if (description !== undefined) project.description = description;
    if (category !== undefined) project.category = category;
    if (requiredSkills !== undefined) {
      project.requiredSkills = normalizeSkills(requiredSkills) || [];
    }
    if (teamSize !== undefined) project.teamSize = Number(teamSize);
    if (deadline !== undefined) project.deadline = deadline || undefined;
    if (status !== undefined) project.status = status;

    await project.save();
    await project.populate(POPULATE_FIELDS);

    res.json({
      success: true,
      project,
    });
  })
);

/**
 * @route   DELETE /api/projects/:id
 * @desc    Delete a project and its applications (creator only)
 */
router.delete(
  '/:id',
  protect,
  validateObjectId('id'),
  asyncHandler(async (req, res) => {
    const project = await Project.findById(req.params.id);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (project.creator.toString() !== req.user._id.toString()) {
      throw new AppError('Only the project creator can delete this project', 403);
    }

    await Application.deleteMany({ project: project._id });
    await project.deleteOne();

    res.json({
      success: true,
      message: 'Project deleted successfully',
    });
  })
);

module.exports = router;
