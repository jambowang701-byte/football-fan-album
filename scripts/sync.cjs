#!/usr/bin/env node
// Rebuild the standalone files without a bundler. No network or personal data.
'use strict'
const fs=require('node:fs'),path=require('node:path')
const {compileAlbum}=require('./build.cjs'),{sample}=require('./samples.cjs')
const root=path.resolve(__dirname,'..')
const read=file=>fs.readFileSync(path.join(root,file),'utf8')
function emit(file,html){
  const script=html.split('<script>')[1].split('</script>')[0]
  new (require('node:vm').Script)(script,{filename:file})
  if(process.argv.includes('--check')){
    if(html!==read(file))throw Error(file+' needs a rebuild')
  }else fs.writeFileSync(path.join(root,file),html)
}
function inject(html,name,body){
  const start='/* '+name+'_START */',end='/* '+name+'_END */'
  if(html.split(start).length!==2||html.split(end).length!==2)throw Error('Missing or repeated '+name+' block')
  return html.split(start)[0]+start+'\n'+body.trim()+'\n'+end+html.split(end)[1]
}
const bundle=read('scripts/locales.cjs').split("if(typeof module")[0]+read('scripts/language.js')
const template=inject(read('assets/album.html'),'LOCALIZATION',bundle)
emit('assets/album.html',template)
const examples={}
for(const lang of ['zh','en','es','pl']){
  examples[lang]=sample(lang)
  const {html,summary}=compileAlbum(examples[lang],template)
  if(summary!=='2 / 5 / 7')throw Error('Sample changed: '+summary)
  emit('examples/demo'+(lang==='zh'?'':'.'+lang)+'.html',html)
}
const compiler=read('scripts/build.cjs').split('// BROWSER_COMPILER_START')[1].split('// BROWSER_COMPILER_END')[0]
const inline=value=>JSON.stringify(value).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029')
const file='assets/球迷卡册生成器.html'
emit(file,inject(read(file),'TOOLKIT',bundle+'\n'+compiler+'\nconst template='+inline(template)+',examples='+inline(examples)+';'))
console.log('Verified four offline albums and the standalone generator.')
