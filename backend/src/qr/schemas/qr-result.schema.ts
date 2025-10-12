import { Schema } from 'mongoose';

export const QRResultSchema = new Schema({
  fileId: { type: String, required: true, index: true },
  pageIndex: { type: Number, required: true },
  qrText: { type: String, default: null, index: true },
  classification: { type: String, required: true, enum: ['Valid', 'Invalid', 'Unreadable', 'Duplicate'] },
  imageBase64: { type: String, required: true },
  createdAt: { type: Date, default: () => new Date() },
});

QRResultSchema.index(
  { qrText: 1, fileId: 1 },
  { unique: true, partialFilterExpression: { qrText: { $type: 'string' } } },
);


