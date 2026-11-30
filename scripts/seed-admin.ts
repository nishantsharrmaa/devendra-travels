import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { loadEnvConfig } from '@next/env';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

export async function seedAdmin(): Promise<void> {
  loadEnvConfig(process.cwd());
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  const adminEmail = ADMIN_EMAIL?.trim().toLowerCase();
  const adminName = ADMIN_NAME?.trim() || 'Devendra Travels Admin';
  if (!adminEmail || !ADMIN_PASSWORD) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set before seeding.');
  }
  if (ADMIN_PASSWORD.length < 12 || Buffer.byteLength(ADMIN_PASSWORD, 'utf8') > 72) {
    throw new Error('ADMIN_PASSWORD must be 12 to 72 UTF-8 bytes long.');
  }

  await dbConnect();
  const existingUser = await User.findOne({ email: adminEmail }).select('+passwordHash');
  if (existingUser) {
    if (existingUser.role !== 'admin') {
      throw new Error('The configured admin email belongs to a non-admin account; no changes were made.');
    }
    existingUser.passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    existingUser.active = true;
    await existingUser.save();
    console.log('Administrator credentials updated.');
    return;
  }

  await User.create({
    name: adminName,
    email: adminEmail,
    passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12),
    role: 'admin',
    active: true,
  });
  console.log('Administrator account created.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  seedAdmin()
    .catch((error: unknown) => {
      console.error('Unable to seed administrator:', error);
      process.exitCode = 1;
    })
    .finally(async () => {
      const mongoose = await import('mongoose');
      await mongoose.default.disconnect();
    });
}
