const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { analyzeRepo } = require('./analyzeRepo');
const { analyzeRepoFull } = require('./analyzeRepoDetails');
const { spawn } = require('child_process');
const fs = require('fs');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

/**
 * Extract owner (user or org) and repo name from a GitHub URL
 * Example: https://github.com/Avantika2911/git-insight-dash
 * -> { owner: "Avantika2911", repo: "git-insight-dash" }
 */
function extractRepoInfo(url) {
  try {
    const match = url.match(/github\.com\/([^/]+)\/?([^/]*)?/);
    if (!match) return null;
    return {
      owner: match[1],
      repo: match[2] || null, // repo may be missing if only org/user URL is given
    };
  } catch {
    return null;
  }
}

app.post('/api/projects', async (req, res) => {
  const { githubUrl, githubToken } = req.body;
  if (!githubUrl) {
    return res.status(400).json({ error: 'githubUrl is required' });
  }

  const repoInfo = extractRepoInfo(githubUrl);
  if (!repoInfo) {
    return res.status(400).json({ error: 'Invalid GitHub URL' });
  }

  const { owner, repo } = repoInfo;
  const headers = githubToken ? { Authorization: `token ${githubToken}` } : {};

  try {
    let projects = [];
    if (repo) {
      const response = await axios.get(`https://api.github.com/repos/${owner}/${repo}`, { headers });
      const r = response.data;
      // Dynamically determine local path (e.g., based on a base directory)
      const baseDir = 'C:/Users/sameer/OneDrive/Desktop/AvantikaParab/NomuraProject'; // You can make this configurable
      projects = [{
        id: r.id,
        name: r.name,
        description: r.description,
        url: r.html_url,
        default_branch: r.default_branch,
        lastActivity: r.updated_at,
        path: `${baseDir}/${r.name}` // Dynamically set path
      }];
    } else {
      // Try fetching as an org first
      let response;
      try {
        response = await axios.get(`https://api.github.com/orgs/${owner}/repos`, { headers });
      } catch (orgErr) {
        if (orgErr.response && orgErr.response.status === 404) {
          response = await axios.get(`https://api.github.com/users/${owner}/repos`, { headers });
        } else {
          throw orgErr;
        }
      }
      projects = response.data.map(repo => ({
        id: repo.id,
        name: repo.name,
        description: repo.description,
        url: repo.html_url,
        default_branch: repo.default_branch,
        lastActivity: repo.updated_at,
        path: `${baseDir}/${repo.name}` // Dynamically set path
      }));
    }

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

app.post('/api/create-embeddings', async (req, res) => {
  const { projects, modelPath, chunkSize, overlap } = req.body;
  try {
    // Save projects to a temp file
    fs.writeFileSync('projects.json', JSON.stringify(projects));
    // Call Python script
    const py = spawn('python', [
      'create_embeddings.py',
      '--projects', 'projects.json',
      '--model_path', modelPath,
      '--chunk_size', chunkSize || '500',
      '--overlap', overlap || '50'
    ]);
    let output = '';
    let error = '';
    py.stdout.on('data', (data) => { output += data.toString(); });
    py.stderr.on('data', (data) => { error += data.toString(); });
    py.on('close', (code) => {
      if (code === 0) {
        res.json({ success: true, message: output });
      } else {
        res.status(500).json({ success: false, error: error || 'Unknown error' });
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
