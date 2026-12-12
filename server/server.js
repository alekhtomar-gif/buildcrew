const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

const connectDB = require('./config/db');
const Project = require('./models/Project');
const { seedDatabase } = require('./utils/seedData');
const authRoutes = require('./routes/auth');
const projectRoutes = require('./routes/projects');
const applicationRoutes = require('./routes/applications');
const { notFound, errorHandler, asyncHandler } = require('./middleware/errorHandler');

const app = express();

// Core middleware
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '1mb' }));

// Health & metadata endpoints
app.get('/', (_req, res) => {
  res.json({
    name: 'BuildCrew API',
    tagline: 'Find your team. Ship real projects.',
    status: 'ok',
  });
});

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'buildcrew-server',
    uptime: process.uptime(),
  });
});

// On-demand demo reset & seed endpoint
app.post(
  '/api/seed',
  asyncHandler(async (_req, res) => {
    const summary = await seedDatabase({ reset: true });
    res.json({
      success: true,
      message: 'Demo database seeded successfully',
      ...summary,
    });
  })
);

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/applications', applicationRoutes);

// 404 & centralized error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    if ((await Project.countDocuments()) === 0) {
      const summary = await seedDatabase({ reset: false });
      console.log(
        `Auto-seeded empty database (${summary.usersCount} users, ${summary.projectsCount} projects, ${summary.applicationsCount} applications).`
      );
    }

    app.listen(PORT, () => {
      console.log(`BuildCrew server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error(`Failed to start server: ${err.message}`);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = app;
