const express = require('express');
const { body } = require('express-validator');
const Application = require('../models/Application');
const { APPLICATION_STATUSES } = require('../models/Application');
const Project = require('../models/Project');
const { protect } = require('../middleware/auth');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const { handleValidationErrors, validateObjectId } = require('../middleware/validate');

const router = express.Router();

const POPULATE_FIELDS = [
  {
    path: 'project',
    select: 'title status deadline teamSize creator contributors',
    populate: { path: 'creator', select: 'name email department' },
  },
  {
    path: 'applicant',
    select: 'name email department skills githubUrl bio',
  },
];

/**
 * @route   POST /api/applications
 * @desc    Submit a project application (blocks duplicate applications from same user)
 */
router.post(
  '/',
  protect,
  (req, _res, next) => {
    if (!req.body.project && req.body.projectId) {
      req.body.project = req.body.projectId;
    }
    next();
  },
  [
    body('project').isMongoId().withMessage('Valid project ID is required'),
    body('roleApplied').trim().notEmpty().withMessage('Role applied for is required'),
    body('pitchMessage').trim().notEmpty().withMessage('Pitch message is required'),
    handleValidationErrors,
  ],
  asyncHandler(async (req, res) => {
    const { project: projectId, roleApplied, pitchMessage } = req.body;

    const project = await Project.findById(projectId);
    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (project.creator.toString() === req.user._id.toString()) {
      throw new AppError('Project creator cannot apply to their own project', 400);
    }

    if (project.status === 'Completed') {
      throw new AppError('Cannot apply to a completed project', 400);
    }

    const existingApplication = await Application.findOne({
      project: projectId,
      applicant: req.user._id,
    });

    if (existingApplication) {
      throw new AppError('You have already applied to this project', 409);
    }

    const application = await Application.create({
      project: projectId,
      applicant: req.user._id,
      roleApplied,
      pitchMessage,
      status: 'Pending',
    });

    await application.populate(POPULATE_FIELDS);

    res.status(201).json({
      success: true,
      application,
    });
  })
);

/**
 * @route   GET /api/applications/my
 * @desc    Get all applications submitted by the current user
 */
router.get(
  '/my',
  protect,
  asyncHandler(async (req, res) => {
    const applications = await Application.find({ applicant: req.user._id })
      .populate(POPULATE_FIELDS)
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: applications.length,
      applications,
    });
  })
);

/**
 * @route   GET /api/applications/project/:projectId
 * @desc    Get all applications for a specific project (project creator only)
 */
router.get(
  '/project/:projectId',
  protect,
  validateObjectId('projectId'),
  asyncHandler(async (req, res) => {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (project.creator.toString() !== req.user._id.toString()) {
      throw new AppError('Only the project creator can view applications for this project', 403);
    }

    const applications = await Application.find({ project: projectId })
      .populate(POPULATE_FIELDS)
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: applications.length,
      applications,
    });
  })
);

/**
 * @route   PATCH /api/applications/:id
 * @desc    Update application status (creator only); pushes applicant to Project.contributors on 'Accepted'
 */
router.patch(
  '/:id',
  protect,
  validateObjectId('id'),
  [
    body('status')
      .isIn(APPLICATION_STATUSES)
      .withMessage(`Status must be one of: ${APPLICATION_STATUSES.join(', ')}`),
    handleValidationErrors,
  ],
  asyncHandler(async (req, res) => {
    const { status } = req.body;

    const application = await Application.findById(req.params.id);
    if (!application) {
      throw new AppError('Application not found', 404);
    }

    const project = await Project.findById(application.project);
    if (!project) {
      throw new AppError('Associated project not found', 404);
    }

    if (project.creator.toString() !== req.user._id.toString()) {
      throw new AppError('Only the project creator can update application status', 403);
    }

    const previousStatus = application.status;
    application.status = status;
    await application.save();

    if (status === 'Accepted') {
      await Project.findByIdAndUpdate(project._id, {
        $addToSet: { contributors: application.applicant },
      });
    } else if (previousStatus === 'Accepted' && status !== 'Accepted') {
      await Project.findByIdAndUpdate(project._id, {
        $pull: { contributors: application.applicant },
      });
    }

    await application.populate(POPULATE_FIELDS);

    res.json({
      success: true,
      application,
    });
  })
);

module.exports = router;
