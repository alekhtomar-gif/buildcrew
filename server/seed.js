const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

const connectDB = require('./config/db');
const { seedDatabase } = require('./utils/seedData');

const runSeed = async () => {
  try {
    await connectDB();
    const summary = await seedDatabase({ reset: true });
    console.log(
      `Seed completed: ${summary.usersCount} users, ${summary.projectsCount} projects, ${summary.applicationsCount} applications.`
    );
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

runSeed();
