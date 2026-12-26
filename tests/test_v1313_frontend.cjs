/* Real card methods -> JSON bridge -> real Python WS handler/finance -> companion refresh. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{spawn}=require('node:child_process'),readline=require('node:readline');
const server=spawn('python3',[path.join(__dirname,'ws_test_bridge.py')],{stdio:['pipe','pipe','inherit']});
const pending=new Map();let serial=0;const messages=[];
readline.createInterface({input:server.stdout}).on('line',line=>{const response=JSON.parse(line),entry=pending.get(response.request_id);pending.delete(response.request_id);response.error?entry.reject(Error(response.error)):entry.resolve(response.result);});
function callWS(message){messages.push(message);return new Promise((resolve,reject)=>{const request_id=++serial;pending.set(request_id,{resolve,reject});server.stdin.write(JSON.stringify({request_id,message})+'\n');});}
const classes=new Map(),listeners=new Map();
const browser={confirm:()=>true,dispatchEvent:event=>{for(const fn of listeners.get(event.type)||[])fn(event);},addEventListener:(name,fn)=>listeners.set(name,[...(listeners.get(name)||[]),fn]),removeEventListener:(name,fn)=>listeners.set(name,(listeners.get(name)||[]).filter(x=>x!==fn))};
const ctx={HTMLElement:class{},customElements:{get:n=>classes.get(n),define:(n,c)=>classes.set(n,c)},window:browser,CustomEvent:class{constructor(type,options){this.type=type;this.detail=options.detail;}},console:{info(){}},structuredClone,Date,Intl,Map,Set,setInterval:()=>1,clearInterval:()=>{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../custom_components/shiftdeck/shiftdeck-card.js'),'utf8'),ctx);
const Card=classes.get('shiftdeck-card'),Display=classes.get('shiftdeck-display-card');
const day='2026-11-28';
(async()=>{
 const hass={locale:{language:'de-DE'},states:{},callWS};
 const card=Object.create(Card.prototype);
 const fields={'day-type':{value:'m'},'day-start':{value:'14:00'},'day-end':{value:'22:00'},'day-time-mode':{value:'profile'},'day-note':{value:'Notiz'},'day-next':{checked:false},'extra-enabled':{checked:true},'extra-label':{value:'Ablösezeit'},'extra-hours':{value:'0,25'},'extra-account':{value:'azk'}};
 Object.assign(card,{_hass:hass,_config:{profile:'default'},_profile:await callWS({type:'shiftdeck/get_profile',profile:'default'}),_backend:true,_modal:{kind:'day',day},_returnToPlanner:false,_render(){},_showDayError(message){this._error=message;},shadowRoot:{getElementById:id=>fields[id],querySelector:()=>null,querySelectorAll:()=>[]},_holidayCache:new Map(),_cache:new Map()});
 const display=Object.create(Display.prototype);
 Object.assign(display,{_hass:hass,_config:{profile:'default'},_profileReady:true,_backend:true,_profile:card._profile,_render(){},_compactLoading:false,_compactLast:0});
 display.connectedCallback();
 async function refreshed(expected){
   for(let i=0;i<100;i++){
     if(!display._compactLoading&&Number(display._compactStats?.accounts?.[0]?.balance)===expected)return;
     await new Promise(resolve=>setTimeout(resolve,10));
   }
   assert.fail('companion did not immediately refresh to '+expected);
 }
 await card._statsAction('stats-book-day',{dataset:{}});
 await refreshed(10.25);
 assert.equal(card._modal,null);assert.equal(card._profile.overrides[day].extra.hours,0.25);
 assert.equal(messages.filter(x=>x.type==='shiftdeck/save_day').length,1);
 assert.equal(messages.filter(x=>['shiftdeck/save_profile','shiftdeck/book_day'].includes(x.type)).length,0);
 console.log('PASS frontend -> real Python backend: update once gives 10.25 h, closes the editor and refreshes companion without reopening');
 card._modal={kind:'day',day};fields['extra-hours'].value='0,5';
 await card._click({target:{closest:()=>({dataset:{action:'save-day'}})}});
 await refreshed(10.5);assert.equal(card._modal,null);
 console.log('PASS save once: 0.5 h replaces 0.25 h; companion immediately shows 10.5 h');
 // Simulate a companion refresh already in flight when another save notification arrives.
 const inFlight=display._loadCompactStats(true);browser.dispatchEvent({type:'shiftdeck-profile-changed',detail:{profile:'default'}});
 assert.equal(display._compactPending,true);await inFlight;await refreshed(10.5);
 console.log('PASS companion notification during active load: queued refresh completed');
 const oldTypes=JSON.stringify(card._profile.types);card._modal={kind:'day',day};
 await card._click({target:{closest:()=>({dataset:{action:'open-types-from-day'}})}});
 assert.equal(card._settingsDraft.types.length,card._profile.types.length+1);
 const created=card._settingsDraft.types[card._settingsSelected];assert.equal(created.name,'');
 created.name='Zusatzdienst';created.start='06:00';created.end='14:00';created._posting_mode='none';
 await card._click({target:{closest:()=>({dataset:{action:'save-settings'}})}});
 assert.equal(card._modal.kind,'day');assert.equal(card._profile.types.length,6);
 assert.equal(JSON.stringify(card._profile.types.slice(0,5)),oldTypes);assert.equal(card._dayDraft.extra.hours,0.5);assert.equal(card._dayDraft.note,'Notiz');assert.equal(card._profile.overrides[day].type_id,'m');
 console.log('PASS new shift with real backend: new ID, existing types unchanged, day and extra draft retained');
 // Same-day concurrency must never lead to a partial booking.
 await callWS({type:'test/change_day',day});fields['extra-hours'].value='0,75';
 await card._statsAction('stats-book-day',{dataset:{}});
 assert.equal(card._modal.kind,'day');assert.match(card._error,/parallel/);assert.equal(fields['extra-hours'].value,'0,75');
 const stats=await callWS({type:'shiftdeck/get_statistics',profile:'default',year:2026});assert.equal(Number(stats.accounts[0].balance),10.5);
 console.log('PASS real same-day conflict: typed amount retained, balance unchanged, editor open');
 display.disconnectedCallback();
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.stdin.end());
