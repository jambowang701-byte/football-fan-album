#!/usr/bin/env node
'use strict';
// The same compiler runs in the offline companion. No eval, external packages or network.
const {translate,languageOf}=require('./locales.cjs');
// BROWSER_COMPILER_START
function compileAlbum(input,template,readImage,uiLanguage){
 const lang=languageOf(uiLanguage)||languageOf(input?.language)||'zh'
 const tr=(key,...args)=>translate(lang,key,...args)
 const check=(test,msg)=>{if(!test)throw new Error(msg)};
 const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 function field(v,key,max=100,required=false){
   check(v==null||typeof v==='string'||typeof v==='number',key+" "+tr("应为文字"));
   const s=String(v??'').trim().replace(/\s+/gu,' ');
   check((!required||s)&&s.length<=max&&!/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/u.test(s),key+" "+tr("不能为空或过长"));
   return s;
 }
 const norm=v=>v.normalize('NFKC').toLowerCase();
 const tag=v=>{let h=2166136261;for(let i=0;i<v.length;i++)h=Math.imul(h^v.charCodeAt(i),16777619);return (h>>>0).toString(36)};
 function num(v,key){
   if(v==null||v==='')return '';
   check((typeof v==='number'||typeof v==='string')&&/^[0-9]{1,2}$/.test(String(v)),key+" "+tr("请填 0 到 99 的整数，未知留空"));
   return String(+v)
 }
 function pick(v,list,key,def='unknown'){
   if(!v)return def;
   check(list.includes(v),key+" "+tr("无法识别，请使用")+" "+list.join(' / '));return v
 }
 const styles=['retro','watercolor','manga'];
 const id=(s,key)=>{check(typeof s==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(s)&&!['constructor','prototype','__proto__'].includes(s),key+" "+tr("的 ID 请使用 ASCII 字母、数字、横线或下划线"));return s};
 const color=c=>{check(typeof c==='string'&&/^#[a-fA-F0-9]{6}$/.test(c),tr("颜色请用六位色值，例如 #922236"));return c};
 const mix=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
 const lum=c=>[1,3,5].reduce((l,i,j)=>{let x=parseInt(c.slice(i,i+2),16)/255;return l+[.2126,.7152,.0722][j]*(x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4))},0);
 check(obj(input),tr("请提供含 team 和 matches 的 JSON 对象"));
 check(input.language==null||!!languageOf(input.language),tr("请提供语言 zh、en、es 或 pl"));
 const team=field(input.team,tr("主队"),60,true);
 const aliases=(Array.isArray(input.aliases)?input.aliases:[]).map(t=>field(t,tr("球队别称"),70,true));
 const code=field(input.code,tr("主队缩写"),16)||[...team].slice(0,8).join('');
 const teamKey=t=>[team,...(input.code?[code]:[]),...aliases].some(a=>norm(t)===norm(a))?team:t;
 const colors=input.colors||['#096550','#BF4936','#FFDA80'];
 check(Array.isArray(colors)&&[2,3].includes(colors.length),tr("colors 请提供主色、辅色，可选亮色"));
 const [main,second,gold='#ffda80']=colors.map(color);
 const night=mix('#09101d',main,lum(main)>.36?.10:.23);
 const club={team,code,aliases,city:field(input.city,tr("城市"),40)||code,stadium:field(input.stadium,tr("主场"),100),
  colors:{blue:main,garnet:second,night,gold:lum(gold)<.44?mix(gold,'#ffffff',.72):gold}};
 check(Array.isArray(input.matches)&&input.matches.length,tr("请至少提供一场确定到场的比赛"));
 const identities=new Map(),byFixture=new Map(),people=new Map(),avatars=Object.create(null),notes=[],events=Object.create(null);
 function addImage(path){
  check(readImage,tr("本地图片请使用脚本版生成，或先移除图片路径，到卡册里添加照片。"));
  return readImage(field(path,tr("图片路径"),250,true))
 }
 function merge(target,extra,where){
   for(const [k,v] of Object.entries(extra)){
    const missing=x=>x==null||x===''||(['role','kit'].includes(k)&&x==='unknown');
    if(missing(target[k]))target[k]=v;
    else if(!missing(v)&&target[k]!==v)throw Error(where+' · '+k+" "+tr("有冲突，请核实后保留一个值"))
   }
 }
 input.matches.forEach((s,i)=>{
   const at=tr("第 {0} 场",i+1);
   check(obj(s),at+" "+tr("应为对象"));
   if(s.attended===false){notes.push(at+" "+tr("未到场，已排除"));return}
   check(s.attended==null||s.attended===true,at+" "+tr("的 attended 请用 true 或 false"));
   const date=field(s.date,at+tr("日期"),10,true);
   const d=new Date(date+'T00:00:00Z');
   check(/^\d{4}-\d\d-\d\d$/.test(date)&&Number.isFinite(+d)&&d.toISOString().slice(0,10)===date,at+" "+tr("需要有效的比赛日期 YYYY-MM-DD"));
   const home=teamKey(field(s.home,at+tr("主场队"),60,true)),away=teamKey(field(s.away,at+tr("客场队"),60,true));
   check(norm(home)!==norm(away),at+" "+tr("主客队不能相同"));
   const key=JSON.stringify([date,norm(home),norm(away)]);
   const mid='m-'+date+'-'+tag(key);
   let score=s.score??['',''];
   if(typeof score==='string')score=score.split(/\s*[-:–∶：]\s*/);
   check(Array.isArray(score)&&score.length===2,at+" "+tr("比分采用 [主场进球,客场进球]"));
   const meta={date,home,away,homeScore:num(score[0],at+tr("主场进球")),awayScore:num(score[1],at+tr("客场进球")),season:field(s.season,tr("赛季"),24),competition:field(s.competition,tr("赛事"),70),venue:field(s.venue,tr("球场")),note:field(s.note,tr("比赛回忆"),1500),cardStyle:pick(s.style,styles,tr("画风"),'')};
   check(!!meta.homeScore===!!meta.awayScore,at+" "+tr("比分需要同时填两队或都留空"));
   let m=byFixture.get(key);
   if(m){merge(m,meta,at);notes.push(at+" "+tr("与已有比赛合并"))}
   else{
     check(!Object.hasOwn(events,mid),tr("比赛标识冲突，请核对对阵"));
     m={id:mid,...meta,players:[]};byFixture.set(key,m);events[mid]={id:mid,title:m.competition,links:[],goals:[],subs:[]}
   }
   const e=events[mid];
   check(Array.isArray(s.sources||[]),at+" "+tr("的 sources 应为列表"));
   for(const item of s.sources||[]){
     const link=typeof item==='string'?item:item?.url;
     let url;try{url=new URL(link)}catch{}
     check(url&&url.protocol==='https:'&&!url.username&&!url.password,at+" "+tr("来源仅接受公开 HTTPS 页面"));
     if(!e.links.some(l=>l[1]===url.href))e.links.push([field(item?.label,tr("来源名称"),100)||url.hostname,url.href])
   }
   check(Array.isArray(s.players??[]),at+" "+tr("的 players 应为列表"));
   for(const p of s.players||[]){
    check(obj(p),at+" "+tr("球员应为对象"));
    if(p.played===false||['unused','bench','dnp','unused_substitute','未登场','未上场','替补未上场','未出场'].includes(p.role)){notes.push(at+" "+tr("已跳过未登场球员"));continue}
    check(p.played==null||p.played===true,at+" "+tr("的 played 请用 true 或 false"));
    const name=field(p.name,tr("球员姓名"),70,true);
    check(p.role!=='替补',name+" "+tr("请先确认实际登场，替补登场填 substitute，未上场填 unused"));
    let side=p.side;
    if(!side&&p.team){let t=norm(teamKey(field(p.team,tr("所属球队"))));side=t===norm(home)?'home':t===norm(away)?'away':''}
    check(['home','away'].includes(side),at+' '+name+" "+tr("缺少明确主客队 side"));
    const pid=p.id?id(p.id,name):'p-'+tag(JSON.stringify([norm(m[side]),norm(name)]));
    const identity=JSON.stringify([norm(m[side]),norm(name)]);
    const old=identities.get(identity);
    if(old&&old.pid!==pid&&(!p.id||!old.explicit))throw Error(name+" "+tr("的 ID 有时省略、有时填写，请统一身份"));
    identities.set(identity,{pid,explicit:!!p.id});
    if(people.has(pid))check(norm(people.get(pid))===norm(name),tr("同一球员 ID 对应不同姓名，请统一")+" "+name);
    people.set(pid,name);
    const role=pick(({首发:'starter',替补登场:'substitute',sub:'substitute'})[p.role]||p.role,['starter','substitute','unknown'],tr("出场方式"));
    const row={id:pid,name,alias:field(p.alias,tr("卡面名"),60),side,role,kit:pick(p.kit,['home','away','third','keeper','unknown','other'],tr("球衣版本")),kitNote:field(p.kitNote,tr("球衣备注"),80),number:num(p.number,tr("号码")),goals:num(p.goals,tr("进球")),assists:num(p.assists,tr("助攻")),memory:field(p.memory,tr("现场回忆"),1500)};
    check(row.kit!=='other'||row.kitNote,name+" "+tr("需要填写 kitNote"));
    const found=m.players.find(q=>q.id===pid);
    if(found)merge(found,row,at+' '+name);else m.players.push(row);
    if(p.art){
     const paths=typeof p.art==='string'?{retro:p.art}:p.art;
     check(obj(paths),name+" "+tr("的 art 应为文件名或画风映射"));
     const art=avatars[pid]??={};
     for(const [style,path] of Object.entries(paths)){
      check(styles.includes(style),tr("不支持的插画类型"));const pic=addImage(path);check(!art[style]||art[style]===pic,name+" "+tr("的插画有冲突"));art[style]=pic
     }
    }
    if(p.look){
     check(obj(p.look)&&(p.look.beard==null||typeof p.look.beard==='boolean'),name+" "+tr("的 look 请用对象，beard 请填 true 或 false"));
     const art=avatars[pid]??={};
     const look={hair:pick(p.look.hair,['crop','mop','curls','sweep','buzz','bun'],tr("发型"),'crop'),beard:!!p.look.beard};
     if(p.look.skin)look.skin=color(p.look.skin);if(p.look.ink)look.ink=color(p.look.ink);
     check(!art.look||JSON.stringify(look)===JSON.stringify(art.look),name+" "+tr("的形象参数不一致"));art.look=look
    }
   }
  });
 const matches=[...byFixture.values()].sort((a,b)=>b.date.localeCompare(a.date));
 check(matches.length,tr("没有已确认到场的比赛"));
 for(const m of matches){
  if(!m.players.length)notes.push(m.date+" "+tr("登场名单待补，已保留比赛"));
  if(!events[m.id].links.length)notes.push(m.date+" "+tr("没有外部来源，按提供记录展示"));
  for(const side of ['home','away']){
   const sidePlayers=m.players.filter(p=>p.side===side);
   check(sidePlayers.filter(p=>p.role==='starter').length<=11,m.date+" "+tr("同一队首发超过 11 人"));
   if(m[side+'Score']!=='')check(sidePlayers.reduce((n,p)=>n+Number(p.goals),0)<=Number(m[side+'Score']),m.date+' '+tr('球员进球合计超过球队比分'))
  }
 }
 const config={fictional:input.fictional===true,language:languageOf(input.language),club,matches,events,avatars,stadium:input.stadiumArt?addImage(input.stadiumArt):'',key:'local.fan.'+tag(JSON.stringify([team,matches,club.colors]))};
 const marker='/*FAN_ALBUM_DATA*/null';
 check(template.split(marker).length===2,tr("卡册模板不完整"));
 const data=JSON.stringify(config).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
 const shell=config.language?template.replace('<html lang="zh-Hans">','<html lang="'+(config.language==='zh'?'zh-Hans':config.language)+'">'):template;
 const html=shell.replace(marker,()=>data);
 return {html,notes,summary:[matches.length,people.size,matches.reduce((a,m)=>a+m.players.length,0)].join(' / ')}
}
// BROWSER_COMPILER_END
if(typeof module!=='undefined'&&module.exports){
 module.exports={compileAlbum};
 if(require.main===module){
  const fs=require('node:fs'),path=require('node:path');
  try{
   const [source,dest]=process.argv.slice(2);
   if(!source||!dest||!dest.toLowerCase().endsWith('.html'))throw new Error('node scripts/build.cjs matches.json album.html');
   const input=JSON.parse(fs.readFileSync(source,'utf8').replace(/^\uFEFF/,''));
   const tr=k=>translate(languageOf(input?.language)||'zh',k);
   const root=fs.realpathSync(path.dirname(source));
   function image(rel){
    if(path.isAbsolute(rel))throw Error(tr("插画请使用输入目录下的相对路径"));
    const p=fs.realpathSync(path.resolve(root,rel)),r=path.relative(root,p);
    if(r==='..'||r.startsWith('..'+path.sep)||path.isAbsolute(r)||!fs.statSync(p).isFile())throw Error(tr("插画须位于输入文件目录内"));
    if(fs.statSync(p).size>5000000)throw Error(tr("单张插画请控制在 5 MB 内"));
    const b=fs.readFileSync(p);
    const mime=b.subarray(0,8).toString('hex')==='89504e470d0a1a0a'?'png':b[0]===255&&b[1]===216&&b[2]===255?'jpeg':b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP'?'webp':'';
    if(!mime)throw Error(tr("插画仅支持 PNG、JPEG、WebP"));
    return 'data:image/'+mime+';base64,'+b.toString('base64');
   }
   const result=compileAlbum(input,fs.readFileSync(path.join(__dirname,'../assets/album.html'),'utf8'),image);
   fs.writeFileSync(dest,result.html,{flag:'wx'});
   console.log(tr("比赛 / 球员 / 卡片"),result.summary);
   for(const note of result.notes)console.log(note)
  }catch(e){console.error(e.message);process.exitCode=1}
 }
}
