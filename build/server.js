const http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
let QR=null;try{QR=require('qrcode');}catch(e){}
function startServer({appDir,dataFile,port=5081,host='127.0.0.1'}){
 const types={'.html':'text/html; charset=utf-8','.png':'image/png','.ico':'image/x-icon','.json':'application/json; charset=utf-8','.js':'text/javascript; charset=utf-8'};
 const readData=()=>{try{return fs.existsSync(dataFile)?fs.readFileSync(dataFile,'utf8'):'{}'}catch(e){return '{}'}};
 const srv=http.createServer((req,res)=>{
  let u;try{u=new URL(req.url,'http://x')}catch(e){res.statusCode=400;return res.end('bad')}
  const p=u.pathname;
  if(p==='/api/load'){res.setHeader('Content-Type','application/json; charset=utf-8');return res.end(readData())}
  if(p==='/api/lan'){const ips=[];try{const ifs=os.networkInterfaces();for(const n in ifs)for(const ni of ifs[n])if(ni.family==='IPv4'&&!ni.internal)ips.push(ni.address);}catch(e){}
   const urls=ips.map(ip=>'http://'+ip+':'+port+'/');res.setHeader('Content-Type','application/json; charset=utf-8');
   const send=qr=>res.end(JSON.stringify({urls,qr,port}));
   if(QR&&urls[0]){QR.toDataURL(urls[0],{margin:1,width:240},(e,u)=>send(e?'':u));}else send('');return}
  if(p==='/api/save'&&req.method==='POST'){let b='';req.on('data',c=>{b+=c;if(b.length>60e6){req.destroy()}});req.on('end',()=>{try{JSON.parse(b);const tmp=dataFile+'.tmp';fs.writeFileSync(tmp,b);fs.renameSync(tmp,dataFile);res.end('ok')}catch(e){res.statusCode=400;res.end('bad')}});return}
  // static
  let f=(p==='/'||p==='/index.html')?'app.html':p.replace(/^\//,'');
  if(f.includes('..')){res.statusCode=403;return res.end('no')}
  const fp=path.join(appDir,f);
  fs.readFile(fp,(e,data)=>{
   if(e){res.statusCode=404;return res.end('غير موجود')}
   if(f==='app.html'){
    const inj=`<script>window.__SULTANA_SERVER__=true;try{window.__SULTANA_DB__=${readData()};for(const k in window.__SULTANA_DB__)localStorage.setItem(k,window.__SULTANA_DB__[k])}catch(e){}</script>`;
    data=Buffer.from(data.toString('utf8').replace('</head>',inj+'</head>'),'utf8');
   }
   res.setHeader('Content-Type',types[path.extname(fp)]||'application/octet-stream');
   res.setHeader('Cache-Control','no-store');
   res.end(data);
  });
 });
 return new Promise((resolve,reject)=>{srv.once('error',reject);srv.listen(port,host,()=>resolve(srv))});
}
module.exports={startServer};
if(require.main===module){startServer({appDir:__dirname,dataFile:path.join(__dirname,'sultana-data.json'),port:+process.argv[2]||5081}).then(()=>console.log('listening')).catch(e=>{console.error(e.code||e.message);process.exit(1)})}
