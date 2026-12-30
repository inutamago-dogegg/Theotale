'use strict'
const fs=require('node:fs'),path=require('node:path'),https=require('node:https')
const dns=require('node:dns').promises,net=require('node:net')
const hash=value=>require('node:crypto').createHash('sha256').update(value).digest('hex')
const limit=5*1024*1024
const blocked=new net.BlockList()
for(const prefix of ['0/8','10/8','100.64/10','127/8','169.254/16','172.16/12','192.0.0/24','192.0.2/24','192.88.99/24','192.168/16','198.18/15','198.51.100/24','203.0.113/24','224/3']){
 const [ip,bits]=prefix.split('/')
 blocked.addSubnet((ip+'.0.0.0').split('.').slice(0,4).join('.'),+bits)
}
for(const [ip,bits] of [['2001::',23],['2001:db8::',32],['2002::',16],['3fff::',20]])blocked.addSubnet(ip,bits,'ipv6')
function external(ip){
 return net.isIPv4(ip)?!blocked.check(ip):net.isIPv6(ip)&&/^[23][a-f\d]{3}:/i.test(ip)&&!blocked.check(ip,'ipv6')
}
async function download(url,image){
 const signal=AbortSignal.timeout(10000)
 for(let hop=0;hop<=5;hop++){
  if(url.protocol!=='https:'||url.username||url.password)throw Error('https 以外')
  const host=url.hostname.replace(/^\[|\]$/g,'')
  const answers=await Promise.race([dns.lookup(host,{all:true}),new Promise((_,reject)=>
   signal.addEventListener('abort',()=>reject(Error('時間切れ')),{once:true}))])
  if(!answers.length||answers.some(a=>!external(a.address)))throw Error('公開先ではありません')
  // 検査したアドレスへ固定し、証明書と Host は元の名前で照合する。
  const res=await new Promise((resolve,reject)=>https.get(url,{
   agent:false,signal,autoSelectFamily:false,lookup:(_,opts,cb)=>cb(null,answers[0].address,answers[0].family),
   headers:{'User-Agent':'Theotale/1.0',Accept:image?'image/png,image/jpeg,image/webp,image/gif':'text/html'}
  },resolve).on('error',reject))
  const {headers,statusCode}=res
  if([301,302,303,307,308].includes(statusCode)&&headers.location){
   res.destroy()
   url=new URL(headers.location,url)
   continue
  }
  if(statusCode!==200||Number(headers['content-length'])>limit){
   res.destroy()
   throw Error(statusCode!==200?'HTTP '+statusCode:'5MB超過')
  }
  const chunks=[]
  let size=0
  for await(const chunk of res){
   if((size+=chunk.length)>limit)throw Error('5MB超過')
   chunks.push(chunk)
  }
  return {url,bytes:Buffer.concat(chunks),type:headers['content-type']||''}
 }
 throw Error('転送過多')
}
function dimensions(b){
 if(b.length<24)throw Error('画像が短すぎます')
 const tag=b.toString('latin1',0,16)
 if(tag.startsWith('\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR'))return ['png',b.readUInt32BE(16)]
 if(/^GIF8[79]a/.test(tag))return ['gif',b.readUInt16LE(6)]
 if(tag.startsWith('RIFF')&&tag.slice(8,12)==='WEBP'){
  if(tag.endsWith('VP8X'))return ['webp',1+b.readUIntLE(24,3)]
  if(tag.endsWith('VP8L')&&b[20]===47)return ['webp',1+(b.readUInt16LE(21)&16383)]
  if(tag.endsWith('VP8 ')&&b.readUIntBE(23,3)===0x9d012a)return ['webp',b.readUInt16LE(26)&16383]
 }
 if(b.readUInt16BE(0)===0xffd8){
  for(let i=2;i+8<b.length&&b[i]===255;){
   const marker=b[i+1],length=b.readUInt16BE(i+2)
   if(length<2||i+2+length>b.length||marker===218)break
   if([192,193,194,195].includes(marker)&&length>=8)return ['jpeg',b.readUInt16BE(i+7)]
   i+=2+length
  }
 }
 throw Error('画像形式が対象外です')
}
const decode=s=>s.replace(/&(?:amp|quot|apos|lt|gt|nbsp|#\d+|#x[\da-f]+);/gi,m=>
 m[1]==='#'?String.fromCodePoint(Number(m.slice(2,-1).replace(/^x/i,'0x'))):({amp:'&',quot:'"',apos:"'",lt:'<',gt:'>',nbsp:' '})[m.slice(1,-1).toLowerCase()])
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]/gu,'')
// 題名のすぐ後に番号が続くものは、同じシリーズの別の作品とみなす。
function names(text,title,year){
 // 短い英語の題名が、別の単語の一部に当たらないようにする。
 if(/^[ -~]+$/.test(title)&&!new RegExp('(?:^|[^a-z0-9])'+title.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:$|[^a-z0-9])').test((text||'').normalize('NFKC').toLowerCase()))return false
 const t=normalize(text||''),q=normalize(title)
 if(!q)return false
 for(let i=t.indexOf(q);i>=0;i=t.indexOf(q,i+1)){
  const rest=t.slice(i+q.length)
  if(year&&rest.startsWith(year)||!/^(?:part|パート|season|シーズン|第?\d|[ivx]+(?![a-z]))/.test(rest))return true
 }
 return false
}
function imageURL(page,wanted,year){
 const charset=(page.type+' '+page.bytes.toString('latin1',0,2048)).match(/charset\s*=\s*["']?([\w-]+)/i)?.[1]
 const html=new TextDecoder(charset||'utf8').decode(page.bytes).split(/<\/head\s*>/i)[0]
  .replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>/gi,'')
 const meta=new Map()
 for(const [tag] of html.matchAll(/<meta\b[^>]*>/gi)){
  const attrs={}
  for(const [,k,a,b,c] of tag.matchAll(/\s([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g))attrs[k.toLowerCase()]=decode(a??b??c)
  const key=(attrs.property||attrs.name||'').toLowerCase()
  if(attrs.content&&!meta.has(key))meta.set(key,attrs.content)
 }
 const titles=[meta.get('og:title'),decode(html.match(/<title\b[^>]*>([^<]*)/i)?.[1]||'')]
 if(!titles.some(t=>wanted.some(title=>names(t,title,year))))throw Error('題名が一致しません')
 const shared=meta.get('og:image')||meta.get('og:image:secure_url')||meta.get('twitter:image')
 if(!shared)throw Error('og:image なし')
 const image=new URL(shared,page.url)
 // 古い書き方のページも、画像そのものは https で取る。
 if(image.protocol==='http:')image.protocol='https:'
 if(/(?:^|[\/_.-])(?:logo|placeholder|noimage|default)(?:[_.-]|$)/i.test(image.pathname))throw Error('共通画像')
 return image
}
// 作品や書き出しとは別に、失敗と重複も再起動をまたいで覚える。
module.exports=function imageStore(home){
 const dir=path.join(home,'official-images'),index=path.join(dir,'index.json')
 let records={}
 try{if(fs.existsSync(index))records=JSON.parse(fs.readFileSync(index,'utf8'))}catch{/* 読めない画像一覧は作り直す */}
 const pending=new Map()
 async function load(key,title,original,pages,year){
  const record={title:normalize(title),year}
  const errors=[]
  for(const official of pages)try{
   const page=await download(new URL(official),false)
   const image=await download(imageURL(page,[title,original].filter(Boolean),year),true)
   const [format,width]=dimensions(image.bytes)
   if(width<200)throw Error('幅200px未満')
   const digest=hash(image.bytes)
   fs.mkdirSync(dir,{recursive:true})
   fs.writeFileSync(path.join(dir,digest),image.bytes)
   Object.assign(record,{digest,format,page:page.url.href})
   break
  }catch(e){errors.push(e.code||e.message)}
  if(!record.digest){record.error=errors.join('、');record.retry=Date.now()+86400000}
  records[key]=record
  fs.mkdirSync(dir,{recursive:true})
  fs.writeFileSync(index+'.tmp',JSON.stringify(records))
  fs.renameSync(index+'.tmp',index)
 }
 return async({title,original,pages,year,held})=>{
  if(typeof original!=='string')original=''
  pages=[...new Set(Array.isArray(pages)?pages:[])].filter(t=>typeof t==='string'&&/^https:\/\//i.test(t)).slice(0,4)
  if(typeof title!=='string'||!title||!pages.length)return {}
  const key=hash(JSON.stringify([normalize(title),original,pages]))
  if(held&&!records[key]?.digest)return {}
  if(!held&&(!records[key]||records[key].retry<=Date.now()||records[key].digest&&!fs.existsSync(path.join(dir,records[key].digest)))){
   if(!pending.has(key))pending.set(key,load(key,title,original,pages,String(year||'')).finally(()=>pending.delete(key)))
   await pending.get(key)
  }
  const r=records[key]
  if(!r.digest)return {error:r.error}
  if(Object.values(records).some(a=>a.digest===r.digest&&(a.title!==r.title||a.year&&r.year&&a.year!==r.year)))return {duplicate:r.digest}
  return {digest:r.digest,page:r.page,src:'data:image/'+r.format+';base64,'+fs.readFileSync(path.join(dir,r.digest),'base64')}
 }
}
