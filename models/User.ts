import mongoose, { Model, Schema } from 'mongoose';

export type UserRole = 'admin' | 'editor';

export interface UserRecord {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  active: boolean;
  createdAt?: Date;
}

const UserSchema = new Schema<UserRecord>({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin', 'editor'], default: 'editor' },
  active: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

const User: Model<UserRecord> =
  (mongoose.models.User as Model<UserRecord> | undefined) ??
  mongoose.model<UserRecord>('User', UserSchema);

export default User;
