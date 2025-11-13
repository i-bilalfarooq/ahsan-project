// src/app/api/get-live-traffic/route.ts
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const LOG_FILE = path.join(process.cwd(), 'logs', 'live_traffic.json');

// Store the number of packets already sent to the client
let lastReadPacketCount = 0;

export async function GET() {
  try {
    if (!fs.existsSync(LOG_FILE)) {
      return new NextResponse('Log file not found.', { status: 404 });
    }

    const fileContent = fs.readFileSync(LOG_FILE, 'utf8');
    const lines = fileContent.split('\n').filter(line => line.trim() !== '');

    // If the log file was rotated or reset, start from the beginning
    if (lines.length < lastReadPacketCount) {
      lastReadPacketCount = 0;
    }

    const newPackets = lines.slice(lastReadPacketCount).map(line => {
      try {
        return JSON.parse(line);
      } catch (e) {
        console.error('Error parsing JSON line:', line, e);
        return null;
      }
    }).filter(Boolean); // Filter out any nulls from parsing errors

    lastReadPacketCount = lines.length; // Update the count of packets read

    return NextResponse.json({ packets: newPackets });

  } catch (error) {
    console.error(`Error reading file: ${error}`);
    return new NextResponse('Error reading log file.', { status: 500 });
  }
}
