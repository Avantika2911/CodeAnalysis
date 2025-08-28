
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { GitBranch, Search, ArrowRight, Zap, Shield, BarChart3, Brain } from 'lucide-react';
import { toast } from 'sonner';

interface DashboardHomeProps {
  gitlabUrl: string;
  setGitlabUrl: (url: string) => void;
  onProjectsFetched: (projects: any[]) => void;
  onNavigate: (tab: string) => void;
}

export const DashboardHome: React.FC<DashboardHomeProps> = ({
  gitlabUrl,
  setGitlabUrl,
  onProjectsFetched,
  onNavigate
}) => {
  const [loading, setLoading] = useState(false);

  const handleFetchProjects = async () => {
    if (!gitlabUrl.trim()) {
      toast.error('Please enter a GitLab URL');
      return;
    }

    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock projects data
      const mockProjects = [
        {
          id: 1,
          name: 'frontend-app',
          description: 'React frontend application',
          branches: ['master', 'develop', 'feature/auth'],
          lastActivity: '2 hours ago'
        },
        {
          id: 2,
          name: 'backend-api',
          description: 'Node.js REST API',
          branches: ['master', 'develop'],
          lastActivity: '1 day ago'
        },
        {
          id: 3,
          name: 'mobile-app',
          description: 'Flutter mobile application',
          branches: ['master', 'feature/ui-update'],
          lastActivity: '3 days ago'
        }
      ];

      onProjectsFetched(mockProjects);
      toast.success(`Found ${mockProjects.length} projects!`);
      onNavigate('projects');
    } catch (error) {
      toast.error('Failed to fetch projects. Please check your URL and try again.');
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: GitBranch,
      title: 'Project Analysis',
      description: 'Deep dive into your GitLab projects and branches'
    },
    {
      icon: Zap,
      title: 'AI-Powered Insights',
      description: 'Get intelligent recommendations for code improvement'
    },
    {
      icon: Shield,
      title: 'Security Scanning',
      description: 'Identify vulnerabilities and security risks'
    },
    {
      icon: BarChart3,
      title: 'Performance Metrics',
      description: 'Track code quality and technical debt'
    }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-6">
        <div className="inline-flex items-center space-x-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium">
          <Zap className="w-4 h-4" />
          <span>AI-Powered Code Analysis</span>
        </div>
        
        <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
          Analyze Your GitLab
          <span className="block hero-gradient bg-clip-text text-transparent">
            Projects
          </span>
        </h1>
        
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Get comprehensive insights into your codebase with AI-powered analysis, 
          security scanning, and intelligent recommendations for improvement.
        </p>
      </div>

      {/* URL Input Section */}
      <Card className="p-8 glass-effect card-hover primary-glow">
        <div className="space-y-4">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-semibold">Get Started</h2>
            <p className="text-muted-foreground">
              Enter your GitLab URL to analyze all projects under that organization
            </p>
          </div>
          
          <div className="flex gap-4 max-w-2xl mx-auto">
            <div className="flex-1">
              <Input
                type="url"
                placeholder="https://gitlab.com/your-organization"
                value={gitlabUrl}
                onChange={(e) => setGitlabUrl(e.target.value)}
                className="h-12 text-base"
                disabled={loading}
              />
            </div>
            <Button 
              onClick={handleFetchProjects}
              disabled={loading}
              size="lg"
              className="h-12 px-8 hero-gradient text-white font-semibold"
            >
              {loading ? (
                <>
                  <Search className="w-5 h-5 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5 mr-2" />
                  Analyze Projects
                </>
              )}
            </Button>
          </div>
        </div>
      </Card>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((feature, index) => (
          <Card key={index} className="p-6 card-hover group">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <Card className="p-6">
        <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
          <div>
            <h3 className="text-lg font-semibold">Ready to dive deeper?</h3>
            <p className="text-muted-foreground">
              Explore advanced features like AST analysis, AI chatbot, and management insights
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => onNavigate('embedding')}>
              <Brain className="w-4 h-4 mr-2" />
              Embedding Setup
            </Button>
            <Button onClick={() => onNavigate('analysis')}>
              View Analysis
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};
