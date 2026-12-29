"use strict";
(() => {
  const $=id=>document.getElementById(id);
  const all=selector=>Array.from(document.querySelectorAll(selector));
  const labels=all("[data-en]").map(n=>[n,n.textContent,n.dataset.en]);
  let english=false,sender="py",step=0;
  const t=(fr,en)=>english?en:fr;
  function write(id,text){ $(id).textContent=text }
  function locker(id,key,entry){
    const door=$(id);
    const wheels=door.querySelector(".roues");
    const absent=!entry;
    door.classList.toggle("absent",absent);
    door.querySelector(".ferme").hidden=!absent;
    wheels.hidden=absent;
    wheels.replaceChildren();
    if(absent){
      door.querySelector(".nature").textContent=t("Aucun code","No code");
      return t("Clé "+key+" absente.","Missing key "+key+".");
    }
    const number=entry[2]==="int";
    const tag=number?t("Entier","Integer"):t("Texte","String");
    const value=String(entry[3]);
    for(const digit of value.padStart(4)){
      const wheel=document.createElement("span");
      if(digit===" ")wheel.className="vide";
      wheel.textContent=digit;
      wheels.append(wheel);
    }
    door.querySelector(".nature").textContent=tag+(number?" · "+value:"");
    return key+", "+tag+" "+(number?value:value.split("").join(" "))+".";
  }
  function file(text,part){
    const code=$("fichier"),i=text.indexOf(part);
    code.replaceChildren();
    if(!part||i<0){code.textContent=text;return}
    const mark=document.createElement("mark");
    mark.textContent=part;
    code.append(text.slice(0,i),mark,text.slice(i+part.length));
  }
  function display(){
    english=location.hash==="#en";
    document.documentElement.lang=t("fr","en");
    for(const [n,fr,en] of labels)n.textContent=t(fr,en);
    for(const link of all(".accueil"))link.href="index.html"+t("","#en");
    write("langue",t("English","Français"));
    $("langue").lang=t("en","fr");
    document.title=$("titre").textContent+" · YAML · PliQuartz";
    for(const n of all("[data-s]"))n.setAttribute("aria-pressed",String(n.dataset.s===sender));
    for(const n of all("[data-p]"))n.setAttribute("aria-pressed",String(Number(n.dataset.p)===step));
    const keep=$("garder").checked;
    const trip=Trajets.find(x=>x.sender===sender&&x.keep===keep);
    const reader=(sender==="py")!==(step===1)?"PyYAML":"yamlcore";
    const [rows,text]=[[trip.typed,trip.source],[trip.received,trip.sent],[trip.back,trip.reply]][step];
    const on=rows.find(([k,v])=>k==="str"&&v==="On");
    const yes=rows.find(([k,v])=>k==="bool"&&v===true);
    const stage=t(["Départ","Réception","Retour"],["Start","Arrival","Return"])[step];
    const caption=stage+" · "+reader;
    write("lecteur",caption);
    const result=locker("on",'"On"',on)+" "+locker("vrai","true",yes);
    write("releve",caption+". "+result);
    let cause="",next="",focus="";
    if(step===0){
      cause=t("Les codes 0019 et 0017 sont deux textes. Les guillemets distinguent aussi la clé « On » du booléen true.",
              "Both 0019 and 0017 are strings. The quotes also distinguish the key “On” from the Boolean true.");
      next=t("Passez à Réception pour lire le premier envoi avec ","Select Arrival to read the first export with ")+(sender==="py"?"yamlcore.":"PyYAML.");
    }else if(keep){
      cause=t("Les deux codes et les trois clés ont gardé leur type. Les guillemets protègent « On » et « 0019 ».",
              "Both codes and all three keys kept their types. Quotes protect “On” and “0019”.");
      next=step===1?t("Vérifiez le retour avec le premier lecteur.","Check the return trip with the first reader."):
        t("Décochez l’option pour comparer au même stade.","Clear the checkbox to compare at this step.");
      focus='"0019"';
    }else if(step===1){
      if(!on){
        cause=t("Sans guillemets, On et true désignent la même clé pour PyYAML. La dernière valeur, 0017, remplace 0019.",
                "Without quotes, PyYAML reads On and true as the same key. The last value, 0017, replaces 0019.");
        focus="On";
      }else{
        cause=t("Sans guillemets, yamlcore lit 0019 comme l’entier 19. Le code a perdu ses deux zéros.",
                "Without quotes, yamlcore reads 0019 as the integer 19. The code lost its first two zeros.");
        focus="0019";
      }
      next=t("Au retour, on remet des guillemets. Cela suffira-t-il ?","The return file adds quotes. Will that be enough?");
    }else{
      cause=on?t("Trop tard. Le retour indique un entier (!!int). Les guillemets autour de 19 ne rétablissent aucun zéro.",
                 "Too late. The return file marks 19 as an integer (!!int). Quotes cannot bring the zeros back."):
        t("Trop tard. Il ne reste que deux clés. Le fichier de retour ne contient plus ni la clé « On » ni son code.",
          "Too late. Only two keys remain. The return file contains neither the key “On” nor its code.");
      next=t("Cochez l’option pour rejouer le trajet avec les guillemets dès l’envoi.",
             "Tick the box to replay the trip with quotes from the first send.");
      focus=on?'!!int "19"':'!!bool "true"';
    }
    file(text,focus);
    write("conclusion",cause);
    write("geste",next);
  }
  for(const n of all("[data-s]"))n.addEventListener("click",()=>{sender=n.dataset.s;display()});
  for(const n of all("[data-p]"))n.addEventListener("click",()=>{step=Number(n.dataset.p);display()});
  $("garder").addEventListener("change",display);
  $("langue").addEventListener("click",()=>{
    const h=t("#en","#fr");
    try{history.replaceState(null,"",h);display()}catch{location.hash=h}
  });
  window.addEventListener("hashchange",display);
  window.addEventListener("pageshow",display);
  display();
  document.querySelector("main").hidden=false;
})();
