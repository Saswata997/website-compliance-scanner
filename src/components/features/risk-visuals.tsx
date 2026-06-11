import React from 'react';
import { Card, Badge } from '@/components/ui';

export function RiskGauge({ score }: { score: number }) {
  const getColor = (s: number) => {
    if (s >= 90) return 'text-green-500';
    if (s >= 70) return 'text-yellow-500';
    if (s >= 40) return 'text-orange-500';
    return 'text-red-500';
  };

  return (
    <div className="relative flex flex-col items-center justify-center p-4">
      <div className="text-6xl font-black tracking-tighter mb-2 transition-colors duration-500" style={{ color: getColor(score) }}>
        {score}
      </div>
      <div className="text-sm font-medium text-zinc-500 uppercase tracking-widest">Overall Score</div>
    </div>
  );
}

export function CategoryCard({ title, score, count, level }: any) {
  const variantMap: any = {
    LOW: 'success',
    MEDIUM: 'warning',
    HIGH: 'danger',
    CRITICAL: 'critical'
  };

  return (
    <Card className="flex flex-col items-center text-center space-y-4">
      <div className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">{title}</div>
      <div className="text-4xl font-bold">{score}</div>
      <Badge variant={variantMap[level]}>{level}</Badge>
      <div className="text-xs text-zinc-400">{count} Issues Found</div>
    </Card>
  );
}
