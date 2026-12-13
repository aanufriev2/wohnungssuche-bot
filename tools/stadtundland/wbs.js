// answer the WBS radio group (if present) from profil.json wbs.has; "Ja" may open follow-up fields → the STATE check / validity then stops the script
const g=[...document.querySelectorAll("mat-radio-group,[role=radiogroup]")].find(x=>/Wohnberechtigungsschein/.test((x.closest("formly-field")||x.parentElement).innerText));if(!g)return "none";
const want=ME.wbs.has?"Ja":"Nein",b=[...g.querySelectorAll("mat-radio-button")].find(x=>x.innerText.trim()==want);b.querySelector("input").click();return want;
