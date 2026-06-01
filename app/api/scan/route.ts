import { NextResponse } from 'next/server';
import { createWorker } from 'tesseract.js';
import { tmpdir } from 'os';

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('receipt') as File;

    if (!file) {
      return NextResponse.json({ error: 'No receipt image provided' }, { status: 400 });
    }

    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'File must be an image' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const worker = await createWorker('eng', 1, {
      cachePath: tmpdir(),
    });
    const { data: { text } } = await worker.recognize(buffer);
    await worker.terminate();

    return NextResponse.json({ success: true, text: text.trim() });

  } catch (error) {
    console.error('OCR Error:', error);
    return NextResponse.json({ error: 'Failed to process receipt' }, { status: 500 });
  }
}
