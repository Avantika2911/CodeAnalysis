const axios = require('axios');

// Analyze a single GitHub repo: count files and lines of code
async function analyzeRepo(owner, repo, githubToken = null) {
  const headers = githubToken ? { Authorization: `token ${githubToken}` } : {};
  // Get the repo's file tree (recursive)
  const treeUrl = `https://api.github.com/repos/${owner}/${repo}/git/trees/HEAD?recursive=1`;
  console.log(`Fetching tree for ${owner}/${repo}`);
  const treeRes = await axios.get(treeUrl, { headers });
  const files = treeRes.data.tree.filter(item => item.type === 'blob');
  console.log(`Found ${files.length} files in ${owner}/${repo}`);
  let totalFiles = files.length;
  let totalLines = 0;

  // For demo: only count lines for up to 20 files to avoid rate limits
  for (let i = 0; i < Math.min(files.length, 20); i++) {
    const file = files[i];
    const fileRes = await axios.get(file.url, { headers });
    const content = Buffer.from(fileRes.data.content || '', 'base64').toString('utf-8');
    totalLines += content.split('\n').length;
  }

  // If you want to estimate for all files, you can extrapolate:
  if (files.length > 20 && totalLines > 0) {
    totalLines = Math.round(totalLines * (files.length / 20));
  }

  return {
    totalFiles,
    totalLines
  };
}

module.exports = { analyzeRepo };
