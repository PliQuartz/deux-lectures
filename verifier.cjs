// node verifier.cjs · Node.js 24 · Offline checks, no dependencies.
"use strict";
const assert=require("node:assert/strict");
const {readFileSync}=require("node:fs");
const {join}=require("node:path");
const {crc32,inflateSync}=require("node:zlib");
const {fichiers,colonnes,routes,paire,gris,transparent,mesurer}=require("./exemples.js");

function read(file){return readFileSync(join(__dirname,file))}
function checkText(){
  for(const file of ["X","Y"]){
    const raw=read("yaml/"+file+".yaml").toString("utf8").replaceAll("\r\n","\n");
    assert.equal(fichiers[file],raw,file+".yaml");
  }
  assert.deepEqual(colonnes,["start_button","stop_button","accept","decline"]);
  for(const key of ["x","direct","core","recu"]){
    const [file,,r]=routes[key],complete=["core","recu"].includes(key);
    assert.equal(file,key==="x"?"X.yaml":"Y.yaml");
    assert.equal(r.en,6);
    assert.equal(r.fr,complete?6:2);
    assert.equal(r.echec,complete?"Test échoué":"Non");
    assert.equal(r.non,complete?"Non":null);
    assert.deepEqual(r.touches,complete?["On","Off","Yes","No"]:[true,false,true,false]);
  }
  console.log("Two YAML exports and four recorded readings checked. Run yaml/essai.py to repeat the actual reads.");
}

// This only checks the three supplied fixtures, each a single unfiltered row.
function row(name){
  const b=read("png/"+name+".png");
  assert.equal(b.subarray(0,8).toString("hex"),"89504e470d0a1a0a");
  const chunks={};
  for(let i=8;i<b.length;){
    const size=b.readUInt32BE(i),end=i+8+size,k=b.toString("ascii",i+4,i+8);
    assert.ok(["IHDR","IDAT","IEND","tRNS"].includes(k));
    assert.equal(chunks[k],undefined);
    assert.equal(crc32(b.subarray(i+4,end)),b.readUInt32BE(end));
    chunks[k]=b.subarray(i+8,end);i=end+4;
  }
  assert.equal(chunks.IHDR.toString("hex"),"00000003000000011000000000");
  assert.equal(chunks.IEND.length,0);
  const pixels=inflateSync(chunks.IDAT,{maxOutputLength:7});
  assert.equal(pixels.length,7);assert.equal(pixels[0],0);
  const values=[1,3,5].map((i,k)=>{
    const n=pixels.readUInt16BE(i);
    const text=pixels.subarray(i,i+2).toString("hex").match(/../g).join(" ").toUpperCase();
    assert.equal(paire(n),text);
    assert.equal(n,gris[name][k]);
    return n;
  });
  const mask=chunks.tRNS?chunks.tRNS.readUInt16BE():null;
  assert.equal(mask,transparent[name]);
  return {values,mask};
}
function checkThresholds(){
  const inputs=Object.fromEntries(["N","S","T"].map(n=>[n,row(n)]));
  assert.deepEqual(inputs.N.values,[1024,1023,1285]);
  assert.deepEqual(inputs.S.values,[1023,1024,1285]);
  assert.deepEqual(inputs.T.values,inputs.S.values);
  assert.equal(inputs.T.mask,1024);
  const changes=[];
  for(let n=0;n<65536;n++){
    const diff=[];
    for(const [id,{values,mask}] of Object.entries(inputs)){
      const active=mask!==values[1],exact=active?values[1]:0;
      const r=mesurer(id,n);
      const reduced=Math.floor((exact*255+32767)/65535);
      assert.equal(r.opaque,active);
      assert.equal(r.exact,exact);
      assert.equal(r.reduit,reduced);
      assert.equal(r.retour,(reduced<<8)+reduced);
      assert.equal(r.garder,active&&values[1]>=n);
      assert.equal(r.approx,active&&n<=reduced*257);
      if(r.approx!==r.garder)diff.push(id);
    }
    if(diff.length)changes.push([n,diff.join("")]);
  }
  assert.deepEqual(changes,[[1024,"N"],[1025,"NS"],[1026,"NS"],[1027,"NS"],[1028,"NS"]]);
  for(const n of [-1,0.5,NaN,65536])assert.throws(()=>mesurer("N",n),RangeError);
  assert.throws(()=>mesurer("Z",1024),RangeError);
  console.log("Three PNG rows checked at all 65,536 thresholds. T excluded. Decisions differ at five thresholds, 1,024 through 1,028.");
}
function checkLockers(){
  const trips=require("./trajets.js");
  const original='"On": "0019"\ntrue: "0017"\ncopies: 1\n';
  const initial=[["str","On","str","0019"],["bool",true,"str","0017"],["str","copies","int",1]];
  const second='!!bool "true": "0017"\n"copies": !!int "1"\n';
  const both='"On": "0019"\n'+second;
  assert.deepEqual(trips.map(t=>[t.sender,t.keep]),[["py",false],["py",true],["core",false],["core",true]]);
  for(const trip of trips){
    const {sender,keep,source,typed,sent,received,reply,back}=trip;
    assert.equal(source,original);
    assert.deepEqual(typed,initial);
    const py=sender==="py";
    const unquoted=py?"'On': 0019\ntrue: '0017'\ncopies: 1\n":"On: '0019'\ntrue: '0017'\ncopies: 1\n";
    assert.equal(sent,keep?both:unquoted);
    const left=initial.slice(1);
    if(py)left.unshift(["str","On","int",19]);
    assert.deepEqual(received,keep?initial:left);
    assert.equal(reply,keep?both:(py?'"On": !!int "19"\n':"")+second);
    assert.deepEqual(back,received);
  }
  console.log("Four recorded trips checked. Two distinct losses on arrival. Both codes kept when quoted from the first send.");
}
checkText();checkLockers();checkThresholds();
