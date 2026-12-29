// Builds the checklist PDF and the social preview image from content.mjs.
// Run `node make-assets.mjs` after changing practice details, branding, the checklist or the domain.
// It needs Google Chrome or Chromium. Set CHROME to the browser path if it is not found.
import {execFileSync} from 'node:child_process';
import {existsSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {practice,groups,site} from './content.mjs';

const chrome=[process.env.CHROME,'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'].find(path=>path && existsSync(path));
if(!chrome)throw new Error('Chrome was not found. Set CHROME to the browser path.');

const assets=resolve('dist/assets');
const asset=name=>pathToFileURL(join(assets,name)).href;
const host=new URL(site).host.replace(/^www\./,'');
const degrees='JD, MHA, MD, FRCPC, FAAEM';

const fonts=`
@font-face{font-family:Display;src:url(${asset('display.woff')}) format('woff')}
@font-face{font-family:Display;font-style:italic;src:url(${asset('italic.woff')}) format('woff')}
@font-face{font-family:DM;font-weight:400;src:url(${asset('DMSans_400Regular.woff')}) format('woff')}
@font-face{font-family:DM;font-weight:700;src:url(${asset('DMSans_700Bold.woff')}) format('woff')}`;

const printStyle=`${fonts}
@page{size:Letter;margin:0}
*{box-sizing:border-box;margin:0}
body{font:400 10.3pt/1.5 DM,sans-serif;color:#23302c;width:8.5in;height:11in;padding:.3in .72in .55in;border-top:6pt solid #123e35;display:flex;flex-direction:column}
a{color:#123c33;font-weight:700;text-decoration:none;border-bottom:1px solid #a17c40}
header{display:flex;justify-content:space-between;align-items:center;padding-bottom:.16in;border-bottom:1px solid #d9e1df}
header img{height:.62in}
header span{color:#8a6a33;font-weight:700;font-size:8.6pt;letter-spacing:.04em;text-transform:uppercase}
h1{font:400 34pt/1.1 Display,serif;color:#123c33;letter-spacing:-.01em}
h2{font:400 20pt/1.2 Display,serif;color:#123c33;margin:.04in 0 .12in}
footer{margin-top:auto;padding-top:.16in;border-top:1px solid #d9e1df;display:flex;justify-content:space-between}`;

const page=(title,label,body)=>`<!DOCTYPE html><html lang="en-CA"><head><meta charset="utf-8"><title>${title}</title><style>${printStyle}</style></head>
<body><header><img src="${asset('brand/Crosbie-Horizontal.svg')}" alt="Crosbie MD·JD Medico-Legal"><span>${label}</span></header>${body}
<footer><a href="mailto:${practice.email}">${practice.email}</a><a href="${site}/">${host}</a></footer></body></html>`;

const checklist=page('Case review checklist | Crosbie Medico-Legal','Resources for counsel',`
<style>
h1{margin-top:.3in}
.intro{margin:.1in 0 .06in}
ul{list-style:none;padding:0}
li{display:flex;gap:.14in;margin:.09in 0}
li::before{content:'';flex:none;width:.14in;height:.14in;border:1.2px solid #8a6a33;margin-top:.03in}
h2{margin-top:.22in;margin-bottom:.06in}
.note{margin-top:.24in;padding:.13in .18in;background:#f3f5ef}
.note strong{display:block;color:#123c33}
</style>
<h1>Case review checklist</h1>
<p class="intro">For lawyers preparing a medical malpractice file. Keep this checklist with your team and agree on a transfer method before sending documents.</p>
${groups.map(([name,items])=>`<h2>${name}</h2><ul>${items.map(item=>`<li>${item}</li>`).join('')}</ul>`).join('')}
<p class="note"><strong>Initial contact</strong>Include the service, jurisdiction, approximate page count and any deadline. Omit names, file numbers, medical details and attachments in your first email.</p>`);

const card=`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${fonts}
*{box-sizing:border-box;margin:0}
html,body{width:1200px;height:630px;overflow:hidden}
body{background:radial-gradient(circle at 20% 10%,#1d5244,#123e35 55%,#0e2f28);color:#f5f6f2;font-family:DM,sans-serif;display:flex;align-items:center;padding:0 72px;gap:64px}
.text{flex:1}
.text img{height:92px;margin-bottom:58px}
.eyebrow{color:#d3b57e;font-weight:700;letter-spacing:.14em;font-size:20px;text-transform:uppercase}
h1{font:400 74px/1.04 Display,serif;margin:20px 0 26px;letter-spacing:-.02em}
h1 em{font-style:italic}
.name{font-size:24px;color:#d7e5df}
.photo{width:340px;height:430px;flex:none;position:relative}
.photo::before{content:'';position:absolute;inset:-18px 18px 18px -18px;border:2px solid #a17c40}
.photo img{position:relative;width:100%;height:100%;object-fit:cover}
</style></head><body>
<div class="text"><img src="${asset('brand/Crosbie-Horizontal-Dark.svg')}" alt="">
<div class="eyebrow">For law firms in Canada and the U.S.</div>
<h1>Medical malpractice<br><em>consulting</em></h1>
<div class="name">Dr. Charlotte Crosbie, ${degrees}</div></div>
<div class="photo"><img src="${asset('charlotte-crosbie.jpg')}" alt=""></div>
</body></html>`;

const work=mkdtempSync(join(tmpdir(),'crosbie-assets-'));
try{
  const run=(args,file)=>{
    const html=join(work,file);
    execFileSync(chrome,['--headless=new','--disable-gpu','--no-first-run','--user-data-dir='+join(work,'chrome-data'),
      '--virtual-time-budget=4000',...args,pathToFileURL(html).href],{stdio:'ignore'});
  };
  for(const [file,html] of [['checklist.html',checklist],['card.html',card]])writeFileSync(join(work,file),html);
  run(['--no-pdf-header-footer','--print-to-pdf='+join(assets,'case-review-checklist.pdf')],'checklist.html');
  run(['--hide-scrollbars','--window-size=1200,630','--screenshot='+join(assets,'social-card.png')],'card.html');
  const pdf='case-review-checklist.pdf';
  const pages=readFileSync(join(assets,pdf),'latin1').match(/\/Type\s*\/Page\b/g)?.length;
  if(pages!==1)throw new Error(pdf+' has '+pages+' pages. Shorten the content or the spacing in make-assets.mjs.');
  console.log('Built the checklist PDF and the social preview image in dist/assets.');
}finally{
  rmSync(work,{recursive:true,force:true});
}
