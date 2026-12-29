// Erzeugt die leeren Batterie-Vordrucke aus der Seite selbst, mit und ohne Logo, am Computer ausfüllbar.
// Einmalig nötig: npm install pdf-lib (außerhalb des Projekts), dann PDF_LIB_MODULE=<Pfad> node tools/build_battery_form.cjs
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),{PDFDocument,StandardFonts,rgb}=require(process.env.PDF_LIB_MODULE||'pdf-lib'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml'};
const server=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]);if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))});
const MM=72/25.4,PX=.75,names={name:'Name',datum:'Tag der Rückgabe',anschrift:'Anschrift',haendler:'Onlinehändler',bestellung:'Bestellnummer',art:'Bezeichnung',anzahl:'Anzahl',stelle:'Annahmestelle mit Anschrift',ausgestellt:'Ort und Datum'};
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
 // Breite der bedruckbaren Fläche: 180 mm. So liegen die Kästen am Bildschirm wie im PDF.
 const p=await b.newPage({locale:'de-DE',viewport:{width:Math.round(180/25.4*96),height:1000}});
 for(const [file,plain] of [['batterie-entsorgungsnachweis-vordruck.pdf',false],['batterie-entsorgungsnachweis-neutral.pdf',true]]){
  await p.emulateMedia({media:'print'});await p.goto(`http://127.0.0.1:${server.address().port}/entsorgungsnachweis-starterbatterie/`);await p.waitForLoadState('networkidle');
  await p.evaluate(plain=>{document.title='Batterie-Entsorgungsnachweis, Vordruck';if(plain)document.querySelector('#vordruck .pdf-head').remove();if(plain)document.querySelector('.bn-foot').textContent=document.querySelector('.bn-foot').textContent.split(' · ')[0];document.querySelector('[data-feld=art]').textContent=''},plain);
  const boxes=await p.evaluate(()=>{const top=document.getElementById('vordruck').getBoundingClientRect();return [...document.querySelectorAll('.bn-box')].filter(n=>n.dataset.feld).map(n=>{const r=n.getBoundingClientRect();return {id:n.dataset.feld,x:r.left-top.left,y:r.top-top.top,w:r.width,h:r.height}})});
  const doc=await PDFDocument.load(await p.pdf({preferCSSPageSize:true,tagged:true})),page=doc.getPage(0),H=page.getHeight(),form=doc.getForm(),font=await doc.embedFont(StandardFonts.Helvetica);
  if(doc.getPageCount()!==1)throw new Error('Der Vordruck passt nicht auf eine Seite');
  for(const f of boxes){const t=form.createTextField(names[f.id]);if(f.id==='stelle')t.enableMultiline();if(f.id==='art')t.setText('Gebrauchte Starterbatterie');
   t.addToPage(page,{x:15*MM+f.x*PX+3,y:H-15*MM-(f.y+f.h)*PX+2,width:f.w*PX-6,height:f.h*PX-4,borderWidth:0,backgroundColor:undefined,textColor:rgb(.07,.07,.07),font});t.setFontSize(11);
   // Der Kasten ist schon gedruckt, das Feld selbst bleibt ohne Rahmen.
   for(const w of t.acroField.getWidgets())w.getOrCreateAppearanceCharacteristics().setBorderColor([])}
  form.updateFieldAppearances(font);doc.setLanguage('de');doc.setTitle(plain?'Batterie-Entsorgungsnachweis, neutraler Vordruck':'Batterie-Entsorgungsnachweis, Vordruck',{showInWindowTitleBar:true});
  fs.writeFileSync(path.join(root,'assets',file),await doc.save())}
 await b.close();server.close()})().catch(e=>{console.error(e);process.exit(1)});
