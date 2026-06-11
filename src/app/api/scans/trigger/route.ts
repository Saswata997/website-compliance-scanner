import { NextResponse } from 'next/server';
import { ScanService } from '@/services/scan.service';

const scanService = new ScanService();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const scan = await scanService.triggerScan(body.projectId, body.url);
    return NextResponse.json(scan);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
