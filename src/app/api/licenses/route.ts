import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const licenses = await prisma.fontLicense.findMany();
    return NextResponse.json(licenses);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const license = await prisma.fontLicense.upsert({
      where: { fontFamily: body.fontFamily },
      update: {
        licenseType: body.licenseType,
        licenseUrl: body.licenseUrl,
        recommendedAlternative: body.recommendedAlternative,
      },
      create: {
        fontFamily: body.fontFamily,
        licenseType: body.licenseType,
        licenseUrl: body.licenseUrl,
        recommendedAlternative: body.recommendedAlternative,
      },
    });
    return NextResponse.json(license);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
