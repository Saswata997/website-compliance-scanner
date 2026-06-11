import React, { useState } from 'react';
import { Button, Card } from '@/components/ui';
import { useRouter } from 'next/navigation';

export default function ProjectsPage() {
  const [url, setUrl] = useState('');
  const [projectName, setProjectName] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleTriggerScan() {
    setLoading(true);
    try {
      // 1. Create Project
      const projectRes = await fetch('/api/projects', {
        method: 'POST',
        body: JSON.stringify({ name: projectName, userId: 'user_123' }),
      });
      const project = await projectRes.json();

      // 2. Trigger Scan
      const scanRes = await fetch('/api/scans/trigger', {
        method: 'POST',
        body: JSON.stringify({ projectId: project.id, url }),
      });
      const scan = await scanRes.json();

      router.push(`/scans/${scan.id}`);
    } catch (err) {
      alert('Failed to start scan');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Compliance Scanner</h1>

      <Card className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Project Name</label>
          <input
            className="w-full p-2 border rounded"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="My Company Website"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Website URL</label>
          <input
            className="w-full p-2 border rounded"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
          />
        </div>
        <Button onClick={handleTriggerScan} disabled={loading}>
          {loading ? 'Starting Scan...' : 'Start Compliance Scan'}
        </Button>
      </Card>
    </div>
  );
}
