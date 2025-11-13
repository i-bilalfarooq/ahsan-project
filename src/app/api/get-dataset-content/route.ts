// src/app/api/get-dataset-content/route.ts
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), 'data', 'Monday-WorkingHours.pcap_ISCX.csv');
    const fileContent = fs.readFileSync(filePath, 'utf8');
    return NextResponse.json({ data: fileContent });
  } catch (error) {
    console.error(`Error reading file: ${error}`);
    return new NextResponse('Error reading dataset file from the data directory.', { status: 500 });
  }
}
