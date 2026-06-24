import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';
import SchoolResponse, { ISchoolResponse } from '../models/SchoolResponse';
import { classifyRisk, classifyOverallRisk } from './riskEngine';

// Actual column headers from the Google Form CSV export
export interface CSVRow {
  'Reporting Month'?: string;
  'What is the name of your school?': string;
  "What is your school's synthetic school code?": string;
  'What is the name of your district?': string;
  'Block Details': string;
  'In which class/classes did you conduct the PBL project?': string;
  'Which subject do you teach?': string;
  'Was the PBL project conducted in your school this month?': string;
  'Was evidence submitted for the completed PBL project?': string;
  'Derived: Total enrollment across Classes 6-8': string;
  'Derived: Total attendance across PBL Science and Math sessions': string;
  [key: string]: string | undefined; // allow other columns
}

/**
 * Parse a CSV file and return normalized school response records.
 * The month is inferred from the filename if not present in the row.
 */
export function parseCSV(filePath: string, defaultMonth?: string): Partial<ISchoolResponse>[] {
  const content = fs.readFileSync(filePath, 'utf-8');

  const rows: CSVRow[] = parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    cast: false,
  });

  // Infer month from filename if not provided
  const fileName = path.basename(filePath, path.extname(filePath)).toLowerCase();
  let month = defaultMonth || '';
  if (!month) {
    if (fileName.includes('july') || fileName.includes('jul')) month = 'July';
    else if (fileName.includes('august') || fileName.includes('aug')) month = 'August';
    else if (fileName.includes('september') || fileName.includes('sep')) month = 'September';
    else month = 'Unknown';
  }

  return rows.map((row) => {
    const enrolled = parseInt(row['Derived: Total enrollment across Classes 6-8'] || '0', 10) || 0;
    const attended = parseInt(row['Derived: Total attendance across PBL Science and Math sessions'] || '0', 10) || 0;
    const participationStatus = parseBoolean(row['Was the PBL project conducted in your school this month?'] || '');
    const evidenceSubmitted = parseBoolean(row['Was evidence submitted for the completed PBL project?'] || '');

    const attendanceRate = enrolled > 0 ? Math.round((attended / enrolled) * 100 * 10) / 10 : 0;
    const participationRate = participationStatus ? 100 : 0;
    const riskStatus = classifyOverallRisk(
      attendanceRate,
      participationRate,
      evidenceSubmitted ? 100 : 0
    );

    const schoolCode = (row["What is your school's synthetic school code?"] || '').trim();
    const schoolName = (row['What is the name of your school?'] || '').trim();
    const district = (row['What is the name of your district?'] || '').trim();
    const block = (row['Block Details'] || '').trim();
    const grade = (row['In which class/classes did you conduct the PBL project?'] || '').trim();
    const subject = (row['Which subject do you teach?'] || '').trim();
    const rowMonth = (row['Reporting Month'] || '').trim();

    return {
      schoolCode,
      schoolName,
      district,
      block,
      month: rowMonth || month,
      grade,
      subject,
      enrolledStudents: enrolled,
      attendedStudents: attended,
      participationStatus,
      evidenceSubmitted,
      attendanceRate,
      participationRate,
      riskStatus,
    };
  });
}

function parseBoolean(val: string): boolean {
  if (!val) return false;
  const v = val.toLowerCase().trim();
  return v === 'true' || v === 'yes' || v === '1';
}

/**
 * Import CSV file into MongoDB. Clears existing records for that month first.
 */
export async function importCSVFile(filePath: string, month?: string): Promise<number> {
  const records = parseCSV(filePath, month);
  if (records.length === 0) return 0;

  const targetMonth = records[0].month;
  // Clear existing data for this month to allow re-import
  await SchoolResponse.deleteMany({ month: targetMonth });
  await SchoolResponse.insertMany(records);
  return records.length;
}
