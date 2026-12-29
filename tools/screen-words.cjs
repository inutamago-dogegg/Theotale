// 画面に出る文を全部書き出し、docs/Screen-Words.md で残す理由を書いた物だけを通す。
// --list で文を、--all で全部の言葉を、判定せずに出す。--shots <フォルダ> で画面の写真も残す。
const {chromium}=require('playwright'),{spawn}=require('node:child_process')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const root=path.join(__dirname,'..'),port='43917'
const flag=n=>process.argv.includes(n),shots=flag('--shots')&&process.argv[process.argv.indexOf('--shots')+1]
const act=(p,id)=>p.locator('[data-act="'+id+'"]:visible').first().click()
const fact=p=>p.locator('[data-card]').filter({hasText:'伝えたいこと'}).first().click({position:{x:60,y:14}})
const scene=p=>p.locator('[data-card]').filter({hasText:'場面'}).first().click({position:{x:60,y:14}})
// 広げ方の返事の見本。作品も作者も架空
const ways=[['橋を渡る人が、先に許しをもらいに行く',['だから、許す相手がもういない魚売りだけは、市へ行けない'],'灯りを売る町','架空太郎','配る人にだけ、それを使わせない','許してもらえなかった約束は、だれとのものか'],['忘れた約束を、紙が先に覚えている',['もし、約束を書いた紙が橋に残るなら、町の人は必ず書いて結ぶ'],'雪の帳場','見本花子','記録を付ける人だけが、記録に載らない','白い紙を最初に見つけるのはだれか'],['橋を渡らない人が、重い約束を持つ',['だから、橋番の家の子は、生まれた時から渡ることを許されない'],'鍵のない蔵','例野次郎','信用される役目が、その人から自由を奪う','弟が忘れると困る約束は何か']]
const after=['配る人の手元ばかり見てしまう','載らない一人を帳場の中に探す','役目を降りる方法を先に考える'],year=[1998,2007,2015]
const waysReply=ways.map(([head,lines,title,by,move,ask],i)=>'## 広げ方'+(i+1)+'：'+head+'\n'+lines.map(l=>'- '+l).join('\n')+'\n### 『'+title+'』\n作者：'+by+'\n年：'+year[i]+'\n媒体：小説\n公式サイト：https://example.com/\n借りた手：'+move+'\n分析: だから人は：'+after[i]+'\n決めること：'+ask).join('\n')
// 名前、見本を使うか、開く操作
const states=[
 ['最初',0,p=>p.evaluate(()=>{books.length=0;projectList()})],
 ['新しい作品',0,async p=>{await p.locator('[data-field=first]').fill('負けたら引退の試合で、三年生が呼ばれる');await act(p,'begin')}],
 ['盤面',1,p=>act(p,'view:0')],
 ['盤面でカードを選ぶ',1,async p=>{await act(p,'view:0');await scene(p)}],
 ['カードの「…」',1,async p=>{await act(p,'view:0');await scene(p);await act(p,'cardMore')}],
 ['伝えたいことの「…」',1,async p=>{await act(p,'view:0');await fact(p);await act(p,'cardMore')}],
 ['本文',1,async p=>{await act(p,'view:0');await scene(p);await act(p,'body')}],
 ['本文 知っていること',1,async p=>{await act(p,'view:0');await scene(p);await act(p,'body');await act(p,'toggleKnown')}],
 ['本文 広げる',1,async p=>{await act(p,'view:0');await scene(p);await act(p,'body');await act(p,'widen')}],
 ['一覧',1,p=>act(p,'view:1')],
 ['見どころから逆算',1,p=>act(p,'view:2')],
 ['見せる順',1,p=>act(p,'view:3')],
 ['通しで読む',1,async p=>{await act(p,'view:3');await act(p,'readThrough')}],
 ['見せる順の名前',1,async p=>{await act(p,'view:3');await act(p,'routes')}],
 ['箇条書き',1,async p=>{await act(p,'view:0');await act(p,'notes')}],
 ['AIに頼む',1,async p=>{await act(p,'view:0');await scene(p);await act(p,'ai')}],
 ['AIに頼む つながっている時',1,async p=>{await act(p,'view:0');await scene(p);await act(p,'ai');await p.evaluate(()=>{window.fetch=()=>new Promise(()=>{});connected=true;availability[selectedWriter]='このまま頼めます';askActions()})}],
 ['広げ方',1,async p=>{await act(p,'view:0');await scene(p);await act(p,'ai');await p.locator('#ask button',{hasText:'根拠に広げる'}).click();await p.locator('#ask summary',{hasText:/自分/}).click();await p.locator('[data-field=answer]').fill(waysReply);await act(p,'answer')}],
 ['資料',1,p=>act(p,'docs')],
 ['設定',1,p=>act(p,'other')],
 ['検索',1,p=>act(p,'search')],
 ['案の違い',1,async p=>{await p.evaluate(()=>{const id=mock.state().cards.find(c=>c.peak).id;mock.run('planNew');mock.run('go:'+id)});await p.locator('.manuscript textarea').fill('千代に、見る係を永遠に渡すと決める。');await act(p,'plans');await act(p,'compare')}],
 ['作品がある時の最初',0,p=>p.evaluate(()=>{const seen=new Set();for(const [k,w] of works)seen.has(w.title)?works.delete(k):seen.add(w.title);books.length=0;projectList()})],
]
function words([all,reply]){
 const saved=JSON.stringify(window.mock?.state()||''),mine=t=>saved.includes(JSON.stringify(t).slice(1,-1))||reply.includes(t.replace(/^✓ /,''))
 const out=new Set(),said=t=>/[ぁ-ん].*。|(です|ます|ません|ください|ました)$/.test(t)
 const sentence=(t,e)=>t&&!mine(t)&&(all||said(t)||/^(送る|渡す)物/.test(t)||t.length>=12&&(t.match(/[ぁ-ん]/g)||[]).length>=4&&!e.closest('button,label,summary,th,h1,h2,h3'))
 const seen=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>1&&r.height>1&&s.visibility!=='hidden'&&s.display!=='none'&&s.opacity!=='0'}
 for(const e of document.querySelectorAll('body *')){
  // 作者が書いた物と、選んだ値は数えない
  if(e.closest('.project>button,script,style,option,datalist,textarea,svg,[data-card],.support,.schedule,.mirror,table,#prompt')||!seen(e))continue
  const own=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').replace(/\s+/g,' ').trim()
  if(sentence(own,e)&&!e.closest('#told,.planTable td'))out.add(own)
  if(e.placeholder&&!e.value&&sentence(e.placeholder,e))out.add(e.placeholder)
 }
 for(const e of document.querySelectorAll('textarea'))if(seen(e)&&e.placeholder&&!e.value&&sentence(e.placeholder,e))out.add(e.placeholder)
 return[...out]
}
;(async()=>{
 const data=fs.mkdtempSync(path.join(os.tmpdir(),'theotale-words-'))
 fs.mkdirSync(path.join(data,'local'));fs.copyFileSync(path.join(__dirname,'test-story.json'),path.join(data,'local/samples.json'))
 const server=spawn(process.execPath,[path.join(root,'mocks/Theotale-Trial-Agent.cjs')],{env:{...process.env,THEOTALE_PORT:port,THEOTALE_DATA:data,THEOTALE_CODEX:path.join(data,'none'),THEOTALE_AGY:path.join(data,'none')},stdio:'ignore'})
 const browser=await chromium.launch(process.platform==='win32'?{channel:'msedge'}:{})
 let failed=0
 try{
  await new Promise(r=>setTimeout(r,1200))
  const found=new Map()
  for(const [name,sample,open] of states){
   const page=await browser.newPage({viewport:{width:1366,height:800},deviceScaleFactor:shots?2:1});page.setDefaultTimeout(4000)
   page.on('pageerror',e=>{failed=1;console.log('画面の中のエラー',name,e.message)})
   try{
    await page.goto('http://127.0.0.1:'+port+'/');await page.waitForTimeout(500)
    if(sample){await page.locator('[data-act="load:sample0"]').first().click();await page.waitForTimeout(500)}
    await open(page);await page.waitForTimeout(350)
    if(shots){fs.mkdirSync(shots,{recursive:true});await page.screenshot({path:path.join(shots,name.replace(/[「」…]/g,'')+'.png')})}
    await page.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true))
    for(const t of await page.evaluate(words,[flag('--all'),waysReply]))found.set(t,[...(found.get(t)||[]),name])
   }catch(e){failed=1;console.log('開けない',name,e.message.split('\n')[0])}
   await page.close()
  }
  if(flag('--list')||flag('--all')){console.log([...found].map(([t,at])=>at[0]+(at.length>1?' ほか'+(at.length-1):'')+'\t'+t).join('\n'));return}
  const rows=fs.readFileSync(path.join(root,'docs/Screen-Words.md'),'utf8').split(/\r?\n/).filter(l=>/^\|(?! ?-)/.test(l)).map(l=>l.split('|').slice(1,-1).map(c=>c.trim())).filter(c=>c.length===5&&c.every(Boolean))
  const kept=new Map(rows.map(c=>[c[0],c[4]]))
  for(const [t,at] of found)if(!kept.has(t)){failed=1;console.log('理由の無い文',at[0],t)}
  for(const [t,at] of kept)if(t!=='文'&&!at.startsWith('ある時だけ')&&!found.has(t)){failed=1;console.log('もう出ない文',t)}
  if(!failed)console.log('画面の文: 問題なし')
 }finally{await browser.close();server.kill();fs.rmSync(data,{recursive:true,force:true,maxRetries:10,retryDelay:300});process.exitCode=failed}
})()
