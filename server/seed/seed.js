import 'dotenv/config';
import { connect, disconnect } from '../src/config/db.js';
import { Application } from '../src/models/Application.js';

const uri = process.env.MONGO_URI ?? 'mongodb://127.0.0.1:27017/job_tracker';

const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(9, 0, 0, 0);
  return date;
};

const applications = [
  {
    company: 'Northwind Analytics',
    role: 'Backend Engineering Intern',
    type: 'internship',
    source: 'LinkedIn',
    link: 'https://example.com/northwind/backend-intern',
    appliedOn: daysFromNow(-21),
    deadline: null,
    status: 'Interview',
    notes: 'Two rounds: a 45-minute API design chat, then a take-home. Recruiter said the team is three engineers.',
    history: [
      { status: 'Applied', changedAt: daysFromNow(-21) },
      { status: 'Assessment', changedAt: daysFromNow(-16) },
      { status: 'Interview', changedAt: daysFromNow(-4) },
    ],
  },
  {
    company: 'Bluepeak Systems',
    role: 'Junior Full Stack Developer',
    type: 'full-time',
    source: 'Company careers page',
    link: 'https://example.com/bluepeak/careers/junior-full-stack',
    appliedOn: daysFromNow(-14),
    deadline: daysFromNow(3),
    status: 'Assessment',
    notes: 'Take-home due this week: a small REST API with tests. They allow any stack.',
    history: [
      { status: 'Applied', changedAt: daysFromNow(-14) },
      { status: 'Assessment', changedAt: daysFromNow(-6) },
    ],
  },
  {
    company: 'Aster Labs',
    role: 'Software Engineer (Fresher)',
    type: 'full-time',
    source: 'Campus portal',
    link: 'https://example.com/aster-labs/jobs/swe-fresher',
    appliedOn: daysFromNow(-30),
    deadline: daysFromNow(1),
    status: 'Applied',
    notes: 'Drive closes soon. Profile shortlisted for the online test if marks are above the cutoff.',
  },
  {
    company: 'Meridian Cloud',
    role: 'Frontend Intern',
    type: 'internship',
    source: 'Wellfound',
    link: 'https://example.com/meridian-cloud/frontend-intern',
    appliedOn: daysFromNow(-9),
    deadline: daysFromNow(8),
    status: 'Applied',
    notes: 'React and TypeScript. Remote, six months with a conversion conversation at the end.',
  },
  {
    company: 'Harborline Tech',
    role: 'QA Automation Intern',
    type: 'internship',
    source: 'Referral',
    link: '',
    appliedOn: daysFromNow(-25),
    status: 'Rejected',
    notes: 'Rejected after the screening call. They wanted someone on-site five days a week.',
    history: [
      { status: 'Applied', changedAt: daysFromNow(-25) },
      { status: 'Interview', changedAt: daysFromNow(-12) },
      { status: 'Rejected', changedAt: daysFromNow(-10) },
    ],
  },
  {
    company: 'Kestrel Software',
    role: 'Associate Software Engineer',
    type: 'full-time',
    source: 'Job board',
    link: 'https://example.com/kestrel/associate-swe',
    appliedOn: daysFromNow(-40),
    status: 'Offer',
    notes: 'Offer received. Twelve-month probation, hybrid, three days in office.',
    history: [
      { status: 'Applied', changedAt: daysFromNow(-40) },
      { status: 'Assessment', changedAt: daysFromNow(-33) },
      { status: 'Interview', changedAt: daysFromNow(-20) },
      { status: 'Offer', changedAt: daysFromNow(-5) },
    ],
  },
  {
    company: 'Pinegrove Data',
    role: 'Data Engineering Intern',
    type: 'internship',
    source: 'LinkedIn',
    link: 'https://example.com/pinegrove/data-intern',
    appliedOn: daysFromNow(-3),
    deadline: daysFromNow(12),
    status: 'Applied',
    notes: 'Python, SQL and a little Airflow. Posted two days before I applied, so the applicant count was low.',
  },
  {
    company: 'Silverline Apps',
    role: 'React Developer (Junior)',
    type: 'full-time',
    source: 'Company careers page',
    link: 'https://example.com/silverline/react-junior',
    appliedOn: daysFromNow(-7),
    deadline: daysFromNow(5),
    status: 'Assessment',
    notes: 'Timed coding test, 90 minutes, two algorithm questions and one small React task.',
    history: [
      { status: 'Applied', changedAt: daysFromNow(-7) },
      { status: 'Assessment', changedAt: daysFromNow(-2) },
    ],
  },
  {
    company: 'Copperfield AI',
    role: 'ML Engineering Intern',
    type: 'internship',
    source: 'Cold email',
    link: '',
    appliedOn: daysFromNow(-18),
    status: 'Applied',
    notes: 'Emailed the founder directly with a short note and a link to a project. No reply yet.',
  },
  {
    company: 'Lumen Works',
    role: 'Platform Engineering Intern',
    type: 'internship',
    source: 'Internshala',
    link: 'https://example.com/lumen-works/platform-intern',
    appliedOn: daysFromNow(-11),
    deadline: daysFromNow(-2),
    status: 'Rejected',
    notes: 'Deadline passed without a response, then an automated rejection. The listing was reposted a week later.',
    history: [
      { status: 'Applied', changedAt: daysFromNow(-11) },
      { status: 'Rejected', changedAt: daysFromNow(-1) },
    ],
  },
  {
    company: 'Redwood Fintech',
    role: 'Backend Developer (Graduate)',
    type: 'full-time',
    source: 'Naukri',
    link: 'https://example.com/redwood/graduate-backend',
    appliedOn: daysFromNow(-2),
    deadline: daysFromNow(20),
    status: 'Applied',
    notes: 'Java and Spring Boot in the description, Python accepted for the first round.',
  },
  {
    company: 'Tidewater Studios',
    role: 'Web Development Intern',
    type: 'internship',
    source: 'Company careers page',
    link: 'https://example.com/tidewater/web-intern',
    appliedOn: daysFromNow(-6),
    status: 'Interview',
    notes: 'Portfolio review scheduled for next week. They asked for a walkthrough of one project end to end.',
    history: [
      { status: 'Applied', changedAt: daysFromNow(-6) },
      { status: 'Interview', changedAt: daysFromNow(-1) },
    ],
  },
  {
    company: 'Oakline Consulting',
    role: 'Software Trainee',
    type: 'full-time',
    source: 'Campus portal',
    link: 'https://example.com/oakline/software-trainee',
    appliedOn: daysFromNow(-45),
    status: 'Rejected',
    notes: 'Not selected after the aptitude round. The role was re-advertised for the next batch.',
    history: [
      { status: 'Applied', changedAt: daysFromNow(-45) },
      { status: 'Assessment', changedAt: daysFromNow(-38) },
      { status: 'Rejected', changedAt: daysFromNow(-35) },
    ],
  },
  {
    company: 'Vantage Robotics',
    role: 'Embedded Software Intern',
    type: 'internship',
    source: 'LinkedIn',
    link: 'https://example.com/vantage/embedded-intern',
    appliedOn: daysFromNow(-5),
    deadline: daysFromNow(9),
    status: 'Applied',
    notes: 'C and a bit of RTOS. Worth a try even though the listing asks for a hardware elective.',
  },
];

await connect(uri);
await Application.deleteMany({});
await Application.insertMany(applications);
console.log(`seeded ${applications.length} applications`);
await disconnect();
