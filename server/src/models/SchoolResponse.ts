import mongoose, { Schema, Document } from 'mongoose';

export interface ISchoolResponse extends Document {
  schoolCode: string;
  schoolName: string;
  district: string;
  block: string;
  month: string;
  grade: string;
  subject: string;
  enrolledStudents: number;
  attendedStudents: number;
  participationStatus: boolean;
  evidenceSubmitted: boolean;
  attendanceRate: number;
  participationRate: number;
  riskStatus: string;
}

const SchoolResponseSchema = new Schema<ISchoolResponse>(
  {
    schoolCode: { type: String, required: true },
    schoolName: { type: String, required: true },
    district: { type: String, required: true },
    block: { type: String, required: true },
    month: { type: String, required: true },
    grade: { type: String, required: true },
    subject: { type: String, required: true },
    enrolledStudents: { type: Number, required: true, default: 0 },
    attendedStudents: { type: Number, required: true, default: 0 },
    participationStatus: { type: Boolean, required: true, default: false },
    evidenceSubmitted: { type: Boolean, required: true, default: false },
    attendanceRate: { type: Number, default: 0 },
    participationRate: { type: Number, default: 0 },
    riskStatus: { type: String, default: 'Critical' },
  },
  { timestamps: true }
);

// Compound index for efficient filtering
SchoolResponseSchema.index({ month: 1, district: 1, block: 1, grade: 1, subject: 1 });

export default mongoose.model<ISchoolResponse>('SchoolResponse', SchoolResponseSchema);
