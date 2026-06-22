const http=require('http'),fs=require('fs'),path=require('path'),url=require('url'),crypto=require('crypto');
const PORT=3000,ADMIN_PWD='wenchuang2024';
const BASE=process.cwd(),DATA_DIR=path.join(BASE,'data'),PUBLIC_DIR=path.join(BASE,'public');
if(!fs.existsSync(DATA_DIR))fs.mkdirSync(DATA_DIR,{recursive:true});
function lj(f){try{return JSON.parse(fs.readFileSync(path.join(DATA_DIR,f),'utf8'))}catch{return null}}
function sj(f,d){fs.writeFileSync(path.join(DATA_DIR,f),JSON.stringify(d,null,2),'utf8')}
const DP=[{id:1,name:'手账本·素笺',category:'手账',price:28,desc:'米色环保纸张128页可书写',color:'#8B5E3C',emoji:'📒'},{id:2,name:'黄铜钢笔',category:'文具',price:45,desc:'黄铜笔杆EF笔尖',color:'#B8860B',emoji:'🖊️'},{id:3,name:'城市明信片套装',category:'文创',price:18,desc:'12张手绘城市风景',color:'#5C8A8A',emoji:'🏙️'},{id:4,name:'镂空金属书签',category:'文创',price:15,desc:'黄铜镂空雕刻配流苏',color:'#CD853F',emoji:'🔖'},{id:5,name:'和纸贴纸包',category:'手账',price:12,desc:'20枚和纸贴纸',color:'#DB7093',emoji:'🌸'},{id:6,name:'帆布手提袋',category:'生活',price:39,desc:'12安纯棉帆布',color:'#6B8E6B',emoji:'👜'},{id:7,name:'木质冰箱贴',category:'生活',price:8,desc:'天然木片手绘',color:'#D2691E',emoji:'🧲'},{id:8,name:'牛皮纸笔记本',category:'手账',price:22,desc:'牛皮纸封面A6口袋大小',color:'#A0522D',emoji:'📓'},{id:9,name:'和纸胶带套装',category:'手账',price:16,desc:'3卷装每卷3cm×5m',color:'#9370DB',emoji:'🎀'},{id:10,name:'陶瓷杯垫套装',category:'生活',price:25,desc:'4片装手绘釉下彩',color:'#4682B4',emoji:'☕'}];
function gp(){const p=lj('products.json');if(p&&p.length)return p;sj('products.json',DP);return DP}
function go(){return lj('orders.json')||[]}
function gc(){return lj('config.json')||{qr:''}}
let token=null;
function sjr(r,d,s=200){r.writeHead(s,{'Content-Type':'application/json;charset=utf-8','Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,PUT,DELETE,OPTIONS','Access-Control-Allow-Headers':'Content-Type,x-admin-token'});r.end(JSON.stringify(d))}
function pb(r){return new Promise((rs,rj)=>{let b='';r.on('data',c=>b+=c);r.on('end',()=>{try{rs(JSON.parse(b||'{}'))}catch{rs({})}})})
}
function au(r){const t=r.headers['x-admin-token'];if(t===token)return true;sjr(r,{error:'未授权'},401);return false}
const MIME={'html':'text/html;charset=utf-8','css':'text/css','js':'application/javascript','png':'image/png','jpg':'image/jpeg','svg':'image/svg+xml','ico':'image/x-icon'};
http.createServer(async(req,r)=>{
  const m=req.method.toLowerCase(),p=url.parse(req.url,true).pathname;
  if(m==='options'){r.writeHead(204,{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,PUT,DELETE,OPTIONS','Access-Control-Allow-Headers':'Content-Type,x-admin-token'});r.end();return}
  try{
    const b=m==='post'||m==='put'?await pb(req):{};
    if(m==='post'&&p==='/api/login'){if(b.password===ADMIN_PWD){token=crypto.randomBytes(16).toString('hex');sjr(r,{token})}else sjr(r,{error:'密码错误'},401);return}
    if(m==='get'&&p==='/api/products'){sjr(r,{products:gp()});return}
    if(m==='post'&&p==='/api/products/bulk'){if(!au(req,r))return;if(b.products){sj('products.json',b.products);sjr(r,{success:true})}else sjr(r,{error:'no data'},400);return}
    if(m==='post'&&p==='/api/products'){if(!au(req,r))return;const p2=gp();p2.push(b);sj('products.json',p2);sjr(r,{success:true},201);return}
    const pm=p.match(/^\/api\/products\/(\d+)$/);
    if(pm&&m==='put'){if(!au(req,r))return;const id=+pm[1],ps=gp(),i=ps.findIndex(x=>x.id===id);if(i<0){sjr(r,{error:'not found'},404);return}Object.assign(ps[i],b);sj('products.json',ps);sjr(r,{success:true});return}
    if(pm&&m==='delete'){if(!au(req,r))return;const id=+pm[1];sj('products.json',gp().filter(x=>x.id!==id));sjr(r,{success:true});return}
    if(m==='get'&&p==='/api/orders'){if(!au(req,r))return;sjr(r,{orders:go()});return}
    if(m==='post'&&p==='/api/orders'){const os=go();let oo=Array.isArray(os)?os:[];oo.unshift(b);sj('orders.json',oo);sjr(r,{success:true},201);return}
    const om=p.match(/^\/api\/orders\/(\d+)$/);
    if(om&&m==='put'){if(!au(req,r))return;const id=+om[1],os=go(),i=os.findIndex(x=>x.id==id);if(i<0){sjr(r,{error:'not found'},404);return}Object.assign(os[i],b);sj('orders.json',os);sjr(r,{success:true});return}
    if(om&&m==='delete'){if(!au(req,r))return;const id=+om[1];sj('orders.json',go().filter(x=>x.id!=id));sjr(r,{success:true});return}
    if(m==='get'&&p==='/api/config'){if(!au(req,r))return;sjr(r,gc());return}
    if(m==='post'&&p==='/api/config'){if(!au(req,r))return;const c=gc();if(b.qr)c.qr=b.qr;sj('config.json',c);sjr(r,{success:true});return}
    let fp=p==='/'?'/index.html':p;fp=path.join(PUBLIC_DIR,fp);
    if(!fp.startsWith(PUBLIC_DIR)){r.writeHead(403);r.end('Forbidden');return}
    if(fp.endsWith('index.html')&&fs.existsSync(fp)){
      let html=fs.readFileSync(fp,'utf8');
      const proxy='<script>\nconst API_BASE="";let API_TOKEN=localStorage.getItem("wc_token")||"",API_READY=false;\nasync function api(m,u,b){const h={"Content-Type":"application/json"};if(API_TOKEN)h["X-Admin-Token"]=API_TOKEN;const o={method:m,headers:h};if(b)o.body=JSON.stringify(b);try{const r=await fetch(API_BASE+u,o);return await r.json()}catch(e){return null}}\ngetProducts=function(){if(API_READY&&PRODUCTS.length)return PRODUCTS;const d=localStorage.getItem("wc_products");return d?JSON.parse(d):[]}\nsaveProducts=function(p){PRODUCTS=p;localStorage.setItem("wc_products",JSON.stringify(p));renderCategories();renderProducts();if(typeof renderAdminProducts==="function")renderAdminProducts();api("POST","/api/products/bulk",{products:p})}\ndoAdminLogin=async function(){const pwd=document.getElementById("adminPwd").value;const r=await api("POST","/api/login",{password:pwd});if(r&&r.token){API_TOKEN=r.token;localStorage.setItem("wc_token",r.token);hideAdminLogin();API_READY=true;document.getElementById("customerView").style.display="none";document.getElementById("adminPanel").classList.add("show");_origDAL&&_origDAL();refreshAdmin&&refreshAdmin();await loadServerData()}else document.getElementById("loginError").style.display="block"}\nsubmitOrder=async function(){const n=document.getElementById("orderName").value.trim(),p=document.getElementById("orderPhone").value.trim(),a=document.getElementById("orderAddress").value.trim(),nt=document.getElementById("orderNote").value.trim();if(!n){toast("请输入收货人姓名");return}if(!p||!/^1\\d{10}$/.test(p)){toast("请输入正确的手机号");return}if(!a){toast("请输入收货地址");return}\nconst items=Object.entries(cart).filter(([i,q])=>q>0).map(([i,q])=>{const pr=PRODUCTS.find(x=>x.id===+i);return pr?{id:pr.id,name:pr.name,price:pr.price,qty:q,subtotal:(pr.price*q).toFixed(2)}:null}).filter(Boolean);\nconst t=cartTotal();const order={id:Date.now(),time:new Date().toLocaleString("zh-CN",{hour12:false}),timestamp:Date.now(),name:n,phone:p,address:a,note:nt,items,total:t.total.toFixed(2),status:"new"};\norders.unshift(order);localStorage.setItem("wc_orders",JSON.stringify(orders));hideModal("checkoutModal");\ndocument.getElementById("orderName").value="";document.getElementById("orderPhone").value="";document.getElementById("orderAddress").value="";document.getElementById("orderNote").value="";\nawait api("POST","/api/orders",order);showSuccessModal(order.id)}\nmarkPaid=function(id){const o=orders.find(x=>x.id===id);if(o){o.status="paid";localStorage.setItem("wc_orders",JSON.stringify(orders));refreshAdmin();toast("已标记 ✓");api("PUT","/api/orders/"+id,{status:"paid"})}}\ndeleteOrder=function(id){if(!confirm("确定删除订单 #"+id+"？"))return;orders=orders.filter(o=>o.id!==id);localStorage.setItem("wc_orders",JSON.stringify(orders));refreshAdmin();toast("已删除");api("DELETE","/api/orders/"+id)}\nuploadQR=function(inp){const f=inp.files[0];if(!f)return;const r=new FileReader();r.onload=async function(e){qrDataUrl=e.target.result;localStorage.setItem("wc_qr",qrDataUrl);document.getElementById("qrImage").src=qrDataUrl;document.getElementById("qrImage").style.display="block";document.getElementById("qrTip").textContent="请使用微信扫码付款";toast("收款码已保存 ✓");await api("POST","/api/config",{qr:qrDataUrl})};r.readAsDataURL(f);inp.value=""}\nasync function loadServerData(){if(!API_TOKEN)return;const ordR=await api("GET","/api/orders");if(ordR&&ordR.orders){orders=ordR.orders;localStorage.setItem("wc_orders",JSON.stringify(orders))}\nconst cfgR=await api("GET","/api/config");if(cfgR&&cfgR.qr){qrDataUrl=cfgR.qr;localStorage.setItem("wc_qr",cfgR.qr);document.getElementById("qrImage").src=cfgR.qr;document.getElementById("qrImage").style.display="block"}\nconst prodR=await api("GET","/api/products");if(prodR&&prodR.products){PRODUCTS=prodR.products;localStorage.setItem("wc_products",JSON.stringify(PRODUCTS));renderCategories();renderProducts();updateCart()}\nif(typeof refreshAdmin==="function")refreshAdmin()}\nif(API_TOKEN){API_READY=true;loadServerData()}\nloadServerData()\n</script>';
      html=html.replace('</body>',proxy+'</body>');
      r.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Content-Length':Buffer.byteLength(html,'utf8')});r.end(html);return
    }
    if(!fs.existsSync(fp)){r.writeHead(404);r.end('Not Found');return}
    const d=fs.readFileSync(fp);const ext=path.extname(fp).slice(1);
    r.writeHead(200,{'Content-Type':MIME[ext]||'application/octet-stream'});r.end(d);
  }catch(e){sjr(r,{error:e.message},500)}
}).listen(PORT,()=>{console.log('\n🏮 巷往文创服务器已启动');console.log('   本地: http://localhost:'+PORT);console.log('   密码: '+ADMIN_PWD);console.log('   按 Ctrl+C 停止\n')});
