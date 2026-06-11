import { prisma } from '@/lib/prisma';

export class ProjectService {
  async createProject(data: { name: string; description?: string; userId: string }) {
    return prisma.project.create({
      data: {
        ...data,
      },
    });
  }

  async getProjects(userId: string) {
    return prisma.project.findMany({
      where: { userId },
      include: { scans: true },
    });
  }

  async getProjectById(id: string) {
    return prisma.project.findUnique({
      where: { id },
      include: { scans: true },
    });
  }
}
