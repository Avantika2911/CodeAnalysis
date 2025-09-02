const axios = require('axios');

// Analyze a single GitHub repo: get branches, languages, file count, and lines of code
async function analyzeRepoFull(owner, repo, githubToken = null) {
  const headers = githubToken ? { Authorization: `token ${githubToken}` } : {};

  // Get branches
  const branchesRes = await axios.get(`https://api.github.com/repos/${owner}/${repo}/branches`, { headers });
  console.log(`Branches for ${owner}/${repo}:`, branchesRes.data);
  const branches = branchesRes.data.map(b => b.name);

  // Get languages
  const languagesRes = await axios.get(`https://api.github.com/repos/${owner}/${repo}/languages`, { headers });
  console.log(`Languages for ${owner}/${repo}:`, languagesRes.data);
  const languages = languagesRes.data; // { language: bytes, ... }

  // Get the repo's file tree (recursive)
  const treeUrl = `https://api.github.com/repos/${owner}/${repo}/git/trees/HEAD?recursive=1`;
  const treeRes = await axios.get(treeUrl, { headers });
  const files = treeRes.data.tree.filter(item => item.type === 'blob');
  let totalFiles = files.length;
  let totalLines = 0;
  // For demo: only count lines for up to 20 files to avoid rate limits
  for (let i = 0; i < Math.min(files.length, 20); i++) {
    const file = files[i];
    const fileRes = await axios.get(file.url, { headers });
    const content = Buffer.from(fileRes.data.content || '', 'base64').toString('utf-8');
    totalLines += content.split('\n').length;
  }
  if (files.length > 20 && totalLines > 0) {
    totalLines = Math.round(totalLines * (files.length / 20));
  }

  return {
    branches,
    languages,
    totalFiles,
    totalLines
  };
}

module.exports = { analyzeRepoFull };
