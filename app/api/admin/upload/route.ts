import { createHmac } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthorizationError, requireRole } from '@/lib/auth';
import { hasValidOrigin } from '@/lib/csrf';

const cloudinaryResponseSchema = z.object({
  secure_url: z.string().url(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  if (!hasValidOrigin(request)) {
    return NextResponse.json({ success: false, error: 'Invalid request origin.' }, { status: 403 });
  }
  try {
    await requireRole();
    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
      return NextResponse.json({ success: false, error: 'Cloudinary upload is not configured.' }, { status: 503 });
    }
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ success: false, error: 'Choose an image to upload.' }, { status: 400 });
    }
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ success: false, error: 'Upload a JPEG, PNG, or WebP image.' }, { status: 400 });
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ success: false, error: 'Images must be 5 MB or smaller.' }, { status: 400 });
    }
    const signatureBytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const isJpeg = file.type === 'image/jpeg' &&
      signatureBytes[0] === 0xff && signatureBytes[1] === 0xd8 && signatureBytes[2] === 0xff;
    const isPng = file.type === 'image/png' &&
      signatureBytes[0] === 0x89 && signatureBytes[1] === 0x50 &&
      signatureBytes[2] === 0x4e && signatureBytes[3] === 0x47;
    const isWebp = file.type === 'image/webp' &&
      String.fromCharCode(signatureBytes[0], signatureBytes[1], signatureBytes[2], signatureBytes[3]) === 'RIFF' &&
      String.fromCharCode(signatureBytes[8], signatureBytes[9], signatureBytes[10], signatureBytes[11]) === 'WEBP';
    if (!isJpeg && !isPng && !isWebp) {
      return NextResponse.json({ success: false, error: 'The file contents do not match a supported image format.' }, { status: 400 });
    }

    const timestamp = Math.floor(Date.now() / 1000).toString();
    const folder = 'devendra-travels/blog';
    const signature = createHmac('sha1', CLOUDINARY_API_SECRET)
      .update(`folder=${folder}&timestamp=${timestamp}${CLOUDINARY_API_SECRET}`)
      .digest('hex');
    const uploadData = new FormData();
    uploadData.set('file', file);
    uploadData.set('api_key', CLOUDINARY_API_KEY);
    uploadData.set('timestamp', timestamp);
    uploadData.set('folder', folder);
    uploadData.set('signature', signature);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(CLOUDINARY_CLOUD_NAME)}/image/upload`,
      { method: 'POST', body: uploadData }
    );
    if (!response.ok) {
      console.error('Cloudinary rejected blog image upload:', response.status);
      return NextResponse.json({ success: false, error: 'Image upload failed. Try again.' }, { status: 502 });
    }
    const parsed = cloudinaryResponseSchema.safeParse(await response.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Image service returned an invalid response.' }, { status: 502 });
    }
    return NextResponse.json({
      success: true,
      image: {
        url: parsed.data.secure_url,
        width: parsed.data.width,
        height: parsed.data.height,
      },
    });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ success: false, error: error.message }, { status: error.status });
    }
    console.error('Blog image upload error:', error);
    return NextResponse.json({ success: false, error: 'Unable to upload image.' }, { status: 500 });
  }
}
