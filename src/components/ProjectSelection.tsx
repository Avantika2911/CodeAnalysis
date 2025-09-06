import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GitBranch, Calendar, Play, CheckCircle2 } from 'lucide-react';

interface Project {
  id: number;
  name: string;
  description: string;
  branches: string[];
  default_branch: string;
  lastActivity: string;
}

interface ProjectSelectionProps {
  projects: Project[];
  onNavigate: (tab: string) => void;
  onSelectionChange: (selected: Project[], mode: 'all' | 'specific') => void;
}

export const ProjectSelection: React.FC<ProjectSelectionProps> = ({ projects, onNavigate, onSelectionChange }) => {
  const [selectedProjects, setSelectedProjects] = useState<Set<number>>(new Set());
  const [selectedBranches, setSelectedBranches] = useState<Record<number, string>>({});
  const [analysisMode, setAnalysisMode] = useState<'all' | 'specific'>('all');

  React.useEffect(() => {
    let selected: Project[];
    if (analysisMode === 'all') {
      selected = projects;
    } else {
      selected = projects.filter(p => selectedProjects.has(p.id));
    }
    onSelectionChange(selected, analysisMode);
  }, [selectedProjects, analysisMode, projects, onSelectionChange]);

  const toggleProject = (projectId: number) => {
    const newSelected = new Set(selectedProjects);
    if (newSelected.has(projectId)) {
      newSelected.delete(projectId);
    } else {
      newSelected.add(projectId);
    }
    setSelectedProjects(newSelected);
  };

  const setBranch = (projectId: number, branch: string) => {
    setSelectedBranches(prev => ({ ...prev, [projectId]: branch }));
  };

  const startAnalysis = () => {
    const selectedData = {
      mode: analysisMode,
      projects: analysisMode === 'all' 
        ? projects.map(p => ({ ...p, branch: 'master' }))
        : Array.from(selectedProjects).map(id => {
            const project = projects.find(p => p.id === id);
            return { 
              ...project, 
              branch: selectedBranches[id] || project?.branches[0] || 'master'
            };
          })
    };
    
    console.log('Starting analysis with:', selectedData);
  };

  if (projects.length === 0) {
    return (
      <div className="text-center py-12">
        <GitBranch className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-semibold mb-2">No Projects Found</h2>
        <p className="text-muted-foreground">Please fetch projects from the dashboard first.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Project & Branch Selection</h1>
        <p className="text-muted-foreground">
          Choose which projects and branches to analyze. You can analyze all projects with default branches or select specific repositories.
        </p>
      </div>

      {/* Analysis Mode Selection */}
      <Card className="p-6">
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Analysis Mode</h2>
          <div className="flex gap-4">
            <Button
              variant={analysisMode === 'all' ? 'default' : 'outline'}
              onClick={() => setAnalysisMode('all')}
              className="flex-1 justify-start"
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              All Projects (Master Branch)
            </Button>
            <Button
              variant={analysisMode === 'specific' ? 'default' : 'outline'}
              onClick={() => setAnalysisMode('specific')}
              className="flex-1 justify-start"
            >
              <GitBranch className="w-4 h-4 mr-2" />
              Specific Projects & Branches
            </Button>
          </div>
        </div>
      </Card>

      {/* Projects List */}
      <div className="grid gap-4">
        {projects.map((project) => {
          // Use project.branches if available, else fallback to [project.default_branch] or ['master']
          const branches = project.branches && project.branches.length > 0
            ? project.branches
            : project.default_branch
              ? [project.default_branch]
              : ['master'];
          return (
            <Card 
              key={project.id} 
              className={`p-6 card-hover transition-all ${
                analysisMode === 'specific' && selectedProjects.has(project.id)
                  ? 'ring-2 ring-primary bg-primary/5'
                  : ''
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold">{project.name}</h3>
                      {analysisMode === 'specific' && (
                        <Button
                          variant={selectedProjects.has(project.id) ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => toggleProject(project.id)}
                        >
                          {selectedProjects.has(project.id) ? 'Selected' : 'Select'}
                        </Button>
                      )}
                    </div>
                    <p className="text-muted-foreground">{project.description}</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      <span>Last activity: {project.lastActivity}</span>
                    </div>
                  </div>
                </div>

                {/* Branch Selection */}
                {(analysisMode === 'all' || selectedProjects.has(project.id)) && (
                  <div className="border-t pt-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-medium">Available Branches:</span>
                      {analysisMode === 'all' && (
                        <Badge variant="secondary">Using master branch</Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {branches.map((branch) => (
                        <Button
                          key={branch}
                          variant={
                            analysisMode === 'all' 
                              ? branch === 'master' ? 'default' : 'outline'
                              : selectedBranches[project.id] === branch ? 'default' : 'outline'
                          }
                          size="sm"
                          onClick={() => {
                            if (analysisMode === 'specific') {
                              setBranch(project.id, branch);
                            }
                          }}
                          disabled={analysisMode === 'all'}
                        >
                          <GitBranch className="w-3 h-3 mr-1" />
                          {branch}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Action Buttons */}
      <Card className="p-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold">Ready to Start Analysis?</h3>
            <p className="text-sm text-muted-foreground">
              {analysisMode === 'all' 
                ? `Analyzing all ${projects.length} projects with master branches`
                : `Analyzing ${selectedProjects.size} selected projects`
              }
            </p>
          </div>
          <div className="flex gap-3">
            <Button 
              onClick={() => onNavigate('summary')}
              disabled={analysisMode === 'specific' && selectedProjects.size === 0}
              size="lg"
              variant="default"
            >
              Project Summary
            </Button>
            <Button 
              onClick={() => onNavigate('embedding')}
              disabled={analysisMode === 'specific' && selectedProjects.size === 0}
              size="lg"
              variant="default"
            >
              Create Embeddings
            </Button>
          </div>
        </div>
          
      {/* Floating Scroll Buttons */}
      <div className="fixed bottom-8 right-8 flex flex-col gap-2 z-50">
        <button
          aria-label="Go to Top"
          className="bg-primary text-white rounded-full shadow-lg p-2 hover:bg-primary/80 transition"
          style={{ width: 36, height: 36 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M5 15l7-7 7 7"/>
          </svg>
        </button>
        <button
          aria-label="Go to Bottom"
          className="bg-primary text-white rounded-full shadow-lg p-2 hover:bg-primary/80 transition"
          style={{ width: 36, height: 36 }}
          onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}
        >
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M19 9l-7 7-7-7"/>
          </svg>
        </button>
      </div>
      </Card>
    </div>
  );
};
