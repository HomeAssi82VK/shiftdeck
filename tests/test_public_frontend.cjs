/* Exercise real public card rendering with a minimal DOM surface and empty profile. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const classes=new Map(),history={pushState(){},replaceState(){}};
const originalPush=history.pushState,originalReplace=history.replaceState;
class Element{
 attachShadow(){const root={innerHTML:'',addEventListener(){},getElementById(){return null;},querySelectorAll(){return [];},querySelector(sel){return sel==='#root'?this.root:null;},root:{innerHTML:'',querySelector(){return null;},querySelectorAll(){return [];}}};this.shadowRoot=root;return root;}
}
const window={history,customCards:[],addEventListener(){},removeEventListener(){},dispatchEvent(){}};
const context={HTMLElement:Element,customElements:{get:name=>classes.get(name),define:(name,value)=>classes.set(name,value)},window,
 CustomEvent:class{},structuredClone,Date,Intl,Map,Set,console:{info(){}},setInterval:()=>1,clearInterval(){}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../custom_components/shiftdeck/shiftdeck-card.js'),'utf8'),context);
assert.equal(window.customCards.length,3);assert.equal(history.pushState,originalPush);assert.equal(history.replaceState,originalReplace);
for(const type of ['shiftdeck-card','shiftdeck-compact-card','shiftdeck-display-card']){
 const Card=classes.get(type),card=new Card();
 card.setConfig({profile:'default',demo:false,view:'week'});
 assert.ok(card._root.innerHTML.length>100);
 assert.equal(card._demo(),false);
 assert.equal(card._profile.finance.accounts.length,0);assert.equal(Object.keys(card._profile.overrides).length,0);
 if(type==='shiftdeck-card'){
  card._modal={kind:'settings'};card._render();
  assert.ok(card._root.innerHTML.includes('data-action="save-settings"'));
  assert.ok(!/widget|kwgt|sd_slide/i.test(card._root.innerHTML));
  card._modal=null;
  for(const view of ['month','year']){card._mode=view;card._render();assert.ok(card._root.innerHTML.includes(view==='month'?'monthgrid':'class="year"'));}
 }
}
console.log('PASS three public cards render empty profiles, settings contain no removed controls, month/year work and global history remains untouched');
