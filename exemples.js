/* Fichiers témoins. Les types YAML viennent du test de Python.
   Les valeurs PNG sont les gris 16 bits de la ligne décompressée. */
"use strict";
const Lectures = (() => {
  const fichiers = {
    X: "en:\n  true: Test passed\n  false: Test failed\n  start_button: true\n  stop_button: false\n  accept: true\n  decline: false\nfr:\n  true: Oui\n  false: Non\n",
    Y: "en:\n  true: Test passed\n  false: Test failed\n  start_button: On\n  stop_button: Off\n  accept: Yes\n  decline: No\nfr:\n  true: Test réussi\n  false: Test échoué\n  on: Allumé\n  off: Éteint\n  yes: Oui\n  no: Non\n"
  };
  const colonnes = ["start_button","stop_button","accept","decline"];
  const complet = {
    fr: 6, en: 6, echec: "Test échoué", non: "Non",
    touches: ["On","Off","Yes","No"]
  };
  const partiel = {
    fr: 2, en: 6, echec: "Non", non: null,
    touches: [true,false,true,false]
  };
  const routes = {
    x: ["X.yaml", "CoreLoader", partiel],
    direct: ["Y.yaml", "safe_load", partiel],
    core: ["Y.yaml", "CoreLoader", complet],
    recu: ["Y.yaml", "CoreLoader → safe_dump → safe_load", complet]
  };
  const gris = {N:[1024,1023,1285],S:[1023,1024,1285],T:[1023,1024,1285]};
  const transparent = {N:null,S:null,T:1024};
  function paire(n) {
    const s=n.toString(16).padStart(4,"0").toUpperCase();
    return s.slice(0,2)+" "+s.slice(2);
  }
  function mesurer(id,seuil) {
    if(!Object.hasOwn(gris,id)||!Number.isInteger(seuil)||seuil<0||seuil>65535)
      throw new RangeError("16-bit sample expected");
    const source=gris[id][1];
    const opaque=source!==transparent[id];
    const exact=opaque?source:0;
    const reduit=Math.round(exact/257);
    const retour=reduit*257;
    return {opaque,exact,reduit,retour,
      garder:opaque&&exact>=seuil,approx:opaque&&retour>=seuil};
  }
  return {fichiers,colonnes,routes,gris,transparent,paire,mesurer};
})();
if(typeof module!=="undefined")module.exports=Lectures;
