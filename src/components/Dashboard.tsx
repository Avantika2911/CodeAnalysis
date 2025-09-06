import React, { useState } from 'react';
import { DashboardLayout } from './DashboardLayout';
import { DashboardHome } from './DashboardHome';
import { ProjectSelection } from './ProjectSelection';
import { ProjectSummary } from './ProjectSummary';
import { EmbeddingTab } from './EmbeddingTab';
import { ComingSoon } from './ComingSoon';

export const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [githubUrl, setGithubUrl] = useState('');
  const [projects, setProjects] = useState([]);
  const [selectedProjects, setSelectedProjects] = useState([]);
  const [analysisMode, setAnalysisMode] = useState<'all' | 'specific'>('all');

  const handleSelectionChange = (selected: any[], mode: 'all' | 'specific') => {
    setSelectedProjects(selected);
    setAnalysisMode(mode);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardHome 
            githubUrl={githubUrl}
            setGithubUrl={setGithubUrl}
            onProjectsFetched={setProjects}
            onNavigate={(tab) => setActiveTab(tab)}
          />
        );
      case 'projects':
        return <ProjectSelection projects={projects} onNavigate={setActiveTab} onSelectionChange={handleSelectionChange} />;
      case 'summary':
        return <ProjectSummary projects={selectedProjects} selectedProjects={[]} />;
      case 'embedding':
        return <EmbeddingTab selectedProjects={selectedProjects} />;
      case 'ast':
        return <ComingSoon title="AST Analysis" description="Advanced Abstract Syntax Tree visualization and analysis coming soon." />;
      case 'analysis':
        return <ComingSoon title="Analysis Dashboard" description="Comprehensive code analysis results and improvement roadmaps." />;
      case 'chatbot':
        return <ComingSoon title="AI Chatbot" description="Intelligent chatbot to query your codebase knowledge." />;
      case 'documentation':
        return <ComingSoon title="Documentation Generator" description="Automated documentation generation for your projects." />;
      case 'insights':
        return <ComingSoon title="Management Insights" description="Business impact analysis and architectural insights." />;
      default:
        return <DashboardHome githubUrl={githubUrl} setGithubUrl={setGithubUrl} onProjectsFetched={setProjects} onNavigate={(tab) => setActiveTab(tab)} />;
    }
  };

  return (
    <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderTabContent()}
    </DashboardLayout>
  );
};
