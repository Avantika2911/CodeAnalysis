const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { analyzeRepo } = require('./analyzeRepo');
const { analyzeRepoFull } = require('./analyzeRepoDetails');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Helper to extract org name from GitHub URL
function extractOrgName(url) {
  try {
    const match = url.match(/github.com\/(.+?)(\/|$)/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

// Endpoint to fetch real GitHub repos
app.post('/api/projects', async (req, res) => {
  const { githubUrl, githubToken } = req.body;
  if (!githubUrl) {
    return res.status(400).json({ error: 'githubUrl is required' });
  }
  const org = extractOrgName(githubUrl);
  if (!org) {
    return res.status(400).json({ error: 'Invalid GitHub URL' });
  }
  try {
    const headers = githubToken ? { Authorization: `token ${githubToken}` } : {};
    const response = await axios.get(`https://api.github.com/orgs/${org}/repos`, { headers });
    const projects = response.data.map(repo => ({
      id: repo.id,
      name: repo.name,
      description: repo.description,
      url: repo.html_url,
      default_branch: repo.default_branch,
      lastActivity: repo.updated_at
    }));
    res.json({ projects });
  } catch (error) {
    console.error('GitHub fetch error:', error.response?.data || error.message, error.stack);
    res.status(500).json({ error: 'Failed to fetch from GitHub', details: error.message });
  }
});

// POST /api/summary - expects { repos: [{ owner, repo }] }
app.post('/api/summary', async (req, res) => {
  console.log('Received /api/summary request:', req.body);
  const { repos, githubToken } = req.body;
  if (!repos || !Array.isArray(repos)) {
    return res.status(400).json({ error: 'repos array required' });
  }
  try {
    let totalFiles = 0;
    let totalLines = 0;
    let allLanguages = {};
    let allBranches = 0;
    const details = [];
    for (const { owner, repo } of repos) {
      const result = await analyzeRepoFull(owner, repo, githubToken);
      totalFiles += result.totalFiles;
      totalLines += result.totalLines;
      allBranches += result.branches.length;
      // Aggregate languages
      for (const [lang, bytes] of Object.entries(result.languages)) {
        allLanguages[lang] = (allLanguages[lang] || 0) + bytes;
      }
      details.push({ owner, repo, ...result });
    }
    res.json({ totalFiles, totalLines, allBranches, allLanguages, details });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
