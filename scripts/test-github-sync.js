// Exercise the publish workflow offline with a temporary source repository and in-memory remote.
const syncWebsite = require('./sync-github.js');
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {execFileSync,spawnSync} = require('node:child_process');
const {mkdtempSync,rmSync,writeFileSync,mkdirSync} = require('node:fs');
const {tmpdir} = require('node:os');
const {join} = require('node:path');

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(),'crosbie-sync-'));
  t.after(()=>rmSync(cwd,{force:true,recursive:true}));
  const git = (...args)=>execFileSync('git',args,{cwd,encoding:'utf8'}).trim();
  git('init','--quiet');
  const versions = [], commits = new Map(), trees = new Map(), moves = [];
  const edit = (file,content) => content === null ? rmSync(join(cwd,file)) : writeFileSync(join(cwd,file),content);
  const release = (content, status='succeeded') => {
    edit('dist/index.html',content);
    git('add','.');
    git('-c','user.name=Test','-c','user.email=test@example.invalid','commit','-qm','Website');
    const id = git('rev-parse','HEAD');
    versions.unshift({source:{commit_sha:id},version_number:versions.length+1,id,deployment_id:id,status});
    return id;
  };
  mkdirSync(join(cwd,'dist'));
  const first = release('one'), oid = n=>n.toString(16).padStart(40,'0');
  let main=oid(1), sequence=10;
  const readme = {type:'blob',mode:'100644',path:'README.md',sha:oid(7)};
  const index = {...readme,path:'dist/index.html',sha:git('rev-parse','HEAD:dist/index.html')};
  trees.set(oid(2), [index,readme]);
  commits.set(main, {tree:{sha:oid(2)},parents:[],message:'Published site source: '+first});
  const handlers = {
    sites_get_site:()=>({status:'active',access_mode:'public'}),
    sites_list_site_versions:()=>({items:versions}),
    sites_get_deployment_status:({deployment_id:id,project_id})=>({project_id,type:'publish',status:versions.find(v=>v.id===id).status,version_id:id}),
    github_get_repo:()=>({id:'1494494031',permissions:{push:true},default_branch:'main'}),
    github_fetch:({url})=>{
      const id = url.split('/').pop().split('?')[0];
      return {content:JSON.stringify(id==='main' ? {object:{sha:main}} :
        commits.get(id) || {sha:id,tree:trees.get(id)})};
    },
    github_create_blob:({content})=>{
      const input=Buffer.from(content,'base64');
      return {sha:execFileSync('git',['hash-object','--stdin'],{cwd,input,encoding:'utf8'}).trim()};
    },
    github_create_tree:({base_tree_sha,tree_elements})=>{
      const files=new Map(trees.get(base_tree_sha).map(f=>[f.path,f]));
      for(const f of tree_elements) f.sha ? files.set(f.path,f) : files.delete(f.path);
      assert.deepEqual(files.get('README.md'),readme);
      const sha=oid(++sequence);
      trees.set(sha,[...files.values()]);
      return {sha};
    },
    github_create_commit:({message,tree_sha,parent_sha})=>{
      const sha=oid(++sequence);
      commits.set(sha,{message,tree:{sha:tree_sha},parents:[{sha:parent_sha}]});
      return {sha};
    },
    github_update_ref:({branch_name,expected_sha,force,sha})=>{
      assert.equal(branch_name,'main');
      assert.equal(force,false);
      assert.equal(expected_sha,main);
      assert.equal(commits.get(sha).parents[0].sha,main);
      moves.push(sha);
      main=sha;
      return {success:true};
    }
  };
  const client = {exec_command:({cmd})=>{
    const r=spawnSync('bash',['-c',cmd],{cwd,encoding:'utf8'});
    return {exit_code:r.status,output:r.stdout};
  }};
  for(const key in handlers) client['mcp__codex_apps__'+key]=args=>({structuredContent:handlers[key](args)});
  return {run:options=>syncWebsite(client,cwd,options),release,edit,index,moves,handlers,advance:()=>{
    const treeId=oid(++sequence);
    const files=trees.get(commits.get(main).tree.sha).slice();
    if (!files.some(f=>f.path==='notes.md')) files.push({...readme,path:'notes.md'});
    trees.set(treeId,files);
    const next=oid(++sequence);
    commits.set(next,{tree:{sha:treeId},parents:[{sha:main}],message:'Edit on GitHub'});
    main=next;
    return next;
  },files:()=>trees.get(commits.get(main).tree.sha),parent:()=>commits.get(main).parents[0].sha};
}

test('sync successful publications in order, skip failed releases and avoid duplicates',async t=>{
  const f=fixture(t);
  assert.deepEqual((await f.run()).updates,[]);
  f.release('broken','failed');
  f.edit('dist/photo.png',Buffer.alloc(80001,255));
  f.release('two');
  f.edit('dist/photo.png',null);
  f.release('three');
  assert.deepEqual((await f.run({dryRun:true})).updates.map(x=>x.version),[3,4]);
  assert.equal(f.moves.length,0);
  assert.deepEqual((await f.run()).updates.map(x=>x.paths),[['dist/index.html','dist/photo.png'],['dist/index.html','dist/photo.png']]);
  assert.deepEqual((await f.run()).updates,[]);
  assert.equal(f.moves.length,2);
});
test('stop on an overlapping edit',async t=>{
  const f=fixture(t);
  f.index.sha='a'.repeat(40);
  f.release('new');
  await assert.rejects(f.run(),/Both GitHub and the website/);
  assert.equal(f.moves.length,0);
});
test('keep a GitHub edit made before sync and one that arrives during the push',async t=>{
  const f=fixture(t), update=f.handlers.github_update_ref;
  f.advance();
  let latest;
  f.handlers.github_update_ref=args=>{
    if(!latest){ latest=f.advance(); throw Error('GitHub ref mismatch'); }
    return update(args);
  };
  f.release('new');
  await f.run();
  assert.equal(f.parent(),latest);
  assert.equal(f.moves.length,1);
  assert(f.files().some(f=>f.path==='notes.md'));
  assert.deepEqual((await f.run()).updates,[]);
});
test('never overwrite a concurrent push',async t=>{
  const f=fixture(t), create=f.handlers.github_create_commit;
  f.handlers.github_create_commit=args=>{f.advance();return create(args)};
  f.release('new');
  await assert.rejects(f.run(),/main advanced/);
  assert.equal(f.moves.length,0);
});
test('block a private file or suspected secret before upload',async t=>{
  for(const file of ['.env','dist/preview.js']){
    const f=fixture(t);
    f.handlers.github_create_blob=()=>assert.fail('unexpected upload');
    f.edit(file,"const token = 'github_"+"pat_"+'x'.repeat(24)+"';");
    f.release('two');
    await assert.rejects(f.run(),/Review new public source path|Check for private material/);
    assert.equal(f.moves.length,0);
  }
});
