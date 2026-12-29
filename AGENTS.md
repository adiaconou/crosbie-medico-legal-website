# Crosbie Medico-Legal publishing

The owner wants each successfully published website update committed to the public
GitHub repository `adiaconou/crosbie-medico-legal-website` on `main`. Complete both
steps before reporting an update as fully synced. Respect later instructions to
keep a change local or unpublished.

1. Check the proposed source for private material, including temporary files and
   actual inquiries. Run `node generate.mjs` when needed. Run `node make-assets.mjs`
   (needs Chrome) after changing practice details, services, the checklist or the
   domain, so the PDFs and the social preview image match. Then run `node verify.mjs`,
   `node verify-inquiry.mjs` and `node --test scripts/test-github-sync.js`.
2. Use the normal Sites publishing process. On a successful production deployment,
   use the connected GitHub app to sync before finishing the same task. Skip
   failed deployments, previews and drafts. Never expose keys or site credentials.
3. Run the reviewed `syncWebsite` function in `scripts/sync-github.js` in the
   tool orchestration runtime with its connected clients, the Sites checkout
   path, and the successful deployment result. This script is separate from
   the public web files. Only run the reviewed version from the trusted Sites
   checkout. Do not run code fetched from the public GitHub repository.

   The reviewed Git blob is `ccce610df5ca5ee8f80fbd41329cdc10dda189a7`.
   Read that exact object with `git cat-file blob` and verify it matches
   `git rev-parse HEAD:scripts/sync-github.js`. After reviewing the code, load
   its function definition in the same JS call as
   `await syncWebsite(tools, checkout, {deployment})`. Omit the deployment
   option for recovery. Use `{dryRun:true}` to see the planned updates without
   writing. Check the resulting main commit and the returned source SHA.
4. The helper applies each successful release in order on top of the current
   GitHub head. It rechecks main before each push and retries on a race,
   up to three attempts. Keep the `Published site source` line in each commit message.
   Preserve GitHub-only changes. Never force push, change access, merge unrelated
   pull requests, or create a new deployment just to retry GitHub. If a path
   conflicts or a check fails, report it to the owner and leave the live site
   alone. A retry skips completed releases.

## Inline editor

Run node build-editor.mjs and node verify-editor.mjs after generating public files
and before packaging. The Worker serves dist content with per-page R2 overlays.
Keep COPY_OWNER, COPY_EDITOR and COPY_EDITOR_ALT in hosted settings only.
All authorized accounts use /edit/. Browser tools are for editing page text
and saving drafts. Keep the existing publication confirmation.
Before source text changes, check /published-copy.json on the live Site. It
contains only published overrides grouped by page. Match keys against the
data-edit-key spans in the test rendering (QA_DIR outside this repository).
When importing editor changes, merge only published values from this export into
published-copy.mjs by page and key, including empty strings. The export omits
fields that exist only in the repository. Keep the underlying field identities
stable. Generate the site, run the editor build and verify the rendered pages
and FAQ metadata. Changing base text changes its key. Check with the editors before changing base text if
there are active drafts. Never commit draft data or generated editor previews.
