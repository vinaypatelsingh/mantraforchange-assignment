import mongoose, { Schema, Document } from 'mongoose';

export interface IEvidenceAsset extends Document {
  grantLabel: string;
  reportingMonth: string;
  imageName: string;
  imagePath: string;
  mediaType: string;
  description: string;
}

const EvidenceAssetSchema = new Schema<IEvidenceAsset>(
  {
    grantLabel: { type: String, required: true },
    reportingMonth: { type: String, required: true },
    imageName: { type: String, required: true },
    imagePath: { type: String, required: true },
    mediaType: { type: String, default: 'image/jpeg' },
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

EvidenceAssetSchema.index({ grantLabel: 1, reportingMonth: 1 });

export default mongoose.model<IEvidenceAsset>('EvidenceAsset', EvidenceAssetSchema);
