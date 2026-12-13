const f=document.querySelector("textarea#message").closest("form");
for(const c of f.querySelectorAll("input[type=checkbox]")){const n=c.name+c.id;const want=/sendUserProfile/.test(n)?true:/followAnAgent|isRelocationOfferChecked|depositGuarantee/.test(n)?false:null;if(want!==null&&c.checked!==want)c.click();}
const r={};for(const e of f.querySelectorAll("input,select,textarea")){if(!e.offsetParent&&e.type!="checkbox")continue;r[e.name||e.id]=e.type=="checkbox"?e.checked:String(e.value).slice(0,25)}
const g=n=>(f.querySelector('[name="'+n+'"]')||{}).value||"";
r.CHECK=/^Sehr geehrte Damen und He/.test(g("message"))&&g("firstName")==ME.person.firstName&&g("emailAddress")==ME.person.email&&g("phoneNumber")==ME.person.phoneE164?"PASS":"MISMATCH";return r;
