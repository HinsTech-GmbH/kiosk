/* ============================================================
   HinsTech Kiosk – Ton
   · dezenter Gong, wenn die Show startet (alle 15 Minuten)
   · leises Vogelgezwitscher im Hintergrund
   Alles wird live erzeugt (Web Audio), keine Audiodateien nötig.
   Einstellungen:
   ============================================================ */
window.KIOSK_TON = {
  aktiv: true,     // false = komplett stumm
  gong: 0.45,      // Lautstärke Gong (0 … 1)
  voegel: 0.14,    // Lautstärke Gezwitscher (0 … 1)
  von: 7,          // Ton nur zwischen 07:00 …
  bis: 19          // … und 19:00 Uhr
};

(function(){
'use strict';
var CFG = window.KIOSK_TON;
function rnd(a,b){return a+Math.random()*(b-a);}
function pick(arr){return arr[Math.floor(Math.random()*arr.length)];}

/* ---------- Grundaufbau: Master, Hall, Busse ---------- */
function impulse(ctx,sec){
  var len=Math.floor(ctx.sampleRate*sec),buf=ctx.createBuffer(2,len,ctx.sampleRate);
  for(var c=0;c<2;c++){var d=buf.getChannelData(c);for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2);}
  return buf;
}
function graph(ctx){
  var g={};
  g.master=ctx.createGain();g.master.gain.value=1;
  var comp=ctx.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=3;
  g.master.connect(comp);comp.connect(ctx.destination);
  g.rev=ctx.createConvolver();g.rev.buffer=impulse(ctx,3.2);
  var rg=ctx.createGain();rg.gain.value=0.5;g.rev.connect(rg);rg.connect(g.master);
  g.gong=ctx.createGain();g.gong.gain.value=CFG.gong;g.gong.connect(g.master);
  g.birds=ctx.createGain();g.birds.gain.value=CFG.voegel;g.birds.connect(g.master);
  g.birdsRev=ctx.createGain();g.birdsRev.gain.value=CFG.voegel*0.9;g.birdsRev.connect(g.rev);
  g.gongRev=ctx.createGain();g.gongRev.gain.value=CFG.gong*0.45;g.gongRev.connect(g.rev);
  return g;
}

/* ---------- Gong: weicher Klangschalen-Ton ---------- */
function gong(ctx,g,t0){
  var base=196; // G3
  var parts=[[1,1,9],[2.0,0.42,6.5],[2.76,0.3,5],[4.07,0.16,3.2],[5.4,0.09,2.2],[6.93,0.05,1.4]];
  parts.forEach(function(p){
    [-0.35,0.35].forEach(function(det){              // leichte Schwebung
      var o=ctx.createOscillator(),e=ctx.createGain();
      o.type='sine';o.frequency.value=base*p[0]+det;
      e.gain.setValueAtTime(0.0001,t0);
      e.gain.exponentialRampToValueAtTime(0.22*p[1],t0+0.012);
      e.gain.exponentialRampToValueAtTime(0.0001,t0+p[2]);
      o.connect(e);e.connect(g.gong);e.connect(g.gongRev);
      o.start(t0);o.stop(t0+p[2]+0.1);
    });
  });
  /* weicher Anschlag (Filz-Schlegel) */
  var n=ctx.createBufferSource(),b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*0.05),ctx.sampleRate),d=b.getChannelData(0);
  for(var i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,4);
  n.buffer=b;var f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=900;
  var ne=ctx.createGain();ne.gain.value=0.08;n.connect(f);f.connect(ne);ne.connect(g.gong);n.start(t0);
}

/* ---------- Vogelstimmen ---------- */
function note(ctx,g,pan,t,f0,f1,dur,amp,vib){
  var o=ctx.createOscillator(),e=ctx.createGain();
  o.type='sine';
  o.frequency.setValueAtTime(f0,t);
  o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  if(vib){var l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=vib[0];lg.gain.value=vib[1];l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+dur+0.02);}
  e.gain.setValueAtTime(0.0001,t);
  e.gain.exponentialRampToValueAtTime(amp,t+Math.min(0.012,dur*0.25));
  e.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(e);e.connect(pan);
  o.start(t);o.stop(t+dur+0.02);
}
function phrase(ctx,g,t){
  var pan=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();
  if(pan.pan)pan.pan.value=rnd(-0.75,0.75);
  pan.connect(g.birds);pan.connect(g.birdsRev);
  var amp=rnd(0.35,0.9),type=pick(['tsilp','tsilp','triller','pfiff','meise']),i,n,dur=0;
  if(type==='tsilp'){                 // schnelle Auf-Ab-Rufe
    n=Math.floor(rnd(3,7));var f=rnd(3200,4600);
    for(i=0;i<n;i++){note(ctx,g,pan,t+dur,f,f*rnd(1.25,1.5),0.07,amp,null);dur+=rnd(0.09,0.14);}
  }else if(type==='triller'){         // Triller
    var ft=rnd(3800,5200),len=rnd(0.35,0.7);
    note(ctx,g,pan,t,ft,ft*0.82,len,amp*0.8,[rnd(22,32),rnd(250,500)]);dur=len;
  }else if(type==='pfiff'){           // weiche Pfiffe (amselartig)
    n=Math.floor(rnd(2,4));
    for(i=0;i<n;i++){var fp=rnd(1900,2900);note(ctx,g,pan,t+dur,fp,fp*rnd(0.85,1.2),rnd(0.18,0.32),amp*0.9,[rnd(5,8),rnd(20,50)]);dur+=rnd(0.3,0.45);}
  }else{                              // "zi-zi-bä" (meisenartig)
    n=Math.floor(rnd(2,4));var hi=rnd(4800,6000),lo=hi*0.6;
    for(i=0;i<n;i++){note(ctx,g,pan,t+dur,hi,hi*0.97,0.06,amp*0.8,null);note(ctx,g,pan,t+dur+0.09,lo,lo*0.95,0.11,amp*0.7,null);dur+=0.3;}
  }
  return dur;
}

/* ---------- Live-Betrieb ---------- */
var ctx=null,G=null,birdTimer=null;
function hourOk(){var h=new Date().getHours();return h>=CFG.von&&h<CFG.bis;}
function ensure(){
  if(!CFG.aktiv)return false;
  if(!ctx){
    try{ctx=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return false;}
    G=graph(ctx);
  }
  if(ctx.state==='suspended')ctx.resume();
  return ctx.state!=='closed';
}
function birdLoop(){
  if(ensure()&&hourOk()){
    var t=ctx.currentTime+0.05;
    var d=phrase(ctx,G,t);
    if(Math.random()<0.35)phrase(ctx,G,t+d+rnd(0.3,1.2));   // Antwort eines zweiten Vogels
  }
  birdTimer=setTimeout(birdLoop,rnd(2500,8500));
}

window.KioskSound={
  start:function(){if(!birdTimer)birdTimer=setTimeout(birdLoop,3000);},
  gong:function(){if(ensure()&&hourOk())gong(ctx,G,ctx.currentTime+0.05);},
  /* Hörprobe offline rendern (für Tests) */
  demo:function(sec,cb){
    var oc=new OfflineAudioContext(2,Math.floor(44100*sec),44100),g=graph(oc),t=4;
    gong(oc,g,0.3);
    while(t<sec-1){var d=phrase(oc,g,t);if(Math.random()<0.35)phrase(oc,g,t+d+rnd(0.3,1.2));t+=d+rnd(2.5,8.5);}
    oc.startRendering().then(cb);
  }
};
window.KioskSound.start();
})();
