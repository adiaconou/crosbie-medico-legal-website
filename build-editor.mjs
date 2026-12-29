import fs from 'node:fs'
import {pages} from './generate.mjs'
import {renderPage} from './copy-render.mjs'
const files={}
for(const path of fs.readdirSync('dist',{recursive:true})){
  if(/^(server|\.openai)\//.test(path)||!fs.statSync('dist/'+path).isFile())continue
  if(path.endsWith('index.html')){
    const route='/'+path.slice(0,-10)
    if(!pages[route])pages[route]={html:fs.readFileSync('dist/'+path,'utf8'),keys:[],answers:{},related:[]}
  }else files['/'+path]=fs.readFileSync('dist/'+path).toString('base64')
}
const client=fs.readFileSync('editor.mjs','utf8')
fs.mkdirSync('dist/server',{recursive:true})
fs.mkdirSync('dist/.openai',{recursive:true})
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
fs.writeFileSync('dist/server/index.js','const {files,pages,client}='+JSON.stringify({files,pages,client})+';\n'+renderPage.toString()+'\n'+fs.readFileSync('copy-worker.mjs','utf8'))
