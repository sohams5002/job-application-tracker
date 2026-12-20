/**
 * Seeds the database with synthetic applications so the app can be demoed
 * without any real personal data. Safe to re-run: it clears the collection
 * first, but refuses to run when the collection already has documents unless
 * you pass --force.
 *
 * Usage: npm run seed            (from server/)
 *        npm run seed -- --force
 */
import 'dotenv/config';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { Application } from '../src/models/Application.js';

const MONGO_URI = process.env.MONGO_URI ?? 'mongodb://127.0.0.1:27017/job_tracker';
const force = process.argv.includes('--force');

const today = new Date();
const day = (offset) => {
  const date = new Date(today);
  date.setDate(date.getDate() + offset);
  date.setHours(9, 0, 0, 0);
  return date;
};

// Fictional companies, fictional links. Nothing here is a real application.
const seedApplications = [
  {
    company: 'Northwind Analytics',
    role: 'Backend Engineering Intern',
    type: 'internship',
    source: 'LinkedIn',
    link: 'https://example.com/northwind/backend-intern',
    appliedOn: day(-21),
    deadline: null,
    status: 'Interview',
    notes: 'Two rounds: a 45-minute API design chat, then a take-home. Recruiter said the team is three engineers.',
    history: [
      { status: 'Applied', changedAt: day(-21) },
      { status: 'Assessment', changedAt: day(-16) },
      { status: 'Interview', changedAt: day(-4) },
    ],
  },
  {
    company: 'Bluepeak Systems',
    role: 'Junior Full Stack Developer',
    type: 'full-time',
    source: 'Company careers page',
    link: 'https://example.com/bluepeak/careers/junior-full-stack',
    appliedOn: day(-14),
    deadline: day(3),
    status: 'Assessment',
    notes: 'Take-home due this week: a small REST API with tests. They allow any stack.',
    history: [
      { status: 'Applied', changedAt: day(-14) },
      { status: 'Assessment', changedAt: day(-6) },
    ],
  },
  {
    company: 'Aster Labs',
    role: 'Software Engineer (Fresher)',
    type: 'full-time',
    source: 'Campus portal',
    link: 'https://example.com/aster-labs/jobs/swe-fresher',
    appliedOn: day(-30),
    deadline: day(1),
    status: 'Applied',
    notes: 'Drive closes soon. Profile shortlisted for the online test if marks are above the cutoff.',
    history: [{ status: 'Applied', changedAt: day(-30) }],
  },
  {
    company: 'Meridian Cloud',
    role: 'Frontend Intern',
    type: 'internship',
    source: 'Wellfound',
    link: 'https://example.com/meridian-cloud/frontend-intern',
    appliedOn: day(-9),
    deadline: day(8),
    status: 'Applied',
    notes: 'React and TypeScript. Remote, six months with a conversion conversation at the end.',
    history: [{ status: 'Applied', changedAt: day(-9) }],
  },
  {
    company: 'Harborline Tech',
    role: 'QA Automation Intern',
    type: 'internship',
    source: 'Referral',
    link: '',
    appliedOn: day(-25),
    deadline: null,
    status: 'Rejected',
    notes: 'Rejected after the screening call. They wanted someone available on-site five days a week.',
    history: [
      { status: 'Applied', changedAt: day(-25) },
      { status: 'Interview', changedAt: day(-12) },
      { status: 'Rejected', changedAt: day(-10) },
    ],
  },
  {
    company: 'Kestrel Software',
    role: 'Associate Software Engineer',
    type: 'full-time',
    source: 'Job board',
    link: 'https://example.com/kestrel/associate-swe',
    appliedOn: day(-40),
    deadline: null,
    status: 'Offer',
    notes: 'Offer received. Twelve-month probation, hybrid, three days in office.',
    history: [
      { status: 'Applied', changedAt: day(-40) },
      { status: 'Assessment', changedAt: day(-33) },
      { status: 'Interview', changedAt: day(-20) },
      { status: 'Offer', changedAt: day(-5) },
    ],
  },
  {
    company: 'Pinegrove Data',
    role: 'Data Engineering Intern',
    type: 'internship',
    source: 'LinkedIn',
    link: 'https://example.com/pinegrove/data-intern',
    appliedOn: day(-3),
    deadline: day(12),
    status: 'Applied',
    notes: 'Python, SQL and a little Airflow. Posted two days before I applied, so the applicant count was low.',
    history: [{ status: 'Applied', changedAt: day(-3) }],
  },
  {
    company: 'Silverline Apps',
    role: 'React Developer (Junior)',
    type: 'full-time',
    source: 'Company careers page',
    link: 'https://example.com/silverline/react-junior',
    appliedOn: day(-7),
    deadline: day(5),
    status: 'Assessment',
    notes: 'Timed coding test, 90 minutes, two algorithm questions and one small React task.',
    history: [
      { status: 'Applied', changedAt: day(-7) },
      { status: 'Assessment', changedAt: day(-2) },
    ],
  },
  {
    company: 'Copperfield AI',
    role: 'ML Engineering Intern',
    type: 'internship',
    source: 'Cold email',
    link: '',
    appliedOn: day(-18),
    deadline: null,
    status: 'Applied',
    notes: 'Emailed the founder directly with a short note and a link to a project. No reply yet.',
    history: [{ status: 'Applied', changedAt: day(-18) }],
  },
  {
    company: 'Lumen Works',
    role: 'Platform Engineering Intern',
    type: 'internship',
    source: 'Internshala',
    link: 'https://example.com/lumen-works/platform-intern',
    appliedOn: day(-11),
    deadline: day(-2),
    status: 'Rejected',
    notes: 'Deadline passed without a response, then an automated rejection. The listing was reposted a week later.',
    history: [
      { status: 'Applied', changedAt: day(-11) },
      { status: 'Rejected', changedAt: day(-1) },
    ],
  },
  {
    company: 'Redwood Fintech',
    role: 'Backend Developer (Graduate)',
    type: 'full-time',
    source: 'Naukri',
    link: 'https://example.com/redwood/graduate-backend',
    appliedOn: day(-2),
    deadline: day(20),
    status: 'Applied',
    notes: 'Java and Spring Boot in the description, Python accepted for the first round.',
    history: [{ status: 'Applied', changedAt: day(-2) }],
  },
  {
    company: 'Tidewater Studios',
    role: 'Web Development Intern',
    type: 'internship',
    source: 'Company careers page',
    link: 'https://example.com/tidewater/web-intern',
    appliedOn: day(-6),
    deadline: null,
    status: 'Interview',
    notes: 'Portfolio review scheduled for next week. They asked for a walkthrough of one project end to end.',
    history: [
      { status: 'Applied', changedAt: day(-6) },
      { status: 'Interview', changedAt: day(-1) },
    ],
  },
  {
    company: 'Oakline Consulting',
    role: 'Software Trainee',
    type: 'full-time',
    source: 'Campus portal',
    link: 'https://example.com/oakline/software-trainee',
    appliedOn: day(-45),
    deadline: null,
    status: 'Rejected',
    notes: 'Not selected after the aptitude round. The role was re-advertised for the next batch.',
    history: [
      { status: 'Applied', changedAt: day(-45) },
      { status: 'Assessment', changedAt: day(-38) },
      { status: 'Rejected', changedAt: day(-35) },
    ],
  },
  {
    company: 'Vantage Robotics',
    role: 'Embedded Software Intern',
    type: 'internship',
    source: 'LinkedIn',
    link: 'https://example.com/vantage/embedded-intern',
    appliedOn: day(-5),
    deadline: day(9),
    status: 'Applied',
    notes: 'C and a bit of RTOS. Worth a try even though the listing asks for a hardware elective.',
    history: [{ status: 'Applied', changedAt: day(-5) }],
  },
];

async function run() {
  await connectDB(MONGO_URI);

  const existing = await Application.countDocuments();
  if (existing > 0 && !force) {
    console.log(`[seed] collection already has ${existing} documents; re-run with --force to replace them`);
    await disconnectDB();
    return;
  }

  await Application.deleteMany({});
  const created = await Application.insertMany(seedApplications);
  console.log(`[seed] inserted ${created.length} synthetic applications into ${MONGO_URI}`);

  await disconnectDB();
}

run().catch(async (error) => {
  console.error('[seed] failed', error);
  await disconnectDB();
  process.exit(1);
});
