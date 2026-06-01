import { NextResponse } from 'next/server';
import { createWorker } from 'tesseract.js';

export const maxDuration = 60;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: cors });
}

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

    const host = request.headers.get('host') ?? 'localhost:3010';
    const protocol = host.startsWith('localhost') ? 'http' : 'https';
    const langPath = `${protocol}://${host}/tessdata`;

    const worker = await createWorker('eng', 1, {
      langPath,
      cacheMethod: 'none',
      gzip: false,
    });
    const { data: { text } } = await worker.recognize(buffer);
    await worker.terminate();

    return NextResponse.json({ success: true, text: text.trim() }, { headers: cors });

  } catch (error) {
    console.error('OCR Error:', error);
    return NextResponse.json({ error: 'Failed to process receipt' }, { status: 500, headers: cors });
  }
}
