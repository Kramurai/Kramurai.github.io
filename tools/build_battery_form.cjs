// Erzeugt den leeren Batterie-Vordruck aus der Seite selbst: node tools/build_battery_form.cjs
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml'};
const server=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]);if(f.endsWith('/')||f.endsWith(path.sep))f+='index.html';if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});const p=await b.newPage({locale:'de-DE'});
await p.goto(`http://127.0.0.1:${server.address().port}/entsorgungsnachweis-starterbatterie/`);await p.evaluate(()=>{document.title='Batterie-Entsorgungsnachweis, neutraler Vordruck'});
await p.pdf({path:path.join(root,'assets/batterie-entsorgungsnachweis-vordruck.pdf'),preferCSSPageSize:true,tagged:true});await b.close();server.close()})();
