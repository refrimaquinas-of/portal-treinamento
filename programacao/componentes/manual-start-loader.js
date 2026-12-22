'use strict';
/* Keep form data and handlers in the portal shell even while iframe history changes. */
window.ManualStart=(()=>{
 const host=()=>{try{if(parent!==window&&parent.location.origin===location.origin&&parent.PortalUI?.sheet)return parent;}catch{}return window;};
 async function ready(){const win=host();if(!win.manualStartLoading)win.manualStartLoading=(async()=>{for(const file of ['manual-start-model.js?v=4e317831839105fc7c2453bdc47814848c97310e0da82ce0f98e4f1c2eb7db47','manual-start.js?v=daf5b94d8ba507e82f7aa20124de1de6389d1b6883c0ce04667a5a2454618e21'])await new Promise((ok,no)=>{const script=win.document.createElement('script');script.src='/'+file;script.onload=ok;script.onerror=()=>{script.remove();no(Error('Não foi possível preparar o formulário. Tente novamente.'));};win.document.head.append(script);});return win.ManualStart;})().catch(e=>{win.manualStartLoading=null;throw e;});return win.manualStartLoading;}
 return {async open(options){const api=await ready();return api.open({...options,embedded:host()!==window});},async preview(file,options){return (await ready()).preview(file,options);}};
})();
