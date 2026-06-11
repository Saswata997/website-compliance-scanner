'use client';
import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { MainLayout } from '@/components/shared/layout';
import { Card, Badge, Button } from '@/components/ui';
import { RiskGauge, CategoryCard } from '@/components/features/risk-visuals';

export default function ScanResultsPage() {
  const { id } = useParams();
  const [scan, setScan] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchScan = async () => {
      try {
        const res = await fetch(`/api/scans/${id}/status`);
        const data = await res.json();
        setScan(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchScan();
  }, [id]);

  if (loading) return <MainLayout><div className="flex items-center justify-center h-full text-zinc-500">Loading report...</div></MainLayout>;
  if (!scan) return <MainLayout><div className="flex items-center justify-center h-full text-red-500">Scan not found.</div></MainLayout>;

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex justify-between items-start">
          <div>
            <div className="text-sm text-zinc-500 uppercase tracking-widest mb-1">Analysis Report</div>
            <h1 className="text-4xl font-bold tracking-tight">{scan.url}</h1>
          </div>
          <div className="flex gap-3">
            <Button variant="outline">Share</Button>
            <Button variant="primary">Export PDF</Button>
          </div>
        </div>

        {scan.status !== 'COMPLETED' ? (
          <Card className="flex flex-col items-center justify-center py-12 space-y-4">
            <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
            <div className="text-xl font-medium">Analyzing website assets...</div>
            <div className="text-zinc-500 text-sm">This may take a few minutes.</div>
          </Card>
        ) : (
          <>
            <section className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <Card className="lg:col-span-1 flex items-center justify-center">
                <RiskGauge score={scan.riskScore} />
              </Card>
              <Card className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <CategoryCard title="Legal" score={80} level="MEDIUM" count={4} />
                <CategoryCard title="A11y" score={60} level="HIGH" count={12} />
                <CategoryCard title="Design" score={95} level="LOW" count={2} />
                <CategoryCard title="SEO" score={70} level="MEDIUM" count={8} />
              </Card>
            </section>

            <section className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Violation Log</h2>
                <div className="flex gap-2">
                  <Badge variant="default">All</Badge>
                  <Badge variant="danger">High Risk</Badge>
                </div>
              </div>

              <div className="overflow-hidden rounded-lg border border-border bg-card">
                <table className="w-full text-left text-sm">
                  <thead className="bg-zinc-50 dark:bg-zinc-900 text-zinc-500 uppercase text-xs font-bold">
                    <tr>
                      <th className="px-4 py-3">Severity</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Violation</th>
                      <th className="px-4 py-3">Recommendation</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {[
                      { sev: 'CRITICAL', cat: 'Legal', msg: 'Unlicensed Font: Futura', rec: 'Replace with Inter', color: 'danger' },
                      { sev: 'HIGH', cat: 'A11y', msg: 'Contrast too low on Footer', rec: 'Change to #FFFFFF', color: 'danger' },
                      { sev: 'MEDIUM', cat: 'Design', msg: 'Color Drift: #334455 vs #334456', rec: 'Use design tokens', color: 'warning' },
                    ].map((item, i) => (
                      <tr key={i} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors">
                        <td className="px-4 py-3"><Badge variant={item.color}>{item.sev}</Badge></td>
                        <td className="px-4 py-3">{item.cat}</td>
                        <td className="px-4 py-3 font-medium">{item.msg}</td>
                        <td className="px-4 py-3 text-zinc-500">{item.rec}</td>
                        <td className="px-4 py-3 text-right">
                          <Button variant="secondary" className="text-xs h-8">View Element</Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </MainLayout>
  );
}
