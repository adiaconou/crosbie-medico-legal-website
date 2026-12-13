// Run in the publishing agent with its connected Sites and GitHub clients.
// Upload immutable, published Git objects only. Never use the working tree as input.
class MainAdvanced extends Error {}
async function syncWebsite(tools, checkout, options = {}) {
  // A concurrent push invalidates the plan. Rebuild from current main, including
  // any already-synced releases, before making another fast-forward attempt.
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      return await syncAttempt(tools, checkout, options);
    } catch (err) {
      if (!(err instanceof MainAdvanced) || attempt === 3) throw err;
    }
  }
}
async function syncAttempt(tools, checkout, {deployment, dryRun = false} = {}) {
  const project_id = 'appgprj_6b1d7013e51c8191b67d0779666e5ac5';
  const repository_full_name = 'adiaconou/crosbie-medico-legal-website';
  const branch = 'main';
  const ensure = (ok, message) => { if (!ok) throw Error(message); };
  const sha = id => {
    ensure(/^[0-9a-f]{40}$/.test(id), 'Invalid Git object ID');
    return id;
  };
  const api = async (name, args) => {
    const r = await tools['mcp__codex_apps__' + name](args);
    ensure(!r.isError && r.structuredContent, name + ' failed');
    return r.structuredContent;
  };
  const github = (action, fields = {}) => api('github_' + action, {repository_full_name, ...fields});
  const get = async path => JSON.parse((await api('github_fetch', {
    url: 'https://api.github.com/repos/' + repository_full_name + '/' + path
  })).content);
  const git = async cmd => {
    const r = await tools.exec_command({workdir: checkout, cmd: 'git ' + cmd, max_output_tokens: 80000});
    ensure(r.exit_code === 0, 'Cannot read published source. Refresh the Sites checkout.');
    return r.output.trim();
  };
  const head = async () => sha((await get('git/ref/heads/' + branch)).object.sha);
  const tree = async id => {
    const result = await get('git/trees/' + sha(id) + '?recursive=1');
    ensure(!result.truncated && result.sha === id, 'Incomplete GitHub tree');
    return new Map(result.tree.filter(f => f.type !== 'tree').map(f => [f.path, f]));
  };
  const snapshot = async id => {
    const lines = await git('ls-tree -r ' + sha(id));
    return new Map(lines.split('\n').map(line => {
      const match = line.match(/^(100(?:644|755)) blob ([a-f0-9]{40})\t([a-zA-Z0-9_.@+/-]+)$/);
      ensure(match, 'Unrecognized source path or file type. Review before publishing.');
      const [,mode,hash,path] = match;
      return [path, {mode, type:'blob', sha:hash, path}];
    }));
  };
  const same = (a,b) => a?.sha === b?.sha && a?.mode === b?.mode;

  // Only allow website and maintenance files. Refuse credentials before any uploads.
  const inspect = async entry => {
    const {path, sha:hash} = entry;
    ensure(/^(?:\.gitignore|\.gitattributes|\.openai\/hosting\.json|AGENTS\.md|[\w-]+\.mjs|scripts\/[\w-]+\.[cm]?js|testimonials\.json|dist\/[\w@+./-]+\.(?:js|css|html|xml|txt|webp|png|jpe?g|svg|woff2?|ico|pdf|avif))$/.test(path) &&
      !/(?:^|\/)(?:\.env|\.git(?:\/|$)|\.\.?\/)|(?:^|[/.\-_])(?:credentials?|secrets?|private[-_]?key|passwords?)(?:[.\-_]|$)/i.test(path),
      'Review new public source path: ' + path);
    const pattern = 'BEGIN [A-Z ]*PRIVATE KEY|github_pat_[A-Za-z0-9_]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9_-]{24,}|(AKIA|ASIA)[0-9A-Z]{16}|(password|api[_-]?key|access[_-]?token|client[_-]?secret)["[:space:][:punct:]]{0,4}[:=]["[:space:][:punct:]]{0,4}[[:alnum:]/+_.-]{10,}';
    const scan = await tools.exec_command({workdir: checkout, cmd:
      "set -o pipefail; git cat-file blob " + sha(hash) + " | LC_ALL=C grep -aiE -c '" + pattern + "'"});
    ensure(scan.exit_code === 1 && scan.output.trim() === '0', 'Check for private material in ' + path);
  };
  const upload = async entry => {
    const hash = sha(entry.sha);
    const size = Number(await git('cat-file -s ' + hash));
    ensure(Number.isSafeInteger(size) && size >= 0, 'Invalid asset size');
    let content = '';
    for (let offset=0; offset<size; offset+=36000) {
      const chunk = await git('cat-file blob ' + hash + ' | dd iflag=fullblock bs=36000 skip=' + (offset/36000) + ' count=1 status=none | base64 -w0');
      ensure(chunk.length === 4 * Math.ceil(Math.min(size-offset,36000)/3), 'Incomplete asset: ' + entry.path);
      content += chunk;
    }
    const blob = await github('create_blob', {encoding:'base64', content});
    ensure(blob.sha === hash, 'GitHub blob mismatch: ' + entry.path);
  };

  const repo = await github('get_repo');
  ensure(String(repo.id) === '1494494031' && repo.permissions.push && repo.default_branch === branch, 'Check GitHub repository or access');
  const site = await api('sites_get_site', {project_id});
  ensure(site.access_mode === 'public' && site.status === 'active', 'Site is no longer publicly published');
  let parent = await head();
  const tip = await get('git/commits/' + parent);
  let ancestor = tip, source;
  // Follow only first parents so an unrelated merged branch cannot reset the cursor.
  while (ancestor) {
    source = ancestor.message.match(/^Published site source: ([0-9a-f]{40})$/m)?.[1];
    if (source || !ancestor.parents.length) break;
    ancestor = await get('git/commits/' + sha(ancestor.parents[0].sha));
  }
  ensure(source, 'No previous website import on main');
  const queue = [];
  let cursor, found = false;
  do {
    const page = await api('sites_list_site_versions', {project_id, limit:50, ...(cursor ? {cursor} : {})});
    for (const item of page.items) {
      if (item.source?.commit_sha === source) { found=true; break; }
      if (!item.deployment_id) continue;
      const status = deployment?.id === item.deployment_id ? deployment :
        await api('sites_get_deployment_status', {project_id, deployment_id:item.deployment_id});
      if (status.type !== 'publish' || status.status === 'failed') continue;
      ensure(status.status === 'succeeded' && status.version_id === item.id && status.project_id === project_id,
        'Publication still pending or version mismatch');
      queue.push({version:item.version_number, id:sha(item.source?.commit_sha)});
    }
    cursor = page.cursor;
  } while (!found && cursor);
  ensure(found, 'Last imported source is missing from the version history');
  if (!queue.length) return {branch, head:parent, source, updates:[]};

  let local = await snapshot(source), remote = await tree(tip.tree.sha);
  const updates = [];
  for (const {version,id} of queue.reverse()) {
    const next = await snapshot(id), edits = [], expected = new Map(remote);
    for (const path of new Set([...local.keys(), ...next.keys()])) {
      const before = local.get(path), after = next.get(path), current = remote.get(path);
      if (same(before,after) || same(current,after)) continue;
      ensure(same(before,current), 'Both GitHub and the website changed ' + path + '. Resolve it before syncing.');
      if (after) {
        await inspect(after);
        edits.push(after);
        expected.set(path,after);
      } else {
        edits.push({...before,sha:null});
        expected.delete(path);
      }
    }
    const summary = {version, source:id, paths:edits.map(x=>x.path)};
    if (!dryRun) {
      const replan = () => { throw new MainAdvanced('GitHub main advanced during sync. Retry with the latest main.'); };
      if (await head() !== parent) replan();
      const blobs = [...new Map(edits.filter(x=>x.sha).map(x=>[x.sha,x])).values()];
      for (let i=0; i<blobs.length; i+=3) await Promise.all(blobs.slice(i,i+3).map(upload));
      let treeId = (await get('git/commits/' + parent)).tree.sha;
      if (edits.length) {
        treeId = (await github('create_tree', {base_tree_sha:treeId, tree_elements:edits})).sha;
        const built = await tree(treeId);
        ensure(built.size === expected.size && [...expected].every(([p,f]) => same(f,built.get(p))), 'Unexpected tree changes');
      }
      const message = 'Sync Crosbie Medico-Legal website v' + version + '\n\nPublished site source: ' + id;
      const commit = sha((await github('create_commit', {message, parent_sha:parent, tree_sha:treeId})).sha);
      if (await head() !== parent) replan();
      try {
        const result = await github('update_ref', {branch_name:branch, expected_sha:parent, force:false, sha:commit});
        ensure(result.success, 'Could not update main');
      } catch (error) {
        // An acknowledged race and an ambiguous network failure are both safe
        // to revisit only once a fresh read shows that main has changed.
        if (await head() !== parent) replan();
        throw error;
      }
      if (await head() !== commit) replan();
      summary.commit = parent = commit;
    }
    updates.push(summary);
    remote = expected;
    local = next;
    source = id;
  }
  return {branch, head:parent, source, updates, dryRun};
}
if (typeof module !== 'undefined') module.exports = syncWebsite;
