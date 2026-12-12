const User = require('../models/User');
const Project = require('../models/Project');
const Application = require('../models/Application');

async function ensureDemoUser(profile) {
  const existing = await User.findOne({ email: profile.email });
  if (existing) return existing;
  return User.create(profile);
}

/**
 * Populate demo users, 8 realistic student engineering/CS projects, and sample applications.
 * @param {{ reset?: boolean }} options
 */
async function seedDatabase({ reset = false } = {}) {
  if (reset) {
    await Promise.all([
      Application.deleteMany({}),
      Project.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  const creator = await ensureDemoUser({
    name: 'Aarav Sharma',
    email: 'creator@college.edu',
    password: '123456',
    department: 'Computer Science & Engineering',
    skills: ['React', 'Node.js', 'MongoDB', 'System Design', 'Docker'],
    githubUrl: 'https://github.com/aarav-buildcrew',
    bio: 'Final-year CSE lead building distributed campus infrastructure, developer tooling, and applied AI prototypes.',
  });

  const student = await ensureDemoUser({
    name: 'Priya Nair',
    email: 'student@college.edu',
    password: '123456',
    department: 'Information Technology',
    skills: ['React', 'TypeScript', 'Python', 'AI/ML', 'UI/UX'],
    githubUrl: 'https://github.com/priya-buildcrew',
    bio: 'Junior IT builder focused on full-stack TypeScript apps, computer vision pipelines, and clean product design.',
  });

  const projects = await Project.create([
    {
      title: 'CampusPulse — Real-Time Shuttle & Crowd Telemetry',
      category: 'Mobile & IoT',
      description:
        'Live campus mobility platform combining ESP32 GPS + LoRaWAN shuttle beacons with real-time dining hall and library occupancy heatmaps. Includes route ETA prediction, geofenced arrival alerts, and an admin fleet health console.',
      requiredSkills: ['React', 'Node.js', 'MongoDB', 'IoT', 'UI/UX'],
      teamSize: 4,
      deadline: new Date('2027-03-15T23:59:59Z'),
      status: 'Open',
      creator: creator._id,
      contributors: [student._id],
    },
    {
      title: 'LabSync — Autonomous PCB Solder Defect Inspector',
      category: 'AI / ML & Hardware',
      description:
        'Edge computer-vision rig for the university electronics lab that captures high-DPI macro board imagery on a Raspberry Pi 5 and flags cold joints, solder bridges, and tombstoned SMD components in under 1.8 seconds.',
      requiredSkills: ['Python', 'AI/ML', 'IoT', 'OpenCV', 'FastAPI'],
      teamSize: 4,
      deadline: new Date('2027-02-28T23:59:59Z'),
      status: 'In Progress',
      creator: creator._id,
      contributors: [student._id],
    },
    {
      title: 'PeerReview AI — Automated Code & Capstone Rubric Studio',
      category: 'Developer Tools',
      description:
        'Git-integrated review workspace where student capstone teams run static complexity checks, architecture diagram linting, and rubric-aligned LLM feedback before faculty grading milestones.',
      requiredSkills: ['TypeScript', 'React', 'Node.js', 'AI/ML', 'PostgreSQL'],
      teamSize: 5,
      deadline: new Date('2027-04-10T23:59:59Z'),
      status: 'Open',
      creator: creator._id,
      contributors: [],
    },
    {
      title: 'AeroGrid — Campus Solar Microgrid Forecasting Portal',
      category: 'Energy & IoT',
      description:
        'Real-time telemetry and anomaly forecasting dashboard for the Mechanical Engineering rooftop solar testbed. Streams inverter voltage, battery SoC, and cloud-cover generation forecasts over WebSockets.',
      requiredSkills: ['React', 'Node.js', 'IoT', 'WebSockets', 'UI/UX'],
      teamSize: 4,
      deadline: new Date('2027-03-30T23:59:59Z'),
      status: 'Open',
      creator: creator._id,
      contributors: [],
    },
    {
      title: 'SignBridge — Low-Latency ASL Lecture Captioner',
      category: 'AI / ML & Accessibility',
      description:
        'Browser and mobile companion using MediaPipe hand-pose landmarks and temporal transformer models to translate sign language gestures into real-time speech and searchable lecture transcripts.',
      requiredSkills: ['Python', 'AI/ML', 'React', 'WebRTC', 'UI/UX'],
      teamSize: 4,
      deadline: new Date('2027-05-01T23:59:59Z'),
      status: 'Open',
      creator: creator._id,
      contributors: [],
    },
    {
      title: 'NeuroNote — Spaced-Repetition Graph for Engineering Exams',
      category: 'EdTech SaaS',
      description:
        'Interactive knowledge-graph study app that converts lecture PDFs and circuit diagrams into active-recall flashcards and adaptive FSRS review schedules shared across study cohorts.',
      requiredSkills: ['React', 'TypeScript', 'Node.js', 'MongoDB', 'UI/UX'],
      teamSize: 3,
      deadline: new Date('2027-04-22T23:59:59Z'),
      status: 'In Progress',
      creator: creator._id,
      contributors: [],
    },
    {
      title: 'RoverMesh — Multi-Robot SLAM Telemetry Visualizer',
      category: 'Robotics & Systems',
      description:
        'WebGL 3D point-cloud and path-planning visualizer for the autonomous rover club, streaming ROS2 topic telemetry over rosbridge so operators can inspect LiDAR maps and battery budgets live.',
      requiredSkills: ['Python', 'React', 'ROS2', 'IoT', 'TypeScript'],
      teamSize: 5,
      deadline: new Date('2027-05-18T23:59:59Z'),
      status: 'Open',
      creator: creator._id,
      contributors: [],
    },
    {
      title: 'DormSwap — Verified Campus Lab Kit & Gear Exchange',
      category: 'Campus Marketplace',
      description:
        'University-email-gated lending marketplace for oscilloscopes, Arduino kits, graphing calculators, and textbooks with QR handoff verification and automated return reminders.',
      requiredSkills: ['React', 'Node.js', 'MongoDB', 'UI/UX', 'Express'],
      teamSize: 3,
      deadline: new Date('2027-01-20T23:59:59Z'),
      status: 'In Progress',
      creator: creator._id,
      contributors: [student._id],
    },
  ]);

  const applications = await Application.create([
    {
      project: projects[0]._id, // CampusPulse (Accepted)
      applicant: student._id,
      roleApplied: 'Frontend & Map UI Engineer',
      pitchMessage:
        'Built real-time Leaflet/Mapbox transit overlays for our freshman hackathon and can craft the live shuttle tracker UI.',
      status: 'Accepted',
    },
    {
      project: projects[1]._id, // LabSync (Accepted)
      applicant: student._id,
      roleApplied: 'Computer Vision Engineer',
      pitchMessage:
        'Trained a quantized YOLOv8 defect classifier for our robotics lab that runs at 24 FPS on edge ARM devices.',
      status: 'Accepted',
    },
    {
      project: projects[2]._id, // PeerReview AI (Pending)
      applicant: student._id,
      roleApplied: 'TypeScript Full-Stack Developer',
      pitchMessage:
        'Experienced with TypeScript AST parsing and inline diff annotations; excited to build the rubric feedback viewer.',
      status: 'Pending',
    },
    {
      project: projects[4]._id, // SignBridge (Pending)
      applicant: student._id,
      roleApplied: 'ML Pipeline & UI Designer',
      pitchMessage:
        'Worked with MediaPipe landmarks in Python and can bridge the inference stream cleanly to a React frontend.',
      status: 'Pending',
    },
    {
      project: projects[3]._id, // AeroGrid (Rejected)
      applicant: student._id,
      roleApplied: 'Embedded Firmware Engineer',
      pitchMessage:
        'Interested in helping with the solar inverter serial ingestion and telemetry charting.',
      status: 'Rejected',
    },
  ]);

  return {
    usersCount: 2,
    projectsCount: projects.length,
    applicationsCount: applications.length,
  };
}

module.exports = { seedDatabase };
