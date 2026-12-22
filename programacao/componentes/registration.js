'use strict';
function normalizeContactPhone(value){
 let phone=String(value||'').replace(/[\s().-]/g,'');
 if(/^\d{10,11}$/.test(phone))phone='+55'+phone;
 if(/^55\d{10,11}$/.test(phone))phone='+'+phone;
 if(!/^\+55[1-9]\d9\d{8}$/.test(phone))throw Error('Informe um celular brasileiro com DDD e nove dígitos.');
 return phone;
}
// A changed personal address stays private unless explicitly shared again.
document.addEventListener('input',event=>{
 if(event.target.matches('#person-form [name=email]'))event.target.form.elements.showEmail.checked=false;
});
