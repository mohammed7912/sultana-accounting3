const http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
let QR=null;try{QR=require('qrcode');}catch(e){}

/* الملفات المسموح بتقديمها عبر HTTP فقط (لا main.js ولا server.js ولا غيرها) */
const STATIC=new Set(['app.html','icon.png','icon.ico']);
const TYPES={'.html':'text/html; charset=utf-8','.png':'image/png','.ico':'image/x-icon'};
const MAX_BODY=60e6;
const LOOPBACK=new Set(['127.0.0.1','::1','::ffff:127.0.0.1']);
/* يمنع DNS-rebinding: لا نقبل إلا عناوين IP أو localhost في ترويسة Host */
const HOST_OK=/^(localhost|\[::1\]|\d{1,3}(\.\d{1,3}){3})(:\d+)?$/i;

function cookieOf(req,name){const m=(req.headers.cookie||'').split(/;\s*/).find(c=>c.startsWith(name+'='));return m?decodeURIComponent(m.slice(name.length+1)):''}
function sameToken(a,b){if(!a||!b||a.length!==b.length)return false;let r=0;for(let i=0;i<a.length;i++)r|=a.charCodeAt(i)^b.charCodeAt(i);return r===0}
const safeJson=t=>String(t).replace(/</g,'\\u003c').replace(/[\u2028\u2029]/g,c=>'\\u'+c.charCodeAt(0).toString(16));

/*
 token: رمز وصول للأجهزة الأخرى على الشبكة. الجهاز المضيف نفسه (127.0.0.1) لا يحتاجه.
 الهاتف يفتح الرابط الذي يحمل ?t=TOKEN مرة واحدة فيُحفظ الرمز في كوكي ويُحوَّل إلى الصفحة الرئيسية.
*/
function startServer({appDir,dataFile,port=5081,host='127.0.0.1',token=''}){
 const readData=()=>{try{return fs.existsSync(dataFile)?fs.readFileSync(dataFile,'utf8'):'{}'}catch(e){return '{}'}};
 const lanIPs=()=>{const ips=[];try{const ifs=os.networkInterfaces();for(const n in ifs)for(const ni of ifs[n])if(ni.family==='IPv4'&&!ni.internal)ips.push(ni.address);}catch(e){}return ips};
 const lanUrls=()=>lanIPs().map(ip=>'http://'+ip+':'+port+'/'+(token?'?t='+token:''));
 const deny=(res,code,msg)=>{res.statusCode=code;res.setHeader('Content-Type','text/plain; charset=utf-8');res.end(msg)};

 const srv=http.createServer((req,res)=>{
  let u;try{u=new URL(req.url,'http://x')}catch(e){return deny(res,400,'bad')}
  if(!HOST_OK.test(req.headers.host||''))return deny(res,403,'host');
  const p=u.pathname;
  const local=LOOPBACK.has(req.socket.remoteAddress);
  let authed=local||!token;
  if(!authed){
   const qt=u.searchParams.get('t');
   if(qt&&sameToken(qt,token)&&req.method==='GET'&&(p==='/'||p==='/index.html')){
    res.statusCode=302;res.setHeader('Set-Cookie','st='+encodeURIComponent(token)+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=31536000');res.setHeader('Location','/');return res.end()}
   authed=sameToken(cookieOf(req,'st'),token)}
  if(!authed)return deny(res,401,'غير مصرّح — افتح الرابط الكامل من رمز QR الظاهر في نافذة خادم السلطنة على الكمبيوتر.');

  if(p==='/api/load'){res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');return res.end(readData())}
  if(p==='/api/lan'){
   const urls=lanUrls();res.setHeader('Content-Type','application/json; charset=utf-8');
   const send=qr=>res.end(JSON.stringify({urls,qr,port}));
   if(QR&&urls[0]){QR.toDataURL(urls[0],{margin:1,width:240},(e,d)=>send(e?'':d))}else send('');return}
  if(p==='/api/save'){
   if(req.method!=='POST')return deny(res,405,'method');
   if(req.headers['x-sultana']!=='1')return deny(res,403,'header');
   const origin=req.headers.origin;if(origin&&origin!=='http://'+req.headers.host)return deny(res,403,'origin');
   const chunks=[];let size=0,dead=false;
   req.on('data',c=>{if(dead)return;size+=c.length;if(size>MAX_BODY){dead=true;res.statusCode=413;res.end('big');req.destroy();return}chunks.push(c)});
   req.on('end',()=>{if(dead)return;try{
     const b=Buffer.concat(chunks).toString('utf8');JSON.parse(b);
     const tmp=dataFile+'.tmp';fs.writeFileSync(tmp,b);
     try{if(fs.existsSync(dataFile))fs.copyFileSync(dataFile,dataFile+'.bak')}catch(e){}
     fs.renameSync(tmp,dataFile);res.end('ok')}catch(e){res.statusCode=400;res.end('bad')}});
   return}
  if(req.method!=='GET'&&req.method!=='HEAD')return deny(res,405,'method');
  const f=(p==='/'||p==='/index.html')?'app.html':p.replace(/^\//,'');
  if(!STATIC.has(f))return deny(res,404,'غير موجود');
  const fp=path.join(appDir,f);
  fs.readFile(fp,(e,data)=>{
   if(e)return deny(res,404,'غير موجود');
   if(f==='app.html'){
    const inj=`<script>window.__SULTANA_SERVER__=true;try{window.__SULTANA_DB__=${safeJson(readData())};for(const k in window.__SULTANA_DB__)localStorage.setItem(k,window.__SULTANA_DB__[k])}catch(e){}</script>`;
    data=Buffer.from(data.toString('utf8').replace('</head>',()=>inj+'</head>'),'utf8');
   }
   res.setHeader('Content-Type',TYPES[path.extname(fp)]||'application/octet-stream');
   res.setHeader('Cache-Control','no-store');
   res.setHeader('X-Content-Type-Options','nosniff');
   res.end(data);
  });
 });
 srv.lanUrls=lanUrls;
 return new Promise((resolve,reject)=>{srv.once('error',reject);srv.listen(port,host,()=>resolve(srv))});
}
module.exports={startServer};
if(require.main===module){startServer({appDir:__dirname,dataFile:path.join(__dirname,'sultana-data.json'),port:+process.argv[2]||5081}).then(()=>console.log('listening')).catch(e=>{console.error(e.code||e.message);process.exit(1)})}
