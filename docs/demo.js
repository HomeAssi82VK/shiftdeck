/* Offline demonstration: synthetic values only; every write is deliberately rejected. */
(() => {
 const fixture=window.SHIFTDECK_DEMO;
 const NativeDate=window.Date,instant=new NativeDate(fixture.clock).getTime();
 class DemoDate extends NativeDate{constructor(...args){super(...(args.length?args:[instant]));}static now(){return instant;}}
 window.Date=DemoDate;
 const hass={locale:{language:'de-DE'},language:'de',states:{},
  async callWS(message){
   if(message.type==='shiftdeck/get_profile')return structuredClone(fixture.profile);
   if(message.type==='shiftdeck/get_statistics')return structuredClone(fixture.statistics);
   throw new Error('Offline-Demo: Änderungen werden nicht gespeichert.');
  },
  async callApi(){return [];}
 };
 for(const [id,type,extra] of [['cockpit','shiftdeck-card',{view:'week',demo:false}],['compact','shiftdeck-compact-card',{}],['display','shiftdeck-display-card',{layout:'auto',days:7}]]){
  const card=document.createElement(type);card.setConfig({type:'custom:'+type,profile:'default',...extra});card.hass=hass;document.getElementById(id).append(card);
 }
})();
