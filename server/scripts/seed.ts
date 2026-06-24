import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import mongoose from 'mongoose';
import { importCSVFile } from '../src/services/csvImportService';
import Grant from '../src/models/Grant';
import EvidenceAsset from '../src/models/EvidenceAsset';

dotenv.config({ path: path.join(__dirname, '../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mantra4change';
const uploadsDir = path.join(__dirname, '../uploads');

async function seed() {
  console.log('🌱 Starting seed process...');
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connected to MongoDB');

  // Ensure uploads directory exists
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

  // Check for existing CSVs or generate sample data
  const months = ['july', 'august', 'september'];
  for (const m of months) {
    const csvPath = path.join(uploadsDir, `${m}.csv`);
    if (!fs.existsSync(csvPath)) {
      console.log(`📝 Generating sample ${m}.csv...`);
      fs.writeFileSync(csvPath, generateSampleCSV(m));
    }
    console.log(`📂 Importing ${m}.csv...`);
    const count = await importCSVFile(csvPath);
    console.log(`   ✅ Imported ${count} records for ${capitalize(m)}`);
  }

  // Seed grants
  await seedGrants();
  console.log('✅ Grants seeded');

  // Seed evidence assets
  await seedEvidenceAssets();
  console.log('✅ Evidence assets seeded');

  await mongoose.disconnect();
  console.log('🎉 Seeding complete!');
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const DISTRICTS = [
  { name: 'Pune', blocks: ['Haveli', 'Mulshi'] },
  { name: 'Nashik', blocks: ['Niphad', 'Sinnar'] },
  { name: 'Aurangabad', blocks: ['Paithan', 'Gangapur'] },
  { name: 'Solapur', blocks: ['Pandharpur', 'Mohol'] },
  { name: 'Kolhapur', blocks: ['Karveer', 'Hatkanangle'] },
];

const GRADES = ['Grade 6', 'Grade 7', 'Grade 8'];
const SUBJECTS = ['Mathematics', 'Science', 'English'];

// Attendance profiles vary by month to show trends
const MONTH_ATTENDANCE: Record<string, [number, number]> = {
  july: [55, 78],
  august: [65, 85],
  september: [72, 92],
};

function generateSampleCSV(month: string): string {
  const headers = [
    'school_code',
    'school_name',
    'district',
    'block',
    'grade',
    'subject',
    'enrolled_students',
    'attended_students',
    'participation_status',
    'evidence_submitted',
  ];

  const rows: string[] = [headers.join(',')];
  let schoolNum = 1;

  for (const { name: district, blocks } of DISTRICTS) {
    for (const block of blocks) {
      // 4 schools per block
      for (let s = 1; s <= 4; s++) {
        const code = `SCH${String(schoolNum).padStart(3, '0')}`;
        const schoolName = `${block} Primary School ${s}`;
        const grade = GRADES[schoolNum % GRADES.length];
        const subject = SUBJECTS[schoolNum % SUBJECTS.length];
        const enrolled = 25 + Math.floor(Math.random() * 15);
        const [minPct, maxPct] = MONTH_ATTENDANCE[month];
        const attendPct = minPct + Math.random() * (maxPct - minPct);
        const attended = Math.floor(enrolled * (attendPct / 100));

        // Participation is higher in later months
        const participationThreshold = month === 'july' ? 0.6 : month === 'august' ? 0.7 : 0.8;
        const participationStatus = Math.random() < participationThreshold;

        // Evidence slightly lower than participation
        const evidenceThreshold = participationStatus
          ? month === 'july' ? 0.55 : month === 'august' ? 0.65 : 0.75
          : 0.1;
        const evidenceSubmitted = Math.random() < evidenceThreshold;

        rows.push(
          [code, schoolName, district, block, grade, subject, enrolled, attended, participationStatus, evidenceSubmitted].join(',')
        );
        schoolNum++;
      }
    }
  }

  return rows.join('\n');
}

async function seedGrants() {
  await Grant.deleteMany({});
  const grants = [
    {
      grantLabel: 'STEM Education Initiative',
      reportingMonth: 'July',
      allocatedBudget: 5000000,
      utilizedBudget: 3200000,
      milestonesCompleted: 2,
      milestonesPending: 4,
      outcomes: [
        'Teacher training workshops conducted in 3 districts',
        'Learning material kits distributed to 120 schools',
        'Baseline assessment completed for 800 students',
      ],
      risks: [
        'Delayed procurement of science lab equipment',
        'Low teacher attendance in remote blocks',
      ],
    },
    {
      grantLabel: 'STEM Education Initiative',
      reportingMonth: 'August',
      allocatedBudget: 5000000,
      utilizedBudget: 3850000,
      milestonesCompleted: 4,
      milestonesPending: 2,
      outcomes: [
        'PBL sessions conducted in 85% of partner schools',
        'Student project exhibitions held in Pune and Nashik',
        'Midline assessment data collected from 950 students',
      ],
      risks: [
        'Evidence submission below target in Solapur blocks',
        'Transportation challenges in rural areas',
      ],
    },
    {
      grantLabel: 'STEM Education Initiative',
      reportingMonth: 'September',
      allocatedBudget: 5000000,
      utilizedBudget: 4200000,
      milestonesCompleted: 5,
      milestonesPending: 1,
      outcomes: [
        'Endline assessments underway in all 5 districts',
        'Community engagement events held in 40 villages',
        'Program reach expanded to 1,200 students',
      ],
      risks: [
        'Final milestone reporting deadline approaching',
        'Budget utilization requires acceleration',
      ],
    },
    {
      grantLabel: 'Digital Literacy Program',
      reportingMonth: 'July',
      allocatedBudget: 2500000,
      utilizedBudget: 1100000,
      milestonesCompleted: 1,
      milestonesPending: 5,
      outcomes: [
        'Tablet distribution plan finalized',
        'Digital content library curated',
      ],
      risks: [
        'Connectivity challenges in rural schools',
        'Device maintenance protocols not yet established',
      ],
    },
    {
      grantLabel: 'Digital Literacy Program',
      reportingMonth: 'August',
      allocatedBudget: 2500000,
      utilizedBudget: 1800000,
      milestonesCompleted: 3,
      milestonesPending: 3,
      outcomes: [
        '200 tablets distributed across partner schools',
        'Digital literacy curriculum piloted in 20 schools',
      ],
      risks: ['Internet connectivity gaps in 4 blocks'],
    },
    {
      grantLabel: 'Digital Literacy Program',
      reportingMonth: 'September',
      allocatedBudget: 2500000,
      utilizedBudget: 2100000,
      milestonesCompleted: 5,
      milestonesPending: 1,
      outcomes: [
        'Digital lessons integrated in 90% of pilot schools',
        'Teacher digital competency score improved by 40%',
      ],
      risks: ['Final evaluation pending completion'],
    },
  ];

  await Grant.insertMany(grants);
}

async function seedEvidenceAssets() {
  await EvidenceAsset.deleteMany({});
  const assets = [
    { grantLabel: 'STEM Education Initiative', reportingMonth: 'July', imageName: 'workshop_july_01.jpg', imagePath: '/uploads/evidence/workshop_july_01.jpg', mediaType: 'image/jpeg', description: 'Teacher training workshop in Pune district' },
    { grantLabel: 'STEM Education Initiative', reportingMonth: 'July', imageName: 'materials_july_01.jpg', imagePath: '/uploads/evidence/materials_july_01.jpg', mediaType: 'image/jpeg', description: 'Learning material kits being distributed' },
    { grantLabel: 'STEM Education Initiative', reportingMonth: 'August', imageName: 'pbl_session_aug_01.jpg', imagePath: '/uploads/evidence/pbl_session_aug_01.jpg', mediaType: 'image/jpeg', description: 'PBL classroom session in Nashik' },
    { grantLabel: 'STEM Education Initiative', reportingMonth: 'August', imageName: 'exhibition_aug_01.jpg', imagePath: '/uploads/evidence/exhibition_aug_01.jpg', mediaType: 'image/jpeg', description: 'Student project exhibition in Pune' },
    { grantLabel: 'STEM Education Initiative', reportingMonth: 'September', imageName: 'assessment_sep_01.jpg', imagePath: '/uploads/evidence/assessment_sep_01.jpg', mediaType: 'image/jpeg', description: 'Endline assessment in progress' },
    { grantLabel: 'Digital Literacy Program', reportingMonth: 'August', imageName: 'tablets_aug_01.jpg', imagePath: '/uploads/evidence/tablets_aug_01.jpg', mediaType: 'image/jpeg', description: 'Tablet distribution to students' },
    { grantLabel: 'Digital Literacy Program', reportingMonth: 'September', imageName: 'digital_class_sep_01.jpg', imagePath: '/uploads/evidence/digital_class_sep_01.jpg', mediaType: 'image/jpeg', description: 'Digital literacy lesson in progress' },
  ];

  await EvidenceAsset.insertMany(assets);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
