const { app, BrowserWindow, shell, ipcMain, net } = require('electron');
const path = require('path');


function decodeEntities(s) {
  return s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#x27;|&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
}
function stripTags(s) { return decodeEntities(s.replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim(); }
function extractContactData(html) {
  const text=decodeEntities(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi,' ').replace(/<[^>]*>/g,' '));
  const emails=[...(html.matchAll(/mailto:([^"'? >]+)/gi))].map(m=>decodeEntities(m[1]));
  const phones=[...(html.matchAll(/(?:tel:|電話:)([^"'<>?]+)/gi))].map(m=>decodeEntities(m[1]));
  const emailMatch=text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  const phoneMatch=text.match(/(?:\+49|0049|0)[\s()./-]*(?:\d[\s()./-]*){7,}/);
  return {
    email:(emails.find(x=>/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(x))||emailMatch?.[0]||'').replace(/^\/\//,''),
    phone:(phones[0]||phoneMatch?.[0]||'').trim()
  };
}
ipcMain.handle('hotel:background-search', async (_event, query) => {
  const q=String(query||'').trim();
  if(q.length<3) return {website:'',email:'',phone:'',sources:[]};
  const headers={'User-Agent':'Mozilla/5.0 (compatible; HotelDatabase/1.0)','Accept':'text/html,application/xhtml+xml'};
  const searchUrl='https://html.duckduckgo.com/html/?q='+encodeURIComponent(q+' Hotel offizielle Webseite Kontakt Telefon E-Mail');
  const searchResp=await net.fetch(searchUrl,{headers});
  if(!searchResp.ok) throw new Error('Websuche nicht erreichbar (HTTP '+searchResp.status+').');
  const searchHtml=await searchResp.text();
  const candidates=[];
  const re=/<a[^>]+class=["'][^"']*result__a[^"']*["'][^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while((m=re.exec(searchHtml))&&candidates.length<8){
    let href=decodeEntities(m[1]);
    try {
      const u=new URL(href);
      if(u.hostname.includes('duckduckgo.com')&&u.searchParams.has('uddg')) href=decodeURIComponent(u.searchParams.get('uddg'));
      const parsed=new URL(href);
      if(parsed.protocol==='https:'&&!/duckduckgo|facebook|instagram|tripadvisor|booking\.com|holidaycheck|youtube|wikipedia/i.test(parsed.hostname))
        candidates.push({url:parsed.origin+parsed.pathname,title:stripTags(m[2])});
    } catch {}
  }
  let website='',email='',phone='';
  for(const candidate of candidates.slice(0,5)){
    if(!website) website=candidate.url;
    try{
      const page=await net.fetch(candidate.url,{headers,redirect:'follow'});
      if(!page.ok) continue;
      const html=await page.text();
      const found=extractContactData(html);
      if(!email&&found.email) email=found.email;
      if(!phone&&found.phone) phone=found.phone;
      const links=[...html.matchAll(/href=["']([^"']*(?:kontakt|contact|impressum)[^"']*)["']/gi)].slice(0,3);
      for(const link of links){
        try{
          const target=new URL(decodeEntities(link[1]),candidate.url);
          if(target.protocol!=='https:'||target.hostname!==new URL(candidate.url).hostname) continue;
          const contactResp=await net.fetch(target.href,{headers,redirect:'follow'});
          if(contactResp.ok){
            const more=extractContactData(await contactResp.text());
            if(!email&&more.email) email=more.email;
            if(!phone&&more.phone) phone=more.phone;
          }
        }catch{}
      }
      if(email&&phone) break;
    }catch{}
  }
  return {website,email,phone,sources:candidates.map(c=>c.url).slice(0,5)};
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1180,
    height: 820,
    minWidth: 760,
    minHeight: 600,
    title: 'Meine Datenbank',
    backgroundColor: '#f5f7fa',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) shell.openExternal(url);
    return { action: 'deny' };
  });
}
app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});