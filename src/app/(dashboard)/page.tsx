import React from 'react';
import { MainLayout } from '@/components/shared/layout';
import { Card, Button } from '@/components/ui';
import Link from 'next/link';

export default function Dashboard() {
  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-zinc-500">Manage your website compliance projects.</p>
          </div>
          <Button className="gap-2">
            <span>+</span> New Project
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-0 overflow-hidden">
            <div className="p-6">
              <div className="text-sm text-zinc-500 font-medium mb-1">Total Scans</div>
              <div className="text-3xl font-bold">24</div>
            </div>
          </Card>
          <Card className="p-0 overflow-hidden">
            <div className="p-6">
              <div className="text-sm text-zinc-500 font-medium mb-1">Active Violations</div>
              <div className="text-3xl font-bold text-red-500">128</div>
            </div>
          </Card>
          <Card className="p-0 overflow-hidden">
            <div className="p-6">
              <div className="text-sm text-zinc-500 font-medium mb-1">Compliance Rate</div>
              <div className="text-3xl font-bold text-green-500">84%</div>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-bold">Recent Projects</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[1, 2].map(i => (
              <Card key={i} className="flex justify-between items-center group hover:border-blue-500 transition-colors cursor-pointer">
                <div>
                  <div className="font-bold text-lg">Company Site {i}</div>
                  <div className="text-sm text-zinc-500">Last scan: 2 days ago</div>
                </div>
                <Link href={`/scans/scan-id-${i}`}>
                  <Button variant="secondary">View Report</Button>
                </Link>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </H>
  );
}
