import mongoose, { Schema, Document } from 'mongoose';

export interface IGrant extends Document {
  grantLabel: string;
  reportingMonth: string;
  allocatedBudget: number;
  utilizedBudget: number;
  milestonesCompleted: number;
  milestonesPending: number;
  outcomes: string[];
  risks: string[];
}

const GrantSchema = new Schema<IGrant>(
  {
    grantLabel: { type: String, required: true },
    reportingMonth: { type: String, required: true },
    allocatedBudget: { type: Number, required: true },
    utilizedBudget: { type: Number, required: true },
    milestonesCompleted: { type: Number, default: 0 },
    milestonesPending: { type: Number, default: 0 },
    outcomes: [{ type: String }],
    risks: [{ type: String }],
  },
  { timestamps: true }
);

GrantSchema.index({ grantLabel: 1, reportingMonth: 1 });

export default mongoose.model<IGrant>('Grant', GrantSchema);
