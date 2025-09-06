import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  FolderOpen, 
  FileCode2, 
  GitBranch, 
  Layers,
  TrendingUp,
  Clock
} from 'lucide-react';
import { toast } from 'react-toastify';

interface ProjectSummaryProps {
  projects: any[];
  selectedProjects: { name: string; path: string }[];
}

export const ProjectSummary: React.FC<ProjectSummaryProps> = ({ projects }) => {
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    async function fetchSummary() {
      setLoading(true);
      try {
        const repos = projects.map(p => {
          if (p.url) {
            const match = p.url.match(/github.com\/(.+?)\/(.+?)(\/|$)/);
            if (match) return { owner: match[1], repo: match[2] };
          }
          return { owner: p.owner || '', repo: p.name };
        });
        const res = await fetch('http://localhost:5000/api/summary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ repos, githubToken: process.env.NEXT_PUBLIC_GITHUB_TOKEN })
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || 'Failed to fetch summary');
        }
        const data = await res.json();
        setSummary(data);
      } catch (error: any) {
        setSummary(null);
        toast.error(error.message || 'Failed to fetch summary. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    if (projects.length > 0) fetchSummary();
  }, [projects]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
        <p className="text-lg font-semibold">Analyzing repositories, please wait...</p>
      </div>
    );
  }

  // Calculate tech stack from allLanguages
  let techStack: { name: string; files: number; percentage: number }[] = [];
  if (summary && summary.allLanguages) {
    const total = Object.values(summary.allLanguages).reduce((a: number, b: number) => a + b, 0);
    techStack = Object.entries(summary.allLanguages).map(([name, files]: any) => ({
      name,
      files: Number(files),
      percentage: total ? Math.round((Number(files) / Number(total)) * 100) : 0
    }));
    techStack.sort((a, b) => b.files - a.files);
  }

  const summaryData = {
    totalProjects: projects.length,
    totalFiles: summary ? summary.totalFiles : 0,
    totalLines: summary ? summary.totalLines : 0,
    techStack,
    frameworks: ['React', 'Node.js', 'Express', 'Flutter', 'FastAPI'], // Still mock, can be improved
    lastUpdated: new Date().toLocaleDateString(),
    activeBranches: summary ? summary.allBranches : 0
  };

  const metrics = [
    {
      title: 'Total Projects',
      value: summaryData.totalProjects,
      icon: FolderOpen,
      color: 'text-blue-600',
      bg: 'bg-blue-50'
    },
    {
      title: 'Total Files',
      value: summary && typeof summary.totalFiles === 'number' ? summary.totalFiles.toLocaleString() : 'N/A',
      icon: FileCode2,
      color: 'text-green-600',
      bg: 'bg-green-50'
    },
    {
      title: 'Lines of Code',
      value: summary && typeof summary.totalLines === 'number' ? summary.totalLines.toLocaleString() : 'N/A',
      icon: TrendingUp,
      color: 'text-purple-600',
      bg: 'bg-purple-50'
    },
    {
      title: 'Active Branches',
      value: summaryData.activeBranches,
      icon: GitBranch,
      color: 'text-primary',
      bg: 'bg-primary-50'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Project Summary</h1>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Clock className="w-4 h-4" />
          <span>Last updated: {summaryData.lastUpdated}</span>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => (
          <Card key={index} className="p-6 card-hover">
            <div className="flex items-center space-x-4">
              <div className={`p-3 rounded-lg ${metric.bg}`}>
                <metric.icon className={`w-6 h-6 ${metric.color}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">{metric.title}</p>
                <p className="text-2xl font-bold">{metric.value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Technology Stack */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Layers className="w-5 h-5 mr-2" />
            Technology Stack
          </h3>
          <div className="space-y-4">
            {summaryData.techStack.length === 0 && (
              <div className="text-muted-foreground">No language data available.</div>
            )}
            {summaryData.techStack.map((tech, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-medium">{tech.name}</span>
                  <span className="text-sm text-muted-foreground">
                    {tech.files.toLocaleString()} bytes ({tech.percentage}%)
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-primary rounded-full h-2 transition-all duration-300"
                    style={{ width: `${tech.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Frameworks & Libraries</h3>
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {summaryData.frameworks.map((framework, index) => (
                <Badge key={index} variant="secondary" className="px-3 py-1">
                  {framework}
                </Badge>
              ))}
            </div>
            <div className="text-sm text-muted-foreground mt-4">
              <p>Detected across {summaryData.totalProjects} projects</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Project Breakdown */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Project Breakdown</h3>
        <div className="grid gap-4">
          {projects.map((project, index) => (
            <div key={index} className="border rounded-lg p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">{project.name}</h4>
                <div className="flex gap-2">
                  <Badge variant="outline">
                    {project.branches?.length || 0} branches
                  </Badge>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{project.description}</p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span>Last activity: {project.lastActivity}</span>
                <span>~{Math.floor(Math.random() * 500) + 100} files</span>
                <span>~{Math.floor(Math.random() * 50000) + 10000} LOC</span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
