import mongoose, { Model, Schema } from 'mongoose';

export interface EnquiryRecord {
  name: string;
  email: string;
  phone: string;
  tour: string;
  message: string;
  pickupLocation: string;
  passengers: string;
  status: 'Pending' | 'Contacted' | 'Confirmed' | 'Cancelled';
  createdAt: Date;
}

const enquirySchema = new Schema<EnquiryRecord>({
  name: { type: String, required: true },
  email: { type: String, default: '' },
  phone: { type: String, required: true },
  tour: { type: String, default: '' },
  message: { type: String, default: '' },
  pickupLocation: { type: String, default: '' },
  passengers: { type: String, default: '' },
  status: { type: String, enum: ['Pending', 'Contacted', 'Confirmed', 'Cancelled'], default: 'Pending' },
  createdAt: { type: Date, default: Date.now },
});

const Enquiry: Model<EnquiryRecord> =
  (mongoose.models.Enquiry as Model<EnquiryRecord> | undefined) ??
  mongoose.model<EnquiryRecord>('Enquiry', enquirySchema);

export default Enquiry;