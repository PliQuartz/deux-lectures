"use strict";
(() => {
  const $=id=>document.getElementById(id);
  const all=q=>Array.from(document.querySelectorAll(q));
  const libelles=all("[data-en]").map(n=>[n,n.textContent,n.dataset.en]);
  const t=(fr,en)=>anglais?en:fr;
  const nom=n=>n.toLocaleString(anglais?"en-US":"fr-FR");
  const actif=(n,b)=>n.setAttribute("aria-pressed",String(b));
  const choisi=(key,val)=>all("[data-"+key+"]").forEach(b=>actif(b,b.dataset[key]===val));
  const ecrire=(id,s)=>{$(id).textContent=s};
  const element=(tag,s)=>{const n=document.createElement(tag);n.textContent=s;return n};
  const etat={y:"",p:"",v:"direct",seuil:1024};
  let anglais=false,png=false;
  const lien=(image,en=anglais)=>image?(en?"#en-png":"#png"):(en?"#en":"#yaml");
  function viser(node){
    node.focus({preventScroll:true});
    const r=node.getBoundingClientRect();
    if(r.top<15||r.bottom>innerHeight-12)node.scrollIntoView({block:"start"});
  }
  function exemples(){
    for(const fichier of ["X","Y"]){
      const lignes=Lectures.fichiers[fichier].trimEnd().split("\n");
      const bloc=$(fichier);
      lignes.forEach((ligne,i)=>{
        if(i)bloc.append("\n");
        const sep=ligne.indexOf(":")+1;
        const cle=element("b",ligne.slice(0,sep));
        if(!ligne.startsWith(" "))cle.className="section";
        bloc.append(cle,ligne.slice(sep));
      });
    }
    for(const [i,profil] of ["N","S"].entries()){
      const row=$("octets").tBodies[0].rows[i];
      Lectures.gris[profil].forEach((v,j)=>row.cells[j+1].textContent=Lectures.paire(v));
    }
  }
  function atelierY(){
    choisi("y",etat.y);
    $("suiteY").hidden=!etat.y;
    if(!etat.y)return;
    const oui=etat.y==="Y";
    ecrire("ouiY",oui?t("Oui, Y contient encore les quatre mots.","Yes, Y still has all four words."):
      t("X a déjà perdu les libellés. Gardez Y.","X has already lost the labels. Keep Y."));
    choisi("v",etat.v);
    const [exporte,etapes,releve]=Lectures.routes[etat.v];
    ecrire("lecture",exporte+" → "+etapes);
    $("touches").replaceChildren(...releve.touches.map((v,i)=>{
      const cellule=element("div","");
      const texte=typeof v==="string";
      cellule.className=texte?"mot":"nombre";
      cellule.append(element("small",Lectures.colonnes[i]),
        element("b",texte?"“"+v+"”":String(v)),
        element("small",texte?t("texte","string"):t("booléen","boolean")));
      return cellule;
    }));
    ecrire("nen",String(releve.en));ecrire("nfr",String(releve.fr));
    ecrire("faux",releve.echec);
    ecrire("non",releve.non===null?t("Clé absente","Missing key"):releve.non);
    const bilan={
      x:t("Changer de lecteur ne rétablit plus les mots dans X.","Switching readers cannot bring the words back in X."),
      direct:t("Six clés anglaises, mais quatre libellés deviennent des booléens. En français, quatre clés disparaissent.",
        "Six English keys, yet four labels become Booleans. Four French keys disappear."),
      core:t("Les quatre libellés restent du texte. Il reste à les transmettre.","The four labels are still strings. Now send them on."),
      recu:t("Le destinataire retrouve les douze associations et leurs types avec safe_load.",
        "The recipient gets all twelve pairs and their types back with safe_load.")
    };
    ecrire("bilanY",bilan[etat.v]);
  }
  function seuil(){
    const s=etat.seuil;
    $("seuil").value=String(s);
    $("seuil").setAttribute("aria-valuetext",nom(s));
    ecrire("lectureSeuil",nom(s));
    const lignes=$("decision").tBodies[0].rows;
    const different=[];
    for(const [j,id] of ["N","S"].entries()){
      const r=Lectures.mesurer(id,s);
      if(r.garder!==r.approx)different.push(id);
      for(const [i,mesure,garder] of [[0,r.exact,r.garder],[1,r.retour,r.approx]]){
        const td=lignes[i].cells[j+1];
        const faux=i===1&&garder!==r.garder;
        td.className=faux?"erreur":garder?"passe":"";
        td.replaceChildren(element("b",nom(mesure)),element("span",garder?t("Garder","Keep"):t("Écarter","Drop")));
      }
    }
    const deux=different.length===2;
    ecrire("total",different.length?
      (deux?t("L’arrondi fait accepter les deux relevés à tort.","Rounding wrongly accepts both scans."):
            t("L’arrondi fait accepter N à tort.","Rounding wrongly accepts N.")):
      t("Les deux méthodes donnent le même verdict ici.","Both methods give the same decision here."));
  }
  function atelierP(){
    choisi("p",etat.p);
    $("suiteP").hidden=!etat.p;
    if(!etat.p)return;
    const oui=etat.p==="S";
    ecrire("ouiP",(oui?t("Oui. ","Correct. "):"")+t("À 1 024, seul S passe.","At 1,024 only S qualifies."));
    seuil();
  }
  function afficher(){
    const h=location.hash;
    anglais=h==="#en"||h==="#en-png";
    png=h==="#png"||h==="#en-png";
    $("mots").hidden=png;$("pixels").hidden=!png;
    document.documentElement.lang=anglais?"en":"fr";
    $(png?"versPng":"versYaml").setAttribute("aria-current","page");
    $(png?"versYaml":"versPng").removeAttribute("aria-current");
    for(const [label,fr,en] of libelles)label.textContent=t(fr,en);
    for(const a of all(".casiers"))a.href="casiers.html"+t("","#en");
    ecrire("langue",t("English","Français"));
    $("langue").lang=t("en","fr");
    ecrire("commande","python -I -S -B -X utf8 essai.py "+t("fr","en"));
    for(const [id,b] of [["versPng",true],["versYaml",false],["suivantY",true],["suivantP",false]])$(id).href=lien(b);
    document.title=t("Deux lectures","Read it twice")+" · "+(png?"PNG":"YAML")+" · PliQuartz";
    atelierY();atelierP();
  }
  function navigation(){
    afficher();
    viser($(png?"titreP":"titreY"));
  }
  document.querySelector(".saut").addEventListener("click",e=>{e.preventDefault();viser($("debut"))});
  for(const n of all("nav a,.suiteActions a")){
    n.addEventListener("click",e=>{
      if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      if(location.hash===n.hash){
        e.preventDefault();navigation();
      }
    });
  }
  $("langue").addEventListener("click",()=>{
    const h=lien(png,!anglais);
    try{history.replaceState(null,"",h);afficher()}catch{location.hash=h}
  });
  all("[data-y]").forEach(b=>b.addEventListener("click",()=>{
    etat.y=b.dataset.y;etat.v=etat.y==="X"?"x":"direct";atelierY();viser($("ouiY"));
  }));
  all("[data-v]").forEach(b=>b.addEventListener("click",()=>{
    etat.v=b.dataset.v;atelierY();
  }));
  all("[data-p]").forEach(b=>b.addEventListener("click",()=>{
    etat.p=b.dataset.p;etat.seuil=1024;atelierP();viser($("ouiP"));
  }));
  $("seuil").addEventListener("input",e=>{etat.seuil=e.currentTarget.valueAsNumber;seuil()});
  $("normal").addEventListener("click",()=>{etat.seuil=1024;seuil();viser($("seuil"))});
  for(const c of ["Y","P"]){
    $("reset"+c).addEventListener("click",()=>{
      etat[c.toLowerCase()]="";$("pourquoi"+c).open=false;
      afficher();viser($("titre"+c));
    });
  }
  window.addEventListener("hashchange",navigation);
  window.addEventListener("pageshow",afficher);
  exemples();afficher();
})();
