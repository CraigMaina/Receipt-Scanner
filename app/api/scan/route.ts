import { NextResponse } from 'next/server';
import vision from '@google-cloud/vision';

export const maxDuration = 30;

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

    const credentials = JSON.parse(process.env.GOOGLE_CREDENTIALS!);
    const client = new vision.ImageAnnotatorClient({ credentials });

    const [result] = await client.textDetection({
      image: { content: buffer.toString('base64') },
    });

    const text = result.fullTextAnnotation?.text ?? '';

    return NextResponse.json({ success: true, text: text.trim() }, { headers: cors });

  } catch (error) {
    console.error('OCR Error:', error);
    return NextResponse.json({ error: 'Failed to process receipt' }, { status: 500, headers: cors });
  }
}
