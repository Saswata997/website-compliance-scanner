import { NextResponse } from 'next/server';
import { ProjectService } from '@/services/project.service';

const projectService = new ProjectService();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const project = await projectService.createProject(body);
    return NextResponse.json(project);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
