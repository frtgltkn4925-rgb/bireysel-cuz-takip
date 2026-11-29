"use strict";
/* ============ YASİN GRUPLARI ============
   İki türlü grup: "hedef" (örn. 41 Yasin; herkes kaç tane okuyacağını üstlenir, her okuduğunu işaretler)
   ve "hafta" (herkes her hafta bir Yasin okur). İsteğe bağlı niyet: kimin için okunduğu.
   Sunucu, hatim gruplarıyla aynı Apps Script'tir (grupIstek). */
S.yasinlar=S.yasinlar||[];
const YASIN_SURE=36;
const yBul=kod=>S.yasinlar.find(g=>g.kod===kod);
const yAktif=()=>yBul(S.aktifYasin)||S.yasinlar[0]||null;
const yCache=kod=>{try{return JSON.parse(ls.get("yg."+kod)||"null")}catch(e){return null}};
const yAnahtar=g=>({kod:g.kod,uAnahtar:g.u||"",yAnahtar:g.y||""});
function yKaydet(kod,d){try{ls.set("yg."+kod,JSON.stringify({t:Date.now(),d}))}catch(e){}const g=yBul(kod);if(g&&d){g.ad=d.ad;save()}}
async function yDurum(kod){const g=yBul(kod);const d=await grupIstek("durum",g?yAnahtar(g):{kod});if(d.tip!=="yasin")throw new Error("Bu kod bir Yasin grubuna ait değil.");yKaydet(kod,d);return d}
const sayiTr=n=>Number(n||0).toLocaleString("tr-TR");
// Yasin'i tam okuyucuda aç: sesli okuma, otomatik kaydırma, hız, meal, okunuş, yazı boyutu; sonunda gruba "okudum" işareti
function yasinAc(g,d,el){const sb=g&&d&&d.ben?(()=>{const b=d.uyeler[d.ben-1];
    if(d.mod==="hafta")return b.h?null:{etiket:"✓ Bu haftaki Yasin'imi okudum",not:d.ad+" grubuna işaretlenir",fn:async()=>{const r=await grupIstek("yasinOku",{...yAnahtar(g),okundu:true});yKaydet(g.kod,r);if(el&&cur.v==="yasin")yCiz(el,g,r,false);toast("Bu haftaki Yasin'iniz işaretlendi. Allah kabul etsin.")}};
    return {etiket:"✓ Yasin'i okudum (+1)",not:d.ad+" grubuna bir Yasin eklenir",fn:async()=>{const r=await grupIstek("yasinOku",{...yAnahtar(g),adet:1});yKaydet(g.kod,r);if(el&&cur.v==="yasin")yCiz(el,g,r,false);toast(r.okunan>=r.hedef&&d.okunan<d.hedef?"Hedef tamamlandı! Allah kabul etsin.":"Yasin okundu olarak eklendi. Allah kabul etsin.")}}})():null;
  okuyucu("s"+YASIN_SURE,sb?{sonButon:sb}:{})}
function yDavetMetni(g,d){const ad=d?d.ad:g.ad;
  const ne=d&&d.mod==="hafta"?"Her hafta birer Yasin okuyoruz.":d?`Hedefimiz ${sayiTr(d.hedef)} Yasin, şu ana kadar ${sayiTr(d.okunan)} okundu.`:"";
  return `📖 *${ad}* Yasin grubuna davetlisiniz.${d&&d.niyet?`\nNiyet: ${d.niyet}`:""}\n${ne}\nKatılmak için:\n${UYGULAMA_ADRESI}#yasin-${g.kod}\n\nUygulamada *Grup → Yasin grupları → Koda katıl* deyip şu kodu da yazabilirsiniz: *${g.kod}*\nAllah kabul etsin.`}
function yDavetSheet(g,d){const m=yDavetMetni(g,d);
  sheet(`<h3>Yasin grubuna davet et</h3><p class="muted small">Bu mesajı WhatsApp'tan gönderin. Linke dokunan kişi adını yazıp katılır.</p>
   <div class="kodbuyuk">${esc(g.kod)}</div><pre class="davet">${esc(m)}</pre>
   <div class="row" style="gap:8px"><button class="btn full" id="wa" style="background:#1f9d55">${ic("send",16)} WhatsApp ile gönder</button><button class="btn ghost" id="kp" aria-label="Kopyala">${ic("copy",16)}</button></div>`,(sh)=>{
    sh.querySelector("#wa").onclick=()=>{location.href="https://wa.me/?text="+encodeURIComponent(m)};
    sh.querySelector("#kp").onclick=()=>navigator.clipboard.writeText(m).then(()=>toast("Mesaj kopyalandı"),()=>toast("Kopyalanamadı"))})}

let yasinT=0;
function vYasin(el){
  clearInterval(yasinT);
  const p=cur.p&&cur.p.toUpperCase();
  if(p&&!yBul(p)){yKatilEkrani(el,p);return}
  if(p&&yBul(p)){S.aktifYasin=p;save()}
  const g=yAktif();
  if(!g){yGiris(el);return}
  setTitle(g.ad||"Yasin grubu","Yasin grubu · "+g.kod);
  const c=yCache(g.kod);yCiz(el,g,c&&c.d,!c);
  const yenile=()=>yDurum(g.kod).then(d=>{if(cur.v==="yasin"&&yAktif()===g)yCiz(el,g,d,false)}).catch(e=>{if(cur.v!=="yasin")return;const n=el.querySelector("#yNot");if(n)n.textContent=e.message});
  yenile();yasinT=setInterval(()=>{if(cur.v!=="yasin"){clearInterval(yasinT);return}if(!document.hidden)yenile()},20000);
}

function yGiris(el){
  setTitle("Yasin grupları");
  el.innerHTML=`<section class="frame gh yh"><div class="pat"></div>
    <div class="gh-ic">${ic("quran",34)}</div>
    <h2>Birlikte Yasin</h2>
    <p>Bir niyetle Yasin okuma grubu kurun. İster 41 gibi bir hedef koyun, herkes üstlendiği kadarını okusun; ister her hafta herkes birer Yasin okusun.</p></section>
   <div class="big2"><button class="bigt" id="kur"><b>Yasin grubu kur</b><span>Yönetici siz olursunuz, kodu paylaşırsınız</span></button>
    <button class="bigt alt" id="kat"><b>Koda katıl</b><span>Size gelen kodu ya da linki kullanın</span></button></div>
   <div class="card small muted">Gruptaki herkes yalnızca adları ve kaç Yasin okunduğunu görür. Telefon numarası ya da e-posta istenmez.</div>
   <button class="btn line full" data-go="grup" style="margin-top:6px">${ic("group",16)} Hatim gruplarına dön</button>`;
  el.querySelector("#kur").onclick=yKurSheet;
  el.querySelector("#kat").onclick=yKodSor;
}
function yKodSor(){sheet(`<h3>Yasin grubuna katıl</h3><p class="muted small">Yöneticinin paylaştığı 6 harfli kodu yazın.</p><input class="in kodin" id="k" maxlength="8" autocapitalize="characters" placeholder="Örn. K7MZQ2"><button class="btn full" id="ok" style="margin-top:12px">Devam</button>`,(sh,c)=>{
  const i=sh.querySelector("#k");setTimeout(()=>i.focus(),60);
  const git=()=>{const k=i.value.toUpperCase().replace(/[^A-Z0-9]/g,"");if(k.length<5)return toast("Kodu eksiksiz yazın");c();go("yasin-"+k)};
  sh.querySelector("#ok").onclick=git;i.onkeydown=e=>{if(e.key==="Enter")git()}})}

function sonrakiPersembe(){const d=new Date();d.setDate(d.getDate()+((4-d.getDay()+7)%7||7));return `${d.getFullYear()}-${ikiH(d.getMonth()+1)}-${ikiH(d.getDate())}`}
function yKurSheet(){let mod="hedef";
  sheet(`<h3>Yasin grubu kur</h3>
   <label class="lb">Grup adı</label><input class="in" id="ga" maxlength="40" placeholder="Örn. Ailece 41 Yasin">
   <label class="lb">Niyet (isteğe bağlı)</label><input class="in" id="ni" maxlength="80" placeholder="Örn. Merhum Ahmet Bey'in ruhuna">
   <label class="lb">Adınız (grupta görünecek)</label><input class="in" id="ka" maxlength="30" value="${esc(S.adim||"")}" placeholder="Adınız soyadınız">
   <label class="lb">Grup türü</label>
   <div class="seg ytur"><button data-m="hedef" class="on">Hedef sayılı</button><button data-m="hafta">Haftalık</button></div>
   <div id="mHedef"><div class="row" style="gap:10px"><div style="flex:1"><label class="lb">Hedef Yasin</label><input class="in" type="number" inputmode="numeric" id="he" min="1" value="41"></div>
     <div style="flex:1"><label class="lb">Sizin okuyacağınız</label><input class="in" type="number" inputmode="numeric" id="us" min="0" value="1"></div></div>
     <div class="row wrap ych" style="gap:6px;margin-top:8px">${[7,41,100,1000].map(n=>`<button type="button" class="chip" data-h="${n}">${n}</button>`).join("")}</div></div>
   <div id="mHafta" class="hide"><label class="lb">Bu haftanın son okuma günü</label><input class="in" type="date" id="bt" value="${sonrakiPersembe()}">
     <p class="muted small">Herkes her hafta bir Yasin okur. Son gün geçince yeni hafta kendiliğinden başlar.</p></div>
   <button class="btn full" id="ok" style="margin-top:14px">Grubu kur</button>`,(sh,close)=>{
    sh.querySelector(".ytur").onclick=e=>{const b=e.target.closest("[data-m]");if(!b)return;mod=b.dataset.m;sh.querySelectorAll(".ytur button").forEach(x=>x.classList.toggle("on",x===b));
      sh.querySelector("#mHedef").classList.toggle("hide",mod!=="hedef");sh.querySelector("#mHafta").classList.toggle("hide",mod!=="hafta")};
    sh.querySelector(".ych").onclick=e=>{const b=e.target.closest("[data-h]");if(b)sh.querySelector("#he").value=b.dataset.h};
    sh.querySelector("#ok").onclick=async e=>{const ad=sh.querySelector("#ga").value.trim(),kisi=sh.querySelector("#ka").value.trim();
      if(!ad)return toast("Grup adını yazın");if(!kisi)return toast("Adınızı yazın");
      const hedef=+sh.querySelector("#he").value||0;if(mod==="hedef"&&hedef<1)return toast("Hedef Yasin sayısını yazın");
      e.target.disabled=true;e.target.textContent="Kuruluyor…";
      try{const r=await grupIstek("yasinKur",{ad,kisi,niyet:sh.querySelector("#ni").value.trim(),mod,hedef,ustlen:+sh.querySelector("#us").value||0,bitis:sh.querySelector("#bt").value});
        S.adim=kisi;S.yasinlar.push({kod:r.durum.kod,ad,u:r.uAnahtar,y:r.yAnahtar});S.aktifYasin=r.durum.kod;save();yKaydet(r.durum.kod,r.durum);
        close();toast("Yasin grubu kuruldu. Şimdi davet linkini paylaşın.");
        if(cur.v==="yasin")render();else go("yasin");
        setTimeout(()=>yDavetSheet(yBul(r.durum.kod),r.durum),500)}
      catch(er){toast(er.message);e.target.disabled=false;e.target.textContent="Grubu kur"}}})}

function yIlerleme(d){
  if(d.mod==="hafta")return `<div class="gh-say"><b>${d.haftaOkunan}</b><span>/ ${d.uye} kişi bu hafta okudu</span></div>
    <div class="ybar"><i style="width:${d.uye?Math.round(100*d.haftaOkunan/d.uye):0}%"></i></div>
    <p class="gh-alt">Son okuma: <b>${esc(tarihKisa(d.bitis))}</b>${(k=>k>=0?` · ${k===0?"bugün":k+" gün kaldı"}`:"")(kalanGun(d.bitis))} · Toplam ${sayiTr(d.toplam)} Yasin</p>`;
  const yuzde=d.hedef?Math.min(100,Math.round(100*d.okunan/d.hedef)):0,kalan=Math.max(0,d.hedef-d.okunan);
  return `<div class="gh-say"><b>${sayiTr(d.okunan)}</b><span>/ ${sayiTr(d.hedef)} Yasin okundu</span></div>
    <div class="ybar"><i style="width:${yuzde}%"></i></div>
    <p class="gh-alt">${kalan?`${sayiTr(kalan)} Yasin kaldı`:"Hedef tamamlandı. Allah kabul etsin."}${d.ustlenilen<d.hedef?` · ${sayiTr(d.hedef-d.ustlenilen)} Yasin henüz üstlenilmedi`:""}</p>`}

function yCiz(el,g,d,yukleniyor){
  if(!d){el.innerHTML=`<div class="spin"></div><p class="muted small" id="yNot" style="text-align:center"></p>`;return}
  const b=d.ben?d.uyeler[d.ben-1]:null,coklu=S.yasinlar.length>1,hedefMi=d.mod!=="hafta";
  el.innerHTML=`${coklu?`<div class="seg gsec">${S.yasinlar.map(x=>`<button data-yk="${x.kod}" class="${x.kod===g.kod?"on":""}">${esc(x.ad||x.kod)}</button>`).join("")}</div>`:""}
   <section class="frame gh yh"><div class="pat"></div>
    <div class="gh-ust"><span class="rozet">${hedefMi?"Hedef sayılı":d.hafta+". hafta"}</span>${hedefMi&&d.tamam?`<span class="rozet">${d.tamam} kez tamamlandı</span>`:""}<span class="rozet kod" id="kodK">${esc(d.kod)}</span></div>
    ${d.niyet?`<p class="yniyet">${esc(d.niyet)}</p>`:""}
    ${yIlerleme(d)}</section>
   ${b?(hedefMi?`<div class="card benim2 ${b.s&&b.o>=b.s?"ok":""}"><div><span class="muted small">Sizin okumanız</span><b>${b.o} / ${b.s} Yasin</b><span class="small muted">${b.s?(b.o>=b.s?"Üstlendiğinizi tamamladınız. Allah kabul etsin.":`${b.s-b.o} Yasin kaldı`):"Henüz bir sayı üstlenmediniz"}</span></div>
      <div class="row wrap" style="gap:8px"><button class="btn ghost" id="yOku">${ic("quran",16)} Yasin'i aç</button><button class="btn acc" id="yArti">+1 Okudum</button></div></div>
      <div class="row wrap" style="gap:8px;margin:-4px 2px 10px"><button class="btn sm line" id="yUst">Üstlendiğimi değiştir</button>${b.o>0?`<button class="btn sm line" id="yEksi">Son okumayı geri al</button>`:""}</div>`
    :`<div class="card benim2 ${b.h?"ok":""}"><div><span class="muted small">Bu haftaki Yasin'iniz</span><b>${b.h?"Okundu":"Henüz okunmadı"}</b><span class="small muted">${b.h?"Allah kabul etsin.":"Okuyunca işaretleyin"} · Toplam ${b.top}</span></div>
      <div class="row wrap" style="gap:8px"><button class="btn ghost" id="yOku">${ic("quran",16)} Yasin'i aç</button>${b.h?`<button class="btn line" id="yGeri">Geri al</button>`:`<button class="btn acc" id="yOk">✓ Okudum</button>`}</div></div>`)
    :`<div class="card"><b>Bu gruba henüz katılmadınız.</b><div class="row" style="margin-top:8px"><button class="btn acc" id="yKatil">Gruba katıl</button></div></div>`}
   <div class="row between" style="margin:16px 2px 8px"><b style="font-family:var(--serif)">${d.uye} kişi</b><span class="muted small">${yukleniyor?"Güncelleniyor…":hedefMi?"okunan / üstlenilen":"bu hafta"}</span></div>
   <div class="rows yrows">${d.uyeler.map((x,i)=>`<div class="rw ${i+1===d.ben?"ben":""}" data-i="${i+1}"><div class="ico">${hedefMi?(x.s&&x.o>=x.s?"✓":esc(String(x.o))):(x.h?"✓":"·")}</div><div class="tx"><b>${esc(x.ad)}${i+1===d.ben?" (siz)":""}</b><span>${hedefMi?`${x.o} / ${x.s} Yasin`:(x.h?"Bu hafta okudu":"Bu hafta okumadı")+` · toplam ${x.top}`}</span></div></div>`).join("")}</div>
   <p class="muted small" id="yNot" style="text-align:center"></p>
   <div class="row wrap" style="gap:8px;margin-top:6px"><button class="btn" id="dav">${ic("send",16)} Davet et</button>${d.yonetici?`<button class="btn ghost" id="yon">${ic("gear",16)} Yönetici</button>`:""}<button class="btn ghost" id="yeni">${ic("plus",16)} Başka grup</button></div>
   ${d.log&&d.log.length?`<h2 class="sec">Son hareketler</h2><div class="rows">${d.log.map(l=>`<div class="rw" style="cursor:default"><div class="tx"><span style="color:var(--ink)">${esc(l.m)}</span></div><span class="muted small">${new Date(l.t).toLocaleDateString("tr-TR",{day:"numeric",month:"short"})}</span></div>`).join("")}</div>`:""}
   ${d.ben?`<button class="btn line full" id="ayr" style="margin-top:16px">Bu gruptan ayrıl</button>`:""}`;
  const q=s=>el.querySelector(s);
  el.querySelectorAll("[data-yk]").forEach(x=>x.onclick=()=>{S.aktifYasin=x.dataset.yk;save();vYasin(el)});
  q("#kodK").onclick=()=>navigator.clipboard&&navigator.clipboard.writeText(d.kod).then(()=>toast("Grup kodu kopyalandı"));
  const isle=async(args,mesaj)=>{try{const r=await grupIstek("yasinOku",{...yAnahtar(g),...args});yKaydet(g.kod,r);yCiz(el,g,r,false);toast(mesaj(r))}catch(e){toast(e.message)}};
  q("#yOku")&&(q("#yOku").onclick=()=>yasinAc(g,d,el));
  q("#yArti")&&(q("#yArti").onclick=()=>isle({adet:1},r=>r.okunan>=r.hedef&&d.okunan<d.hedef?"Hedef tamamlandı! Allah kabul etsin.":"Yasin okundu olarak eklendi. Allah kabul etsin."));
  q("#yEksi")&&(q("#yEksi").onclick=()=>isle({adet:-1},()=>"Son okuma geri alındı"));
  q("#yOk")&&(q("#yOk").onclick=()=>isle({okundu:true},()=>"Bu haftaki Yasin'iniz işaretlendi. Allah kabul etsin."));
  q("#yGeri")&&(q("#yGeri").onclick=()=>isle({okundu:false},()=>"İşaret geri alındı"));
  q("#yUst")&&(q("#yUst").onclick=()=>sheet(`<h3>Kaç Yasin okuyacaksınız?</h3><input class="in" type="number" inputmode="numeric" id="us" min="0" value="${b.s}"><button class="btn full" id="ok" style="margin-top:12px">Kaydet</button>`,(sh,c)=>{
    sh.querySelector("#ok").onclick=async()=>{try{const r=await grupIstek("yasinUstlen",{...yAnahtar(g),ustlen:+sh.querySelector("#us").value||0});yKaydet(g.kod,r);c();yCiz(el,g,r,false);toast("Kaydedildi")}catch(e){toast(e.message)}}}));
  q("#yKatil")&&(q("#yKatil").onclick=()=>{S.yasinlar=S.yasinlar.filter(x=>x.kod!==g.kod||x.u);go("yasin-"+g.kod)});
  q("#dav").onclick=()=>yDavetSheet(g,d);
  q("#yeni").onclick=()=>sheet(`<h3>Başka bir Yasin grubu</h3><div class="rows"><div class="rw" id="a1"><div class="ico">${ic("plus")}</div><div class="tx"><b>Yeni grup kur</b></div></div><div class="rw" id="a2"><div class="ico">${ic("group")}</div><div class="tx"><b>Koda katıl</b></div></div></div>`,(sh,c)=>{sh.querySelector("#a1").onclick=()=>{c();yKurSheet()};sh.querySelector("#a2").onclick=()=>{c();yKodSor()}});
  q("#yon")&&(q("#yon").onclick=()=>yYoneticiSheet(el,g,d));
  const ayr=q("#ayr");ayr&&(ayr.onclick=()=>confirmSheet("Gruptan ayrılınsın mı?",`${d.ad} Yasin grubundan çıkarsınız.${d.yonetici?" Yönetici sizseniz yönetimi de kaybedersiniz.":""}`,"Ayrıl",async()=>{
    try{await grupIstek("yasinAyril",yAnahtar(g))}catch(e){}
    S.yasinlar=S.yasinlar.filter(x=>x.kod!==g.kod);S.aktifYasin=S.yasinlar[0]?S.yasinlar[0].kod:null;save();try{localStorage.removeItem("yg."+g.kod)}catch(e){}toast("Gruptan ayrıldınız");go("yasin")}));
  d.yonetici&&(q(".yrows").onclick=e=>{const r=e.target.closest("[data-i]");if(!r)return;const i=+r.dataset.i,x=d.uyeler[i-1];if(!x||i===d.ben)return;
    confirmSheet(`${x.ad} gruptan çıkarılsın mı?`,"Okuduğu Yasinler toplamda kalır.","Çıkar",async()=>{try{const r2=await grupIstek("yasinYonet",{...yAnahtar(g),islem:"cikar",sira:i});yKaydet(g.kod,r2);yCiz(el,g,r2,false)}catch(er){toast(er.message)}})});
}

function yYoneticiSheet(el,g,d){const hedefMi=d.mod!=="hafta";
  sheet(`<h3>Yönetici</h3>
   <div class="rows">
    <div class="rw" id="yt"><div class="ico">${ic("cuz")}</div><div class="tx"><b>${hedefMi?"Yeni tur başlat":"Yeni haftayı şimdi başlat"}</b><span>${hedefMi?"Herkesin okuma sayısı sıfırlanır, üstlenilenler kalır":"Bu haftanın işaretleri sıfırlanır"}</span></div></div>
    <div class="rw" id="ya"><div class="ico">${ic("gear")}</div><div class="tx"><b>Ad, niyet ve ${hedefMi?"hedef":"son okuma günü"}</b><span>${esc(d.ad)}${hedefMi?" · "+sayiTr(d.hedef)+" Yasin":" · "+esc(tarihKisa(d.bitis))}</span></div></div>
    <div class="rw" id="ys"><div class="ico">${ic("trash")}</div><div class="tx"><b>Grubu sil</b><span>Tüm üyeler için kalıcı olarak silinir</span></div></div></div>
   <p class="muted small">Bir üyeyi çıkarmak için listede adına dokunun.</p>`,(sh,c)=>{
    sh.querySelector("#yt").onclick=()=>{c();confirmSheet(hedefMi?"Yeni tur başlasın mı?":"Yeni hafta başlasın mı?",hedefMi?"Herkesin bu turdaki okuma sayısı sıfırlanır. Toplam okunan sayı korunur.":"Bu haftanın işaretleri sıfırlanır ve son okuma günü 7 gün ileri alınır.","Başlat",async()=>{try{const r=await grupIstek("yasinYonet",{...yAnahtar(g),islem:hedefMi?"yeniTur":"yeniHafta"});yKaydet(g.kod,r);yCiz(el,g,r,false);toast("Başlatıldı")}catch(e){toast(e.message)}})};
    sh.querySelector("#ya").onclick=()=>{c();sheet(`<h3>Grup ayarları</h3><label class="lb">Grup adı</label><input class="in" id="ga" maxlength="40" value="${esc(d.ad)}">
      <label class="lb">Niyet</label><input class="in" id="ni" maxlength="80" value="${esc(d.niyet)}" placeholder="Boş bırakılabilir">
      ${hedefMi?`<label class="lb">Hedef Yasin</label><input class="in" type="number" inputmode="numeric" id="he" min="1" value="${d.hedef}">`:`<label class="lb">Bu haftanın son okuma günü</label><input class="in" type="date" id="bt" value="${esc(d.bitis)}">`}
      <button class="btn full" id="ok" style="margin-top:12px">Kaydet</button>`,(s2,c2)=>{
      s2.querySelector("#ok").onclick=async()=>{const he=s2.querySelector("#he"),bt=s2.querySelector("#bt");
        try{const r=await grupIstek("yasinYonet",{...yAnahtar(g),islem:"ayar",ad:s2.querySelector("#ga").value,niyet:s2.querySelector("#ni").value,hedef:he?+he.value:0,bitis:bt?bt.value:""});g.ad=r.ad;save();yKaydet(g.kod,r);c2();yCiz(el,g,r,false);toast("Kaydedildi")}catch(e){toast(e.message)}}})};
    sh.querySelector("#ys").onclick=()=>{c();confirmSheet("Grup silinsin mi?","Bu işlem geri alınamaz. Üyeler grubu artık göremez.","Sil",async()=>{try{await grupIstek("yasinYonet",{...yAnahtar(g),islem:"sil"});S.yasinlar=S.yasinlar.filter(x=>x.kod!==g.kod);S.aktifYasin=null;save();toast("Grup silindi");go("yasin")}catch(e){toast(e.message)}})};
  })}

async function yKatilEkrani(el,kod){
  setTitle("Yasin grubuna katıl",kod);
  el.innerHTML=`<div class="spin"></div>`;
  let d;try{d=await grupIstek("durum",{kod})}catch(e){el.innerHTML=`<div class="card empty">${esc(e.message)}<br><br><button class="btn" data-go="yasin">Geri dön</button></div>`;return}
  if(cur.v!=="yasin")return;
  if(d.tip!=="yasin"){go("grup-"+kod);return}
  const hedefMi=d.mod!=="hafta";
  el.innerHTML=`<section class="frame gh yh"><div class="pat"></div><div class="gh-ic">${ic("quran",30)}</div><h2>${esc(d.ad)}</h2>
    ${d.niyet?`<p class="yniyet">${esc(d.niyet)}</p>`:""}${yIlerleme(d)}</section>
   <div class="card"><label class="lb" style="margin-top:0">Adınız (grupta görünecek)</label><input class="in" id="ka" maxlength="30" value="${esc(S.adim||"")}" placeholder="Adınız soyadınız">
    ${hedefMi?`<label class="lb">Kaç Yasin okuyacaksınız?</label><input class="in" type="number" inputmode="numeric" id="us" min="0" value="1">`:`<p class="muted small">Her hafta bir Yasin okuyup "Okudum" diye işaretleyeceksiniz.</p>`}
    <button class="btn full" id="ok" style="margin-top:14px">Gruba katıl</button></div>`;
  const ok=el.querySelector("#ok");ok.onclick=async()=>{const kisi=el.querySelector("#ka").value.trim();if(!kisi)return toast("Adınızı yazın");
    ok.disabled=true;ok.textContent="Katılıyor…";const us=el.querySelector("#us");
    try{const r=await grupIstek("yasinKatil",{kod,kisi,ustlen:us?+us.value||0:1});S.adim=kisi;S.yasinlar=S.yasinlar.filter(x=>x.kod!==kod);S.yasinlar.push({kod,ad:r.durum.ad,u:r.uAnahtar,y:""});S.aktifYasin=kod;save();yKaydet(kod,r.durum);
      toast("Hoş geldiniz. Allah kabul etsin.");go("yasin")}
    catch(er){toast(er.message);ok.disabled=false;ok.textContent="Gruba katıl"}};
}

/* Ana ekran ve grup sayfası için kısa kart */
function yasinKarti(){const g=yAktif();
  if(!g)return `<div class="card gk0 yk0" data-go="yasin"><div class="ico2">${ic("quran",22)}</div><div><b>Yasin grubu</b><span class="muted small">Bir niyetle 41 Yasin ya da haftalık Yasin halkası kurun</span></div><span class="chev">${ic("chev",18)}</span></div>`;
  const c=yCache(g.kod),d=c&&c.d;
  if(!d)return `<div class="card gk0 yk0" data-go="yasin"><div class="ico2">${ic("quran",22)}</div><div><b>${esc(g.ad||"Yasin grubum")}</b><span class="muted small">Açmak için dokunun</span></div><span class="chev">${ic("chev",18)}</span></div>`;
  const hedefMi=d.mod!=="hafta",yuzde=hedefMi?(d.hedef?Math.min(100,Math.round(100*d.okunan/d.hedef)):0):(d.uye?Math.round(100*d.haftaOkunan/d.uye):0),b=d.ben?d.uyeler[d.ben-1]:null;
  return `<div class="card gk yk" data-go="yasin"><div class="row between"><b>${esc(d.ad)}</b><span class="src">${hedefMi?`${sayiTr(d.okunan)}/${sayiTr(d.hedef)}`:`${d.haftaOkunan}/${d.uye} bu hafta`}</span></div>
   ${d.niyet?`<span class="small muted">${esc(d.niyet)}</span>`:""}
   <div class="ybar"><i style="width:${yuzde}%"></i></div>
   <span class="small">${b?(hedefMi?`Sizin: <b>${b.o}/${b.s}</b> Yasin`:`Bu hafta: ${b.h?"✓ okudunuz":"okumadınız"}`):"Henüz katılmadınız"}</span></div>`}

document.head.insertAdjacentHTML("beforeend",`<style>
.ybar{height:10px;border-radius:6px;background:rgba(255,255,255,.22);overflow:hidden;margin:10px 0 6px}
.card .ybar{background:#e6efe9}.ybar i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#e7c35a,#f3d98a);transition:width .4s}
.card .ybar i{background:linear-gradient(90deg,#1f8a6c,#2fb38c)}
.yniyet{margin:6px 0 4px;font-style:italic;opacity:.9}
.yrows .rw.ben{outline:2px solid var(--acc,#c9a94f);outline-offset:-2px}
.yrows .ico{font-weight:800}
.yk0 .ico2,.yh .gh-ic{background:linear-gradient(135deg,#7a4b12,#b07a2a);color:#fff}
.ych .chip{border:1px solid #cfdcd5;background:#fff;border-radius:16px;padding:5px 12px;font-weight:700}
</style>`);
