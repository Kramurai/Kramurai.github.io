/* Prüft den Geld-zurück-Check: Ablauf, Fristen, Briefe, Druck, Breiten, Datensparsamkeit. */
const assert=require('assert/strict'),http=require('http'),fs=require('fs'),os=require('os'),path=require('path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..'),out=fs.mkdtempSync(path.join(os.tmpdir(),'kramurai-refund-'));
const T={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let f=decodeURIComponent(q.url.split('?')[0]);if(f.endsWith('/'))f+='index.html';fs.readFile(path.join(root,f),(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(b)})});
(async()=>{
  await new Promise(r=>srv.listen(0,r));const base=`http://localhost:${srv.address().port}`;
  const b=await chromium.launch(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{});const results=[];
  async function open(day,width=390){
    const c=await b.newContext({viewport:{width,height:844},timezoneId:'Europe/Berlin',locale:'de-DE',acceptDownloads:true});
    const p=await c.newPage();p.errs=[];p.ext=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('request',r=>{if(!r.url().startsWith(base)&&!/^(data|blob):/.test(r.url()))p.ext.push(r.url())});
    await p.clock.setFixedTime(new Date(day+'T12:00:00+01:00'));
    await p.addInitScript(()=>localStorage.setItem('kramurai-statistics-v1',JSON.stringify({version:1,choice:'deny',updatedAt:Date.now()})));
    await p.goto(base+'/geld-zurueck-check/');return p;
  }
  const ask=async(p,a)=>{await p.click('#start');for(const x of a)await p.getByRole('button',{name:x,exact:true}).click()};
  const all=x=>Array(10).fill(x);
  const letter=async(p,title,btn)=>{const d=p.locator('.gc-result',{hasText:title}).first();if(await d.getAttribute('open')===null)await d.locator('summary').click();await d.getByRole('button',{name:btn}).click()};
  const fill=async(p,o)=>{for(const [k,v] of Object.entries(o))await p.fill('#f-'+k,v)};
  const noOverflow=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
  const who={name:'Erika Beispiel',adresse:'Testweg 1\n12345 Musterstadt',an:'Vermietung Test\nProbeweg 2\n12345 Musterstadt'};

  // Fristen hängen am Kalenderjahr
  for(const [day,g,s,banner] of [['2026-12-27','2023','2022',/Nur noch 4 Tage/],['2026-12-31','2023','2022',/Heute ist der letzte Tag/],['2027-01-01','2024','2023',null],['2027-12-01','2024','2023',/Nur noch 30 Tage/]]){
    const p=await open(day);const vis=await p.locator('#jahresende').isVisible();assert.equal(vis,!!banner,day);if(banner)assert.match(await p.locator('#jahresende').innerText(),banner);
    await ask(p,all('Ja'));assert.equal(await p.locator('.gc-result').count(),10);
    const t=await p.locator('.gc-results').innerText();assert(t.includes(`Gutscheine aus ${g}: 31.12.${day.slice(0,4)}`),t);assert(t.includes(`Freiwillige Erklärung für ${s}: 31.12.${day.slice(0,4)}`));
    assert.deepEqual(p.errs,[]);assert.deepEqual(p.ext,[]);await p.context().close();
  }
  results.push('fristen-vier-stichtage');

  // Antworten: Nein, unklar, Zurück, Neu beginnen
  { const p=await open('2026-12-27');await ask(p,all('Nein'));assert.match(await p.locator('h2').first().innerText(),/kein Treffer/);
    await p.getByRole('button',{name:'Neu beginnen'}).click();await ask(p,all('Weiß ich nicht'));assert.match(await p.locator('.gc-results h2').innerText(),/nachsehen/);assert.equal(await p.locator('.gc-result').count(),10);
    await p.getByRole('button',{name:'Antworten ändern'}).click();assert.match(await p.locator('.gc-progress').innerText(),/10 von 10/);await p.getByRole('button',{name:'← Zurück'}).click();assert.match(await p.locator('.gc-progress').innerText(),/9 von 10/);
    assert(await p.evaluate(()=>document.activeElement.tagName==='H2'));await p.context().close();results.push('antworten-und-navigation'); }

  // Nebenkosten: Grenze exakt
  { const p=await open('2026-12-27');await ask(p,all('Ja'));await letter(p,'Verspätete Nebenkostenabrechnung','Frist prüfen');
    const v=async(e,z)=>{await fill(p,{ende:e,zugang:z});await p.getByRole('button',{name:'Frist prüfen'}).click();return p.locator('.gc-verdict').innerText()};
    assert.match(await v('2024-12-31','2025-12-31'),/rechtzeitig.*31\.12\.2025.*31\.12\.2026/s);
    assert.match(await v('2024-12-31','2026-01-01'),/zu spät.*31\.12\.2025/s);
    assert.match(await v('2025-02-28','2026-02-28'),/rechtzeitig/);assert.match(await v('2025-02-28','2026-03-01'),/zu spät.*28\.02\.2026/s);
    assert.match(await v('2024-12-31','2024-12-01'),/nicht vor dem Ende/);
    await v('2024-12-31','2026-01-15');assert.equal(await p.locator('.letter').count(),0);assert(await p.locator('#f-name-e').isVisible());
    await fill(p,{...who,betrag:'abc'});await p.getByRole('button',{name:'Frist prüfen'}).click();assert(await p.locator('#f-betrag-e').isVisible());
    await fill(p,{betrag:'1.234,5'});await p.getByRole('button',{name:'Frist prüfen'}).click();
    const t=await p.locator('.letter').innerText();for(const x of ['1.234,50 €','15.01.2026','31.12.2025','10.01.2027','Erika Beispiel'])assert(t.includes(x),x+'\n'+t);
    await p.pdf({path:path.join(out,'nebenkosten.pdf'),preferCSSPageSize:true});await p.context().close();results.push('nebenkosten-grenzfaelle'); }

  // Kaution, mit gefährlichen Zeichen
  { const p=await open('2026-12-27');await ask(p,all('Ja'));await letter(p,'Mietkaution','Brief erstellen');
    await fill(p,{...who,name:'<img src=x onerror=alert(1)>',wohnung:'Altweg 3\n12345 Musterstadt',auszug:'2026-12-20',betrag:'850'});await p.getByRole('button',{name:'Brief ansehen'}).click();
    assert.match(await p.locator('.gc-verdict').innerText(),/noch keine sechs Wochen.*31\.01\.2027/s);assert.equal(await p.locator('.letter img').count(),0);
    const t=await p.locator('.letter').innerText();assert(t.includes('850,00 €')&&t.includes('Altweg 3, 12345 Musterstadt')&&t.includes('bitte ergänzen'));
    await p.getByRole('button',{name:'Ändern'}).click();assert.equal(await p.inputValue('#f-betrag'),'850');await fill(p,{name:who.name,auszug:'2026-06-30'});await p.getByRole('button',{name:'Brief ansehen'}).click();
    await p.pdf({path:path.join(out,'kaution.pdf'),preferCSSPageSize:true});
    assert.deepEqual(await p.evaluate(()=>Object.keys(localStorage).concat(Object.keys(sessionStorage))),['kramurai-statistics-v1']);assert.equal(await p.evaluate(()=>indexedDB.databases().then(d=>d.length)),0);assert.deepEqual(p.ext,[]);assert.deepEqual(p.errs,[]);
    await p.context().close();results.push('kaution-escaping-keine-speicherung'); }

  // Strom
  { const p=await open('2026-12-27');await ask(p,all('Ja'));await letter(p,'Strom- oder Gasguthaben','Brief erstellen');
    assert.equal(await p.locator('#f-rechnung').isVisible(),false);await fill(p,{ende:'2026-11-15'});await p.getByRole('button',{name:'Brief ansehen'}).click();assert.match(await p.locator('.gc-verdict').innerText(),/noch bis zum 27\.12\.2026/);
    await fill(p,{ende:'2026-11-14'});await p.getByRole('button',{name:'Brief ansehen'}).click();assert.match(await p.locator('.gc-verdict').innerText(),/26\.12\.2026 abgelaufen/);
    await p.selectOption('#f-was','guthaben');assert(await p.locator('#f-rechnung').isVisible());await fill(p,{rechnung:'2026-12-01',...who});await p.getByRole('button',{name:'Brief ansehen'}).click();
    assert((await p.locator('.letter').innerText()).includes('01.12.2026 weist ein Guthaben'));await p.context().close();results.push('strom-fristen'); }

  // Kalender und Links
  { const p=await open('2026-12-27');await ask(p,all('Ja'));const [d]=await Promise.all([p.waitForEvent('download'),p.locator('.gc-result').first().getByRole('button',{name:'Frist in Kalender'}).click()]);
    const ics=fs.readFileSync(await d.path(),'utf8');assert(ics.includes('DTSTART;VALUE=DATE:20261231')&&ics.includes('END:VCALENDAR\r\n'));
    const hrefs=await p.locator('.gc-result a').evaluateAll(a=>a.map(x=>x.href));assert(hrefs.every(h=>!h.includes('?')));fs.writeFileSync(path.join(out,'links.txt'),[...new Set(hrefs)].join('\n'));await p.context().close();results.push('kalender-und-links'); }

  for(const w of [320,390,768,1280]){const p=await open('2026-12-27',w);assert(await noOverflow(p),'Start '+w);await ask(p,all('Ja'));await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));assert(await noOverflow(p),'Ergebnis '+w);await p.screenshot({path:path.join(out,`ergebnis-${w}.png`),fullPage:true});
    await letter(p,'Mietkaution','Brief erstellen');assert(await noOverflow(p),'Formular '+w);await p.screenshot({path:path.join(out,`formular-${w}.png`),fullPage:true});
    await p.goto(base+'/');assert(await noOverflow(p),'Startseite '+w);await p.screenshot({path:path.join(out,`start-${w}.png`),fullPage:true});
    for(const h of await p.locator('main a[href^="/"]').evaluateAll(a=>a.map(x=>x.href)))assert.equal((await p.request.get(h)).status(),200,h);assert.deepEqual(p.errs,[]);await p.context().close()}
  results.push('vier-breiten-und-startseite');
  await b.close();srv.close();console.log(JSON.stringify({out,results},null,1));
})().catch(e=>{console.error(e);process.exit(1)});
