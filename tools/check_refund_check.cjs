/* Prüft den Geld-zurück-Check: Ablauf, Fristen, Briefe, Druck, Breiten, Datensparsamkeit. */
const assert=require('assert/strict'),http=require('http'),fs=require('fs'),os=require('os'),path=require('path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..'),out=fs.mkdtempSync(path.join(os.tmpdir(),'kramurai-refund-'));
const T={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let f=decodeURIComponent(q.url.split('?')[0]);if(f.endsWith('/'))f+='index.html';fs.readFile(path.join(root,f),(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(b)})});
(async()=>{
  await new Promise(r=>srv.listen(0,r));const base=`http://localhost:${srv.address().port}`;
  const b=await chromium.launch(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{});const results=[];
  async function open(day,width=390,fresh=false,height=844){
    const c=await b.newContext({viewport:{width,height},timezoneId:'Europe/Berlin',locale:'de-DE',acceptDownloads:true});
    const p=await c.newPage();p.errs=[];p.ext=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('request',r=>{if(!r.url().startsWith(base)&&!/^(data|blob):/.test(r.url()))p.ext.push(r.url())});
    await p.clock.setFixedTime(new Date(day+'T12:00:00+01:00'));
    if(!fresh)await p.addInitScript(()=>localStorage.setItem('kramurai-statistics-v1',JSON.stringify({version:1,choice:'deny',updatedAt:Date.now()})));
    await p.goto(base+'/geld-zurueck-check/');return p;
  }
  const ALL=['nebenkosten','kaution','heizung','gutschein','strom','internet','batterie','bahn','flug','steuer','zuzahlung','rundfunk','familie','pflege','defekt','entlastung'];
  const ask=async(p,a=ALL)=>{for(const x of a)await p.check(`#auswahl input[value="${x}"]`);await p.getByRole('button',{name:'Ergebnis zeigen'}).click()};
  const letter=async(p,title,btn)=>{const d=p.locator('.gc-result',{hasText:title}).first();if(await d.getAttribute('open')===null)await d.locator('summary').click();await d.getByRole('button',{name:btn}).click()};
  const fill=async(p,o)=>{for(const [k,v] of Object.entries(o))await p.fill('#f-'+k,v)};
  const send=p=>p.locator('form.gc-card button[type=submit]').click();
  const noOverflow=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
  const who={name:'Erika Beispiel',adresse:'Testweg 1\n12345 Musterstadt',an:'Vermietung Test\nProbeweg 2\n12345 Musterstadt'};

  // Fristen hängen am Kalenderjahr
  for(const [day,g,s,banner] of [['2026-12-27','2023','2022',/Nur noch 4 Tage/],['2026-12-31','2023','2022',/Heute ist der letzte Tag/],['2027-01-01','2024','2023',/Kalenderjahr 2025 erst im Januar/],['2027-02-01','2024','2023',null],['2027-12-01','2024','2023',/Nur noch 30 Tage/]]){
    const p=await open(day);const vis=await p.locator('#jahresende').isVisible();assert.equal(vis,!!banner,day);if(banner)assert.match(await p.locator('#jahresende').innerText(),banner);
    await ask(p);assert.equal(await p.locator('.gc-result').count(),16);
    const t=await p.locator('.gc-results').innerText();assert(t.includes(`Gutscheine aus ${g}: 31.12.${day.slice(0,4)}`),t);assert(t.includes(`Freiwillige Erklärung für ${s}: 31.12.${day.slice(0,4)}`));
    assert.deepEqual(p.errs,[]);assert.deepEqual(p.ext,[]);await p.context().close();
  }
  results.push('fristen-vier-stichtage');

  // Auswahl: leer, einzeln, ändern
  { const p=await open('2026-12-27');assert.equal(await p.locator('#auswahl input').count(),16);assert(await p.locator('.gc-list').isVisible());
    await p.getByRole('button',{name:'Ergebnis zeigen'}).click();assert.match(await p.locator('#anzahl').innerText(),/mindestens ein/);assert.equal(await p.locator('.gc-result').count(),0);
    await ask(p,['bahn','steuer']);assert.equal(await p.locator('.gc-result').count(),2);assert.match(await p.locator('.gc-title').first().innerText(),/Steuer/);assert.equal(await p.locator('.gc-list').isVisible(),false);assert(await p.evaluate(()=>document.activeElement.tagName==='H2'));
    await p.getByRole('button',{name:'Auswahl ändern'}).click();assert(await p.isChecked('input[value=bahn]'));await p.uncheck('input[value=bahn]');await p.getByRole('button',{name:'Ergebnis zeigen'}).click();assert.equal(await p.locator('.gc-result').count(),1);await p.context().close();results.push('auswahl-und-navigation'); }

  // Internetausfall: Tage und Beträge
  { const p=await open('2026-12-27');await p.goto(base+'/internet-ausfall-entschaedigung/');const v=async(g,w,m='',t='')=>{await fill(p,{gemeldet:g,behoben:w,monat:m,termine:t});await send(p);return p.locator('.gc-verdict').innerText()};
    assert.match(await v('2026-12-10','2026-12-13'),/noch keine Entschädigung.*13\.12\.2026/s);   // Tage 1 und 2
    assert.match(await v('2026-12-10','2026-12-14'),/ 5,00 €/);                                  // Tag 3
    assert.match(await v('2026-12-10','2026-12-15'),/10,00 €/);                                  // Tage 3 und 4
    assert.match(await v('2026-12-10','2026-12-17'),/30,00 €/);                                  // 2x5 + 2x10
    assert.match(await v('2026-12-10','2026-12-17','60'),/36,00 €/);                             // 2x6 + 2x12
    assert.match(await v('2026-12-10','2026-12-11','60','2'),/24,00 €/);                         // nur Termine
    assert.match(await v('2026-12-20',''),/30,00 €.*mit jedem|30,00 €.*Mit jedem/s);             // bis gestern: Tag 6
    assert.match(await v('2026-12-20','2026-12-19'),/nicht vor deiner Meldung/);
    await v('2026-12-10','2026-12-17','60','1');await fill(p,who);await send(p);const t=await p.locator('.letter').innerText();for(const x of ['48,00 €','2 Tage zu je 6,00 €','2 Tage zu je 12,00 €','1 versäumter Termin','bis einschließlich 16.12.2026'])assert(t.includes(x),x+'\n'+t);
    await p.pdf({path:path.join(out,'internet.pdf'),preferCSSPageSize:true});assert.deepEqual(p.errs,[]);await p.context().close();results.push('internet-tage-und-betraege'); }

  // Einzelseiten öffnen den Helfer direkt
  for(const [u,f] of [['nebenkosten-frist','ende'],['kaution-zurueckfordern','auszug'],['internet-ausfall-entschaedigung','gemeldet'],['zuzahlungsbefreiung-rechner','einnahmen'],['verhinderungspflege-abrechnen','kosten'],['geraet-defekt','geliefert'],['entlastungsbetrag-rest','genutzt']]){const p=await open('2026-12-27');await p.goto(base+'/'+u+'/');assert(await p.locator('#f-'+f).isVisible());assert.equal(await p.locator('h1').count(),1);assert.equal(await p.getByRole('button',{name:'Zurück zum Ergebnis'}).count(),0);assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),`https://kramurai.github.io/${u}/`);assert(await noOverflow(p));assert.deepEqual(p.errs,[]);await p.context().close()}
  results.push('sieben-einzelseiten');

  // Zuzahlungen: von Hand nachgerechnete Fälle
  { const p=await open('2027-01-08');await p.goto(base+'/zuzahlungsbefreiung-rechner/');assert.equal(await p.locator('#f-jahr').inputValue(),'2026');
    const v=async o=>{const d={jahr:'2026',sozial:'nein',partner:'nein',chronisch:'nein'};for(const k of Object.keys(d))await p.selectOption('#f-'+k,o[k]||d[k]);if((o.sozial||'nein')==='nein')await p.fill('#f-einnahmen',o.e||'');await p.fill('#f-kinder',o.k||'');await p.fill('#f-gezahlt',o.z||'');await send(p);return p.locator('#verdict').innerText()};
    let t=await v({e:'30000'});assert(/600,00 €/.test(t)&&/Trag deine Zuzahlungen ein/.test(t),t);assert.equal(await p.locator('#f-name').isVisible(),false);
    t=await v({e:'30.000',jahr:'2027'});assert(/600,00 €/.test(t)&&/im Voraus/.test(t),t);
    t=await v({e:'48000',partner:'ja',k:'2',z:'520'});assert(/7\.119,00/.test(t)&&/19\.512,00/.test(t)&&/21\.369,00/.test(t)&&/427,38/.test(t)&&/92,62 € mehr/.test(t),t);assert(await p.locator('#f-name').isVisible());
    t=await v({e:'48000',partner:'ja',k:'2',jahr:'2027'});assert(/7\.434,00/.test(t)&&/20\.112,00/.test(t)&&/409,08/.test(t),t);
    t=await v({e:'18000',chronisch:'ja',z:'180'});assert(/genau erreicht/.test(t),t);
    t=await v({e:'18000',chronisch:'ja',z:'200,50'});assert(/20,50 € mehr/.test(t),t);
    t=await v({sozial:'ja',z:'100'});assert(/6\.756,00/.test(t)&&/135,12/.test(t)&&/fehlen noch 35,12/.test(t),t);
    t=await v({sozial:'ja',chronisch:'ja',z:'100'});assert(/67,56/.test(t)&&/32,44 € mehr/.test(t),t);
    t=await v({e:'9000',k:'1'});assert(/rechnerisch nichts/.test(t),t);assert.equal(await p.locator('#f-name').isVisible(),false);
    t=await v({e:''});assert.equal(await p.locator('#f-einnahmen-e').isVisible(),true);
    t=await v({e:'48000',partner:'ja',k:'2',z:'520'});await fill(p,{...who,an:'Testkasse\nKassenweg 3\n12345 Musterstadt',nummer:'T000000000'});await send(p);const l=await p.locator('.letter').innerText();for(const x of ['Erstattung von Zuzahlungen für 2026, Versichertennummer T000000000','in meinem Haushalt wurden im Jahr 2026 gesetzliche Zuzahlungen von 520,00 € geleistet','427,38 €','92,62 €'])assert(l.includes(x),x+'\n'+l);assert(!/Rest des Jahres/.test(l));
    await p.pdf({path:path.join(out,'zuzahlung.pdf'),preferCSSPageSize:true});assert.deepEqual(p.errs,[]);assert.deepEqual(p.ext,[]);assert.equal(await p.evaluate(()=>Object.keys(localStorage).filter(k=>k!=='kramurai-statistics-v1').length),0);await p.context().close();results.push('zuzahlung-zehn-faelle'); }

  // Verhinderungspflege: Grenzen, Fristen, Antrag
  { const p=await open('2026-12-29');await p.goto(base+'/verhinderungspflege-abrechnen/');assert.deepEqual(await p.locator('#f-jahr option').allInnerTexts(),['2025','2026']);
    const v=async o=>{for(const [k,d] of [['jahr','2025'],['grad','2'],['wer','fremd']])await p.selectOption('#f-'+k,o[k]||d);await p.fill('#f-kosten',o.k||'');if(o.wer==='nah')await p.fill('#f-extra',o.x||'');await p.fill('#f-schon',o.s||'');await send(p);return p.locator('#verdict').innerText()};
    let t=await v({k:'900'});assert(/voraussichtlich 900,00 €/.test(t)&&/31\.12\.2026/.test(t)&&/in 2 Tagen/.test(t)&&/1\. Juli 2025/.test(t),t);
    t=await v({k:'5000'});assert(/voraussichtlich 3\.539,00 €/.test(t),t);
    t=await v({k:'5000',s:'1.000'});assert(/voraussichtlich 2\.539,00 €/.test(t),t);
    t=await v({k:'900',wer:'nah'});assert(/voraussichtlich 694,00 €/.test(t),t);
    t=await v({k:'1500',wer:'nah',grad:'3',x:'200,50'});assert(/voraussichtlich 1\.398,50 €/.test(t),t);
    t=await v({k:'3000',wer:'nah',grad:'5',x:'2000'});assert(/voraussichtlich 3\.539,00 €/.test(t),t);
    t=await v({k:'500',jahr:'2026'});assert(/31\.12\.2027/.test(t)&&!/Juli 2025/.test(t),t);
    t=await v({k:'500',s:'3539'});assert(/ausgeschöpft/.test(t),t);assert.equal(await p.locator('#f-name').isVisible(),false);
    t=await v({k:'500',grad:'1'});assert(/erst ab Pflegegrad 2/.test(t),t);
    await v({k:'900',wer:'nah',x:'50'});await fill(p,{name:'Maria Beispiel',adresse:'Testweg 1\n12345 Musterstadt',an:'Pflegekasse Test\nKassenweg 3\n12345 Musterstadt',pflegt:'Erika Beispiel',grund:'Urlaub.',ersatz:'Tom <b>Test</b>\nProbeweg 2',zeiten:'04.08.2025 bis 10.08.2025\n12.09.2025, 14 bis 18 Uhr'});await send(p);
    const l=await p.locator('.letter').innerText();for(const x of ['Antrag auf Erstattung der Verhinderungspflege 2025','Pflegegrad 2','Grund der Verhinderung: Urlaub.','Vertretung: Tom <b>Test</b>, Probeweg 2.','04.08.2025 bis 10.08.2025, 12.09.2025, 14 bis 18 Uhr.','bis zum zweiten Grad mit mir verwandt','900,00 €','Verdienstausfall von 50,00 €'])assert(l.includes(x),x+'\n'+l);assert(!l.includes('..'),l);assert.match(await p.locator('.gc-card').innerText(),/vielleicht nicht mehr rechtzeitig/);
    await p.pdf({path:path.join(out,'pflege.pdf'),preferCSSPageSize:true});assert.deepEqual(p.errs,[]);assert.deepEqual(p.ext,[]);await p.context().close();
    const q=await open('2027-01-05');await q.goto(base+'/verhinderungspflege-abrechnen/');assert.deepEqual(await q.locator('#f-jahr option').allInnerTexts(),['2026','2027']);await q.fill('#f-kosten','500');await send(q);assert.match(await q.locator('#verdict').innerText(),/31\.12\.2027/);await q.context().close();results.push('pflege-neun-faelle'); }

  // Verhinderungspflege 2027: Anteil je Pflegegrad, Kurzzeitpflege, zwei Monate Pflegegeld
  { const p=await open('2027-06-15');await p.goto(base+'/verhinderungspflege-abrechnen/');const v=async o=>{await p.selectOption('#f-jahr',o.j||'2027');await p.selectOption('#f-grad',o.g||'2');await p.selectOption('#f-wer',o.w||'fremd');await p.fill('#f-kosten',o.k);if(o.w==='nah')await p.fill('#f-extra',o.x||'');await p.fill('#f-schon',o.s||'');if((o.j||'2027')==='2027')await p.fill('#f-kurz',o.z||'');await send(p);return p.locator('#verdict').innerText()};
    for(const [g,m] of [['2','1.100,00'],['3','1.650,00'],['4','2.375,00'],['5','3.000,00']]){const t=await v({g,k:'4000'});assert(t.includes(`voraussichtlich ${m} €`)&&t.includes('31.12.2028'),t)}
    let t=await v({k:'1000',s:'300'});assert(/voraussichtlich 800,00 €/.test(t)&&/Davon noch frei\s+800,00/.test(t),t);
    t=await v({k:'1000',s:'100',z:'3000'});assert(/voraussichtlich 439,00 €/.test(t),t);t=await v({k:'1000',z:'3539'});assert(/ausgeschöpft/.test(t)&&!/3\.539/.test(t),t);
    t=await v({k:'900',w:'nah'});assert(/voraussichtlich 694,00 €/.test(t),t);t=await v({k:'900',w:'nah',x:'600'});assert(/voraussichtlich 1\.100,00 €/.test(t),t);t=await v({k:'5000',w:'nah',g:'5',x:'100'});assert(/voraussichtlich 2\.080,00 €/.test(t),t);
    assert(await p.locator('#f-kurz').isVisible());assert.match(await p.locator('label[for=f-schon]').innerText(),/2027 schon für Vertretung/);t=await v({j:'2026',k:'4000'});assert(/voraussichtlich 3\.539,00 €/.test(t)&&/31\.12\.2027/.test(t),t);assert.equal(await p.locator('#f-kurz').isVisible(),false);assert.match(await p.locator('#f-schon-h').innerText(),/zusammen/);
    await v({k:'500'});await fill(p,{name:'Maria Beispiel',adresse:'Testweg 1',an:'Pflegekasse Test',pflegt:'Erika',grund:'Urlaub',ersatz:'Tom Test',zeiten:'01.06.2027'});await send(p);assert((await p.locator('.letter').innerText()).includes('nach § 39b SGB XI für das Jahr 2027'));assert.deepEqual(p.errs,[]);await p.context().close();results.push('pflege-2027-dreizehn-faelle'); }

  // Gerät defekt: Zuständigkeit, Fristgrenzen, Briefe
  { const D='2026-12-30',go=async o=>{const p=await open(o.day||D);await p.goto(base+'/geraet-defekt/');await p.fill('#f-geliefert',o.g);await p.fill('#f-seit',o.s);
      for(const k of ['wo','zustand','schuld','stand','wunsch','loesung','art'])if(o[k])await p.selectOption('#f-'+k,o[k]);if(o.m)await p.fill('#f-gemeldet',o.m);await send(p);const t=await p.locator('#verdict').innerText();assert(await noOverflow(p));assert.deepEqual(p.errs,[]);return [p,t]};
    const is=async(o,yes,no=[],kind)=>{const [p,t]=await go(o);for(const x of yes)assert(t.includes(x),x+'\n'+t);for(const x of no)assert(!t.includes(x),'nicht: '+x+'\n'+t);if(kind)assert(await p.locator('.gc-verdict.'+kind).count(),kind+'\n'+t);return p};
    const done=async(o,yes,no,kind,extra,brief,nicht=[],pdf)=>{const p=await is(o,yes,no,kind);await fill(p,{name:who.name,adresse:who.adresse,an:'Firma Test\nProbeweg 2\n12345 Musterstadt',geraet:'Testmarke <b>W1</b>',mangel:'Die Trommel dreht nicht.\nEs piept.',...extra});await send(p);const t=await p.locator('.letter').innerText();for(const x of brief)assert(t.includes(x),x+'\n'+t);for(const x of nicht.concat(['undefined','null','NaN','..']))assert(!t.includes(x),'nicht: '+x+'\n'+t);if(pdf)await p.pdf({path:path.join(out,pdf),preferCSSPageSize:true});assert.deepEqual(p.ext,[]);assert.deepEqual(await p.evaluate(()=>Object.keys(localStorage)),['kramurai-statistics-v1']);await p.context().close()};
    const shut=async(...a)=>(await is(...a)).context().close();
    await done({g:'2026-08-15',s:'2026-12-20'},['Händler','15.08.2028','der Händler','zwölf Monate'],['Achtung'],'ok',{nummer:'R-7'},['Reklamation: Testmarke <b>W1</b>, Rechnung oder Bestellung R-7','am 15.08.2026','Seit dem 20.12.2026','Die Trommel dreht nicht. Es piept.','Ich wähle die Reparatur','13.01.2027','§ 477 BGB'],['Kulanz'],'defekt.pdf');
    await done({g:'2026-05-10',s:'2026-05-10',wunsch:'ersatz'},['10.05.2028'],['zwölf Monate'],'ok',{},['Es war von Anfang an defekt','ein mangelfreies Ersatzgerät'],['Seit dem']);
    await shut({g:'2025-12-20',s:'2026-12-20'},['der Händler'],['Beweisen muss\ndu','musst du belegen'],'ok');            // genau ein Jahr
    await done({g:'2025-12-19',s:'2026-12-20'},['musst du belegen'],[],'wait',{},['Kulanz'],['§ 477']);                       // ein Tag darüber
    await shut({g:'2025-01-30',s:'2026-12-01'},['01.04.2027'],['Achtung'],'wait');                                             // vier Monate nach dem Auftreten
    await shut({g:'2025-01-30',s:'2026-05-01'},['30.01.2027','Achtung'],[],'wait');                                            // 31 Tage übrig
    await shut({g:'2024-12-30',s:'2026-01-05'},['30.12.2026','Achtung'],[],'wait');                                            // letzter Tag
    await shut({g:'2024-12-29',s:'2026-01-05',art:'wasch'},['seit dem 29.12.2026 vorbei','Hersteller'],['nicht vorbei'],'ok');  // einen Tag zu spät
    await shut({g:'2024-12-29',s:'2026-12-30',art:'tv'},['Hersteller'],['vier Monate'],'ok');                                  // erst nach zwei Jahren aufgetreten
    await shut({day:'2026-02-28',g:'2024-02-29',s:'2025-03-01'},['28.02.2026'],[],'wait');                                     // Schaltjahr
    await shut({g:'2025-10-01',s:'2026-10-05',zustand:'gebraucht'},['ein Jahr verkürzt'],[],'wait');
    await shut({g:'2026-10-01',s:'2026-12-05',zustand:'gebraucht'},['Händler'],['verkürzt'],'ok');
    await shut({g:'2026-08-15',s:'2026-08-14'},['nicht vor der Übergabe'],[],'stop');
    await shut({g:'2026-08-15',s:'2026-12-20',stand:'verweist',m:'2026-12-19'},['bevor er aufgetreten'],[],'stop');
    await done({g:'2026-08-15',s:'2026-12-10',stand:'verweist',m:'2026-12-12'},['nicht einfach zum Hersteller'],[],'ok',{},['am 12.12.2026 gemeldet','Mein Vertragspartner sind aber Sie'],[],'defekt-verweis.pdf');
    await done({g:'2026-08-15',s:'2026-12-10',stand:'wartet',m:'2026-12-17'},['bis zum 31.12.2026'],['Zwei Wochen sind um'],'ok',{},['bis zum 06.01.2027'],['letzte Frist']);
    await done({g:'2026-08-15',s:'2026-12-10',stand:'wartet',m:'2026-12-16'},['Zwei Wochen sind um'],[],'ok',{},['letzte Frist','06.01.2027','zurückzutreten']);
    await done({g:'2026-08-15',s:'2026-10-10',stand:'fehl',loesung:'geld'},['vom Kauf zurücktreten','kleinen Mangel'],[],'ok',{preis:'499',versuch:'Reparatur vom 12. bis 20. November.'},['Rücktritt vom Kauf','(Reparatur vom 12. bis 20. November)','499,00 €','IBAN: bitte ergänzen'],[],'defekt-ruecktritt.pdf');
    await done({g:'2026-08-15',s:'2026-10-10',stand:'fehl',loesung:'minderung'},['einen Teil des Preises'],[],'ok',{minus:'120',versuch:'Austausch im November',iban:'DE00 TEST'},['Minderung des Kaufpreises','120,00 €','DE00 TEST'],['zurückgeben']);
    await done({g:'2026-08-15',s:'2026-10-10',schuld:'ja',art:'handy'},['eigene Schäden','Geräteversicherung'],['Garantie'],'ok',{nummer:'S1'},['Reparatur: ','Seriennummer S1','berufe mich auf § 479b BGB','dem Preis zugestimmt'],['Garantie'],'defekt-hersteller.pdf');
    await done({g:'2024-08-15',s:'2026-10-10',art:'handy'},['20.06.2025','wohl älter','Garantie'],[],'wait',{},['Bitte prüfen Sie, ob'],['berufe']);
    await shut({g:'2026-08-15',s:'2026-10-10',wo:'privat',art:'wasch'},['Private Verkäufer','oft unklar'],[],'wait');
    await shut({g:'2024-08-15',s:'2026-10-10',art:'sauger'},['Einzelfall'],[],'wait');
    { const [p,t]=await go({g:'2024-08-15',s:'2026-10-10',art:'anderes'});assert(/Repair-Café/.test(t)&&/Preis/.test(t),t);assert.equal(await p.locator('#f-name').isVisible(),false);await p.context().close(); }
    { const [p]=await go({g:'2024-08-15',s:'2026-10-10'});assert(await p.locator('#f-art-e').isVisible());assert.equal(await p.locator('#f-stand').isVisible(),false);await p.context().close(); }
    results.push('geraet-defekt-24-faelle'); }

  // Entlastungsbetrag: Rest aus 2026, Quartale ab 2027, Pflegegrad 1, Briefe
  { const go=async(day,o={})=>{const p=await open(day);await p.goto(base+'/entlastungsbetrag-rest/');for(const k of ['zeit','grad','vorher','monate','was'])if(o[k])await p.selectOption('#f-'+k,o[k]);if(o.u!==undefined)await p.fill('#f-genutzt',o.u);await send(p);const t=await p.locator('#verdict').innerText();assert(await noOverflow(p));assert.deepEqual(p.errs,[]);return [p,t]};
    const is=async(day,o,yes,no=[],kind)=>{const [p,t]=await go(day,o);for(const x of yes)assert(t.includes(x),x+'\n'+t);for(const x of no)assert(!t.includes(x),'nicht: '+x+'\n'+t);if(kind)assert(await p.locator('.gc-verdict.'+kind).count(),kind+t);return p},shut=async(...a)=>(await is(...a)).context().close();
    let p=await is('2026-12-30',{},['1.572,00 €','30.06.2027','höchstens','Ab 2027 kommen'],['Seit 2027'],'ok');assert.equal(await p.locator('#f-zeit').isVisible(),false);
    let [d]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Erinnerung am 1. April'}).click()]);let ics=fs.readFileSync(await d.path(),'utf8');for(const x of ['DTSTART;VALUE=DATE:20270401','30. Juni nutzen','UID:entlastungsbetrag-'])assert(ics.includes(x),x+ics);
    await fill(p,{...who,an:'Pflegekasse Test\nKassenweg 3\n12345 Musterstadt',nummer:'T1'});await send(p);let t=await p.locator('.letter').innerText();for(const x of ['Stand meines Entlastungsbetrags, Versichertennummer T1','aus dem Jahr 2026 noch nicht verbraucht','bis zum 30.06.2027 nutzen','bis zum 13.01.2027'])assert(t.includes(x),x+t);await p.pdf({path:path.join(out,'entlastung-frage.pdf'),preferCSSPageSize:true});await p.context().close();
    await shut('2026-12-30',{u:'500,50'},['1.071,50 €','Es sind noch'],['höchstens']);await shut('2026-12-30',{u:'0'},['1.572,00 €']);await shut('2026-12-30',{monate:'5',u:'100'},['655,00 €','555,00 €']);await shut('2026-12-30',{monate:'1'},['1 Monat zu 131 €','131,00 €']);
    await shut('2026-12-30',{u:'1572'},['nichts mehr übrig'],[],'info');await shut('2026-12-30',{u:'2000'},['nichts mehr übrig'],['-'],'info');
    await shut('2027-01-02',{},['1.572,00 €','Seit 2027 kommen'],['Ab 2027']);await shut('2027-01-02',{grad:'1'},['1.572,00 €'],['393']);
    await shut('2027-01-02',{zeit:'quartal',u:'93'},['393,00 €','300,00 €','31.03.2027'],['131']);await shut('2027-05-15',{zeit:'quartal'},['30.06.2027']);await shut('2027-11-02',{},['393,00 €','31.12.2027'],['2026']);
    await shut('2027-02-01',{zeit:'quartal',grad:'1',vorher:'nein'},['keinen Anspruch'],[],'stop');await shut('2027-02-01',{zeit:'quartal',grad:'1'},['393,00 €'],[],'ok');await shut('2028-07-01',{grad:'1'},['30. Juni 2028'],[],'stop');
    await shut('2027-06-30',{},['das ist heute','30.06.2027'],[],'wait');p=await is('2027-07-01',{},['393,00 €','30.09.2027'],['1.572']);assert.equal(await p.getByRole('button',{name:/Erinnerung/}).count(),0);await p.context().close();
    p=await is('2027-02-01',{was:'geld',u:'200'},['1.372,00 €']);await fill(p,{...who,an:'Pflegekasse Test',liste:'10.01.2027, Hilfe <b>GmbH</b>, 120,00 €\n17.01.2027, Hilfe GmbH, 80,00 €',summe:'200',iban:'DE00 TEST'});await send(p);t=await p.locator('.letter').innerText();for(const x of ['Hilfe <b>GmbH</b>, 120,00 €','zusammen 200,00 €','zuerst, was aus dem Jahr 2026','DE00 TEST'])assert(t.includes(x),x+t);await p.pdf({path:path.join(out,'entlastung-geld.pdf'),preferCSSPageSize:true});assert.deepEqual(p.ext,[]);assert.deepEqual(await p.evaluate(()=>Object.keys(localStorage)),['kramurai-statistics-v1']);await p.context().close();
    results.push('entlastungsbetrag-18-faelle'); }

  // Gesamtprüfung 31.12.2026: getrennte Namen, Grenze für nahe Angehörige, Erinnerung, Kaution, Freibetrag 2027
  { const p=await open('2026-12-31');await ask(p);await letter(p,'Mietkaution','Brief erstellen');await fill(p,{auszug:'2026-10-01'});await send(p);assert.match(await p.locator('.gc-verdict').innerText(),/noch keine sechs Monate/);await fill(p,{name:'Eigener Name',adresse:'Eigene Adresse 1'});await p.getByRole('button',{name:'Zurück zum Ergebnis'}).click();
    await letter(p,'Vertretung in der Pflege','Betrag schätzen');assert.equal(await p.locator('#f-name').inputValue(),'');await p.fill('#f-kosten','100');await send(p);await fill(p,{name:'Gepflegte Person',adresse:'Pflegeweg 2'});await p.getByRole('button',{name:'Zurück zum Ergebnis'}).click();
    await letter(p,'Entlastungsbetrag nutzen','Rest berechnen');assert.equal(await p.locator('#f-name').inputValue(),'Gepflegte Person');await p.getByRole('button',{name:'Zurück zum Ergebnis'}).click();
    await letter(p,'Strom- oder Gasguthaben','Brief erstellen');assert.equal(await p.locator('#f-name').inputValue(),'Eigener Name');assert.equal(await p.locator('#f-adresse').inputValue(),'Eigene Adresse 1');assert.deepEqual(p.errs,[]);
    await p.goto(base+'/kaution-zurueckfordern/');for(const [d,x] of [['2026-12-15',/bis zum 26\.01\.2027/],['2026-05-01',/mehr als sechs Monate/],['2023-05-01',/Achtung: Der Anspruch kann schon am 31\.12\.2026/],['2022-05-01',/seit dem 31\.12\.2025 verjährt/]]){await p.fill('#f-auszug',d);await send(p);assert.match(await p.locator('.gc-verdict').innerText(),x)}
    await p.goto(base+'/verhinderungspflege-abrechnen/');await p.selectOption('#f-jahr','2026');await p.selectOption('#f-wer','nah');assert.equal(await p.locator('#f-nahe').isVisible(),false);
    const v=async(k,s,n,x)=>{await p.fill('#f-kosten',k);await p.fill('#f-schon',s);if(await p.locator('#f-nahe').isVisible())await p.fill('#f-nahe',n);await p.fill('#f-extra',x);await send(p);return p.locator('#verdict').innerText()};
    let t=await v('900','694','694','80');assert(/voraussichtlich 80,00 €/.test(t)&&/Rest der Grenze/.test(t),t);t=await v('900','694','694','');assert(/Grenze für nahe Angehörige ist für 2026 schon ausgeschöpft/.test(t),t);
    t=await v('900','500','200','');assert(/voraussichtlich 494,00 €/.test(t),t);t=await v('900','500','','');assert(/voraussichtlich 694,00 €/.test(t)&&/sonst ist der Betrag zu hoch/.test(t),t);t=await v('900','','','');assert(/voraussichtlich 694,00 €/.test(t)&&!/zu hoch/.test(t),t);await p.selectOption('#f-wer','fremd');assert.equal(await p.locator('#f-nahe').isVisible(),false);t=(await send(p),await p.locator('#verdict').innerText());assert(/voraussichtlich 900,00 €/.test(t),t);
    await p.goto(base+'/zuzahlungsbefreiung-rechner/');const z=async(j,k)=>{await p.selectOption('#f-jahr',j);await p.fill('#f-einnahmen','40000');await p.fill('#f-kinder',k);await send(p);return p.locator('#verdict').innerText()};
    t=await z('2027','2');assert(/noch nicht endgültig/.test(t)&&/9\.756,00 €/.test(t)&&/um bis zu 12,00 € höher/.test(t),t);assert(!/endgültig/.test(await z('2027','')));assert(!/endgültig/.test(await z('2026','2')));assert.deepEqual(p.errs,[]);await p.context().close();
    const q=await open('2027-02-01');await q.goto(base+'/entlastungsbetrag-rest/');await send(q);assert.equal(await q.getByRole('button',{name:/^Erinnerung/}).count(),1);await q.selectOption('#f-zeit','quartal');await send(q);assert.equal(await q.getByRole('button',{name:/^Erinnerung/}).count(),0);assert.deepEqual(q.errs,[]);await q.context().close();
    const e=await open('2027-02-01');await e.goto(base+'/404.html');assert(await e.locator('main a').count()===4&&await noOverflow(e));await e.context().close();results.push('gesamtpruefung-namen-grenzen-hinweise'); }

  // Foto-Protokoll
  { const p=await open('2026-12-27');await p.addInitScript(()=>{window.prints=0;window.print=()=>{window.prints++}});await p.goto(base+'/foto-protokoll/');
    await p.getByRole('button',{name:'Als PDF speichern'}).click();assert.match(await p.locator('#meldung').innerText(),/zuerst ein Foto/);assert.equal(await p.evaluate(()=>prints),0);
    const pic=n=>({name:n,mimeType:'image/jpeg',buffer:fs.readFileSync(path.join(root,'assets/social/geld-zurueck-check-20261227.jpg'))});await p.setInputFiles('#fotos',[pic('a.jpg'),pic('b.jpg'),{name:'kaputt.jpg',mimeType:'image/jpeg',buffer:Buffer.from('nein')},pic('c.jpg')]);await p.waitForFunction(()=>/3 Fotos bereit/.test(document.getElementById('meldung').textContent));assert.match(await p.locator('#meldung').innerText(),/Eine Datei konnte nicht/);
    await p.fill('#titel','Rückgabe <b>Router</b>');await p.fill('#notiz','Zeile 1\nZeile 2');await p.locator('#liste input').nth(0).fill('Vorderseite');await p.getByRole('button',{name:'Foto 3 entfernen'}).click();assert.equal(await p.locator('#liste li').count(),2);
    await p.getByRole('button',{name:'Als PDF speichern'}).click();assert.equal(await p.evaluate(()=>prints),1);assert.equal(await p.locator('#dokument b').count(),0);assert.equal(await p.locator('#dokument figure img').count(),2);
    await p.pdf({path:path.join(out,'foto.pdf'),preferCSSPageSize:true});assert(await noOverflow(p));assert.equal(await p.evaluate(()=>indexedDB.databases().then(d=>d.length)),0);assert.deepEqual(p.ext,[]);assert.deepEqual(p.errs,[]);await p.context().close();results.push('foto-protokoll'); }

  // Nebenkosten: Grenze exakt
  { const p=await open('2026-12-27');await ask(p);await letter(p,'Verspätete Nebenkostenabrechnung','Frist prüfen');
    const v=async(e,z)=>{await fill(p,{ende:e,zugang:z});await send(p);return p.locator('.gc-verdict').innerText()};
    assert.match(await v('2024-12-31','2025-12-31'),/rechtzeitig.*31\.12\.2025.*31\.12\.2026/s);
    assert.match(await v('2024-12-31','2026-01-01'),/zu spät.*31\.12\.2025/s);
    assert.match(await v('2025-02-28','2026-02-28'),/rechtzeitig/);assert.match(await v('2025-02-28','2026-03-01'),/zu spät.*28\.02\.2026/s);
    assert.match(await v('2024-12-31','2024-12-01'),/nicht vor dem Ende/);
    await v('2024-12-31','2026-01-15');assert.equal(await p.locator('.letter').count(),0);assert(await p.locator('#f-name').isVisible());await send(p);assert(await p.locator('#f-name-e').isVisible());
    await fill(p,{...who,betrag:'abc'});await send(p);assert(await p.locator('#f-betrag-e').isVisible());
    await fill(p,{betrag:'1.234,5'});await send(p);
    const t=await p.locator('.letter').innerText();for(const x of ['1.234,50 €','15.01.2026','31.12.2025','10.01.2027','Erika Beispiel'])assert(t.includes(x),x+'\n'+t);
    await p.pdf({path:path.join(out,'nebenkosten.pdf'),preferCSSPageSize:true});await p.context().close();results.push('nebenkosten-grenzfaelle'); }

  // Kaution, mit gefährlichen Zeichen
  { const p=await open('2026-12-27');await ask(p);await letter(p,'Mietkaution','Brief erstellen');
    assert.equal(await p.locator('#f-name').isVisible(),false);await fill(p,{auszug:'2026-12-20'});await send(p);await fill(p,{...who,name:'<img src=x onerror=alert(1)>',wohnung:'Altweg 3\n12345 Musterstadt',betrag:'850'});await send(p);
    assert.match(await p.locator('.gc-verdict').innerText(),/noch keine sechs Wochen.*31\.01\.2027/s);assert.equal(await p.locator('.letter img').count(),0);
    const t=await p.locator('.letter').innerText();assert(t.includes('850,00 €')&&t.includes('Altweg 3, 12345 Musterstadt')&&t.includes('bitte ergänzen'));
    await p.getByRole('button',{name:'Ändern'}).click();assert.equal(await p.inputValue('#f-betrag'),'850');await fill(p,{name:who.name,auszug:'2026-06-30'});await send(p);
    await p.pdf({path:path.join(out,'kaution.pdf'),preferCSSPageSize:true});
    assert.deepEqual(await p.evaluate(()=>Object.keys(localStorage).concat(Object.keys(sessionStorage))),['kramurai-statistics-v1']);assert.equal(await p.evaluate(()=>indexedDB.databases().then(d=>d.length)),0);assert.deepEqual(p.ext,[]);assert.deepEqual(p.errs,[]);
    await p.context().close();results.push('kaution-escaping-keine-speicherung'); }

  // Strom
  { const p=await open('2026-12-27');await ask(p);await letter(p,'Strom- oder Gasguthaben','Brief erstellen');
    assert.equal(await p.locator('#f-rechnung').isVisible(),false);await fill(p,{ende:'2026-11-15'});await send(p);assert.match(await p.locator('.gc-verdict').innerText(),/noch bis zum 27\.12\.2026/);
    await fill(p,{ende:'2026-11-14'});await send(p);assert.match(await p.locator('.gc-verdict').innerText(),/26\.12\.2026 abgelaufen/);
    await p.selectOption('#f-was','guthaben');assert(await p.locator('#f-rechnung').isVisible());await fill(p,{rechnung:'2026-12-01'});await send(p);await fill(p,who);await send(p);
    assert((await p.locator('.letter').innerText()).includes('01.12.2026 weist ein Guthaben'));await p.context().close();results.push('strom-fristen'); }

  // Gutschein: laufende, verkürzte und abgelaufene Frist
  { const go=async(day,f,w)=>{const p=await open(day);await ask(p,['gutschein']);await letter(p,'Gutschein einlösen','Nachricht an den Händler');await fill(p,f);await send(p);const v=await p.locator('.gc-verdict').innerText();for(const x of w)assert(v.includes(x),x+' | '+v);return p};
    const who2={an:'Muster GmbH',name:'Erika Beispiel',betrag:'50',nummer:'A-1'};
    let p=await go('2026-12-28',{kauf:'2023-05-10'},['bis zum 31.12.2026','hält die Frist nicht sicher an']);await fill(p,who2);await send(p);let t=await p.locator('.letter').innerText();for(const x of ['50,00 €','10.05.2023','Nummer A-1','verlängern','noch vor dem 31.12.2026'])assert(t.includes(x),x+t);assert.equal(await p.locator('.gc-card h2').first().innerText(),'Deine Nachricht ist fertig');await p.context().close();
    p=await go('2026-12-28',{kauf:'2025-03-01',frist:'2026-03-01'},['Die aufgedruckte Frist ist vorbei','31.12.2028']);assert(!(await p.locator('.gc-verdict').innerText()).includes('sicher an'));await fill(p,who2);await send(p);t=await p.locator('.letter').innerText();assert(t.includes('entgangenen Gewinns')&&t.includes('31.12.2028'));await p.context().close();
    p=await go('2027-01-01',{kauf:'2023-05-10'},['endeten am 31.12.2026']);await fill(p,who2);await send(p);assert((await p.locator('.letter').innerText()).includes('Kulanz'));await p.context().close();
    p=await go('2027-01-01',{kauf:'2023-05-10',frist:'2028-05-10'},['Laut Aufdruck','10.05.2028']);await p.context().close();
    p=await go('2026-12-28',{kauf:'2025-03-01',frist:'2024-03-01'},['nicht vor dem Kauf']);assert.equal(await p.locator('#f-an').isVisible(),false);assert.deepEqual(p.errs,[]);await p.context().close();results.push('gutschein-nachrichten'); }

  // Steuer: Hinweis nur kurz vor Fristende, keine Provisionslinks; Nebenkosten-Erinnerung
  { let p=await open('2026-12-28');await ask(p,['steuer']);let t=await p.locator('.gc-result').innerText();for(const x of ['Für 2023 bis 2025','Für 2022 ist das jetzt sehr knapp','Wir bekommen für diese Links nichts'])assert(t.includes(x),x);for(const h of await p.locator('.gc-links a').evaluateAll(a=>a.map(x=>x.href)))assert(!h.includes('?')&&!h.includes('#'),h);await p.context().close();
    p=await open('2027-03-01');await ask(p,['steuer']);t=await p.locator('.gc-result').innerText();assert(!t.includes('sehr knapp')&&t.includes('Für 2024 bis 2026'));await p.context().close();
    p=await open('2027-01-08');await ask(p,['nebenkosten','heizung','zuzahlung']);t=await p.locator('.gc-results').innerText();assert(!t.includes('Lass dich am 1. Januar'));assert.equal(await p.getByRole('button',{name:'Erinnerung am 1. Januar'}).count(),0);const all=await p.locator('.gc-results').textContent();for(const x of ['Kalenderjahr 2025 erst jetzt? Die Frist endete am 31.12.2026','müssen seit dem 1. Januar 2027','Seit 2027 sind die Zuzahlungen'])assert(all.includes(x),x);await p.context().close();
    p=await open('2026-12-28');await ask(p,['nebenkosten']);const [d]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Erinnerung am 1. Januar'}).click()]);const ics=fs.readFileSync(await d.path(),'utf8');for(const x of ['DTSTART;VALUE=DATE:20270101','DTEND;VALUE=DATE:20270102','Nebenkostenabrechnung 2025','TRIGGER:PT10H'])assert(ics.includes(x),x+ics);await p.context().close();results.push('steuer-und-erinnerung'); }

  // Kalender und Links
  { const p=await open('2026-12-27');await ask(p);const [d]=await Promise.all([p.waitForEvent('download'),p.locator('.gc-result').first().getByRole('button',{name:'Frist in Kalender'}).click()]);
    const ics=fs.readFileSync(await d.path(),'utf8');assert(ics.includes('DTSTART;VALUE=DATE:20261231')&&ics.includes('END:VCALENDAR\r\n'));
    const hrefs=await p.locator('.gc-result a').evaluateAll(a=>a.map(x=>x.href));assert(hrefs.every(h=>!h.includes('?')));fs.writeFileSync(path.join(out,'links.txt'),[...new Set(hrefs)].join('\n'));await p.context().close();results.push('kalender-und-links'); }

  for(const w of [320,390,768,1280]){const p=await open('2026-12-27',w);assert(await noOverflow(p),'Start '+w);await ask(p);await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));assert(await noOverflow(p),'Ergebnis '+w);await p.screenshot({path:path.join(out,`ergebnis-${w}.png`),fullPage:true});
    await letter(p,'Mietkaution','Brief erstellen');assert(await noOverflow(p),'Formular '+w);await p.screenshot({path:path.join(out,`formular-${w}.png`),fullPage:true});
    await p.goto(base+'/');assert(await noOverflow(p),'Startseite '+w);await p.screenshot({path:path.join(out,`start-${w}.png`),fullPage:true});
    for(const h of await p.locator('main a[href^="/"]').evaluateAll(a=>a.map(x=>x.href)))assert.equal((await p.request.get(h)).status(),200,h);assert.deepEqual(p.errs,[]);await p.context().close()}
  results.push('vier-breiten-und-startseite');
  // Neue Besucher ohne Statistik-Auswahl: Kein sichtbarer Knopf darf verdeckt sein.
  for(const [w,h] of [[320,568],[390,664],[412,839],[1280,800]])for(const u of ['','geld-zurueck-check/','nebenkosten-frist/','kaution-zurueckfordern/','internet-ausfall-entschaedigung/','zuzahlungsbefreiung-rechner/','verhinderungspflege-abrechnen/','geraet-defekt/','entlastungsbetrag-rest/','foto-protokoll/','entsorgungsnachweis-starterbatterie/','retoure-dokumentieren/','router-zurueckgeben/','handy-trade-in-dokumentieren/','autoverkauf-dokumentieren/','reparatur-dokumentieren/']){
    const p=await open('2026-12-27',w,true,h);await p.goto(base+'/'+u);await p.waitForTimeout(150);assert(await p.locator('.statistics-panel').isVisible(),u);assert.equal(await p.locator('.statistics-panel').evaluate(e=>getComputedStyle(e).position),'static',u);
    const covered=await p.evaluate(()=>[...document.querySelectorAll('main a.btn,main a.button,main button')].filter(x=>{const q=x.getBoundingClientRect();if(!q.height||q.top<0||q.bottom>innerHeight||x.closest('.statistics-panel')||x.disabled||!x.checkVisibility({visibilityProperty:true}))return false;const e=document.elementFromPoint(q.x+q.width/2,q.y+q.height/2);return !(e&&(x.contains(e)||e.closest('.gc-go,.wizard-nav')))}).map(x=>x.textContent));assert.deepEqual(covered,[],u+w);assert(await noOverflow(p),u+w);await p.getByRole('button',{name:'Ohne Statistik'}).click();assert.equal(await p.locator('.statistics-panel').isVisible(),false);await p.context().close()}
  results.push('neue-besucher-statistik-abfrage');
  await b.close();srv.close();console.log(JSON.stringify({out,results},null,1));
})().catch(e=>{console.error(e);process.exit(1)});
