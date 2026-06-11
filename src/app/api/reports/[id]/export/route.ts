import { NextResponse } from 'next/server';
import { ReportService } from '@/services/report.service';

const reportService = new ReportService();

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const pdf = await reportService.generatePdfReport(params.id);

    return new NextResponse(pdf, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="Compliance-Report-${params.id}.pdf"`,
      },
    });
  } catch (error) {
    console.error('PDF Export failed:', error);
    return NextResponse.json({ error: 'Failed to generate PDF' }, { status: 500 });
  }
}
