
import React from 'react';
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

interface ProjectSummaryProps {
  projects: any[];
}

export const ProjectSummary: React.FC<ProjectSummaryProps> = ({ projects }) => {
  // Mock summary data
  const summaryData = {
    totalProjects: projects.length,
    totalFiles: 2847,
    totalLines: 185423,
    techStack: [
      { name: 'TypeScript', files: 142, percentage: 45 },
      { name: 'JavaScript', files: 98, percentage: 31 },
      { name: 'Python', files: 52, percentage: 16 },
      { name: 'CSS/SCSS', files: 25, percentage: 8 }
    ],
    frameworks: ['React', 'Node.js', 'Express', 'Flutter', 'FastAPI'],
    lastUpdated: new Date().toLocaleDateString()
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
      value: summaryData.totalFiles.toLocaleString(),
      icon: FileCode2,
      color: 'text-green-600',
      bg: 'bg-green-50'
    },
    {
      title: 'Lines of Code',
      value: summaryData.totalLines.toLocaleString(),
      icon: TrendingUp,
      color: 'text-purple-600',
      bg: 'bg-purple-50'
    },
    {
      title: 'Active Branches',
      value: projects.reduce((acc, p) => acc + p.branches?.length || 0, 0),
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
            {summaryData.techStack.map((tech, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-medium">{tech.name}</span>
                  <span className="text-sm text-muted-foreground">
                    {tech.files} files ({tech.percentage}%)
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
