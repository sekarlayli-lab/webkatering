"use strict";
/* ===== Data ===== */
const PAKET=[
 {id:1,nama:"Nasi Kotak Ayam Bakar",kat:"nasi-kotak",harga:35000,min:20,isi:["Nasi putih","Ayam bakar","Lalapan & sambal","Buah"],warna:"#7a5230"},
 {id:2,nama:"Nasi Kotak Rendang",kat:"nasi-kotak",harga:42000,min:20,isi:["Nasi putih","Rendang sapi","Sayur daun singkong","Kerupuk"],warna:"#5b2a2a"},
 {id:3,nama:"Prasmanan Nusantara",kat:"prasmanan",harga:65000,min:50,isi:["4 lauk utama","2 sayur","Nasi & kerupuk","Es buah"],warna:"#3a2e6e"},
 {id:4,nama:"Prasmanan Pernikahan",kat:"prasmanan",harga:95000,min:100,isi:["6 lauk utama","Soto/sup","Aneka dessert","Minuman"],warna:"#22223b"},
 {id:5,nama:"Snack Box Rapat",kat:"snack",harga:20000,min:10,isi:["2 kue basah","1 kue kering","Air mineral"],warna:"#f2b134"},
 {id:6,nama:"Tumpeng Mini",kat:"snack",harga:55000,min:10,isi:["Nasi kuning","Ayam suwir","Urap","Telur"],warna:"#b8860b"}
];
const ZONA={dekat:{label:"Dalam kota (Rp25.000)",biaya:25000},sedang:{label:"Luar kota ≤ 20 km (Rp50.000)",biaya:50000},ambil:{label:"Ambil sendiri (gratis)",biaya:0}};
const STATUS=["Baru","Diproses","Dikirim","Selesai"];
const rp=n=>"Rp"+n.toLocaleString("id-ID");
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const $id=i=>document.getElementById(i);
function toast(t){$("#toast").text(t).fadeIn(150).delay(1600).fadeOut(250)}
function fmtTgl(s){const [y,m,d]=s.split("-");return `${d}/${m}/${y}`}
function tglLokal(tambahHari){const d=new Date();d.setDate(d.getDate()+tambahHari);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
/* ===== Perhitungan biaya ===== */
function hitung(p,porsi,zona){
 const sub=p?p.harga*porsi:0;let diskon=0;
 if(porsi>=200)diskon=Math.round(sub*0.15);else if(porsi>=100)diskon=Math.round(sub*0.1);
 const ongkir=sub?(ZONA[zona]?ZONA[zona].biaya:0):0;
 return {sub,diskon,ongkir,total:sub-diskon+ongkir};
}
/* ===== Halaman Paket ===== */
function initPaket(){
 const grid=$id("grid");
 PAKET.forEach(p=>{
  const d=document.createElement("article");d.className="prod";d.dataset.kat=p.kat;d.dataset.nama=p.nama.toLowerCase();
  d.innerHTML=`<img src="img/paket-${p.id}.svg" alt="Ilustrasi ${p.nama}" loading="lazy"><h3>${p.nama}</h3><small>${p.kat.replace("-"," ")} · min. ${p.min} porsi</small>
  <ul>${p.isi.map(i=>"<li>"+i+"</li>").join("")}</ul><b>${rp(p.harga)} <small>/porsi</small></b>
  <a class="btn" href="pesan.html?paket=${p.id}">Pesan paket ini</a>`;
  grid.appendChild(d);
 });
 /* Fitur jQuery: cari & filter */
 function filter(){
  const q=$("#cari").val().toLowerCase(),k=$("#kat").val();let n=0;
  $(".prod").each(function(){
   const ok=$(this).data("nama").indexOf(q)>-1&&(k==="semua"||$(this).data("kat")===k);
   $(this).toggle(ok);if(ok)n++;
  });
  $("#kosong").toggle(n===0);
 }
 $("#cari").on("input",filter);$("#kat").on("change",filter);
}
/* ===== Halaman Pesan ===== */
const aturan={
 paket:()=>$id("paket").value?"":"Pilih paket makanan.",
 porsi:()=>{const p=PAKET.find(x=>x.id==$id("paket").value),n=parseInt($id("porsi").value,10);
  if(isNaN(n))return "Isi jumlah porsi.";if(p&&n<p.min)return `Minimal ${p.min} porsi untuk paket ini.`;if(n>1000)return "Maksimal 1000 porsi per pesanan.";return ""},
 tanggal:()=>{const v=$id("tanggal").value;if(!v)return "Pilih tanggal pengiriman.";return v<tglLokal(2)?"Pemesanan minimal 2 hari sebelum acara.":""},
 jam:()=>$id("jam").value?"":"Pilih jam pengiriman.",
 zona:()=>$id("zona").value?"":"Pilih lokasi pengiriman.",
 nama:()=>$id("nama").value.trim().length<3?"Nama minimal 3 karakter.":"",
 hp:()=>/^(08|\+628)\d{8,11}$/.test($id("hp").value.replace(/[\s-]/g,""))?"":"Nomor HP harus diawali 08 atau +628.",
 alamat:()=>$id("alamat").value.trim().length<10?"Alamat minimal 10 karakter.":""
};
function cek(n){const box=$id(n).closest(".field"),e=aturan[n]();box.classList.toggle("bad",!!e);box.querySelector(".msg").textContent=e;return !e}
function ringkasan(){
 const p=PAKET.find(x=>x.id==$id("paket").value),porsi=parseInt($id("porsi").value,10)||0,h=hitung(p,porsi,$id("zona").value);
 $("#r-paket").text(p?p.nama:"-");$("#r-img").attr("src",p?"img/paket-"+p.id+".svg":"").toggle(!!p);$("#r-sub").text(rp(h.sub));$("#r-dis").text("−"+rp(h.diskon));$("#r-ong").text(rp(h.ongkir));$("#r-total").text(rp(h.total));
 $("#r-info").text(p?`Minimal ${p.min} porsi. Diskon 10% mulai 100 porsi, 15% mulai 200 porsi.`:"");
}
function initPesan(){
 const sp=$id("paket");PAKET.forEach(p=>sp.add(new Option(`${p.nama} – ${rp(p.harga)}/porsi`,p.id)));
 const sz=$id("zona");for(const k in ZONA)sz.add(new Option(ZONA[k].label,k));
 ["10:00","12:00","15:00","18:00"].forEach(j=>$id("jam").add(new Option(j+" WIB",j)));
 $id("tanggal").min=tglLokal(2);
 const q=new URLSearchParams(location.search).get("paket");
 if(q){sp.value=q;const p=PAKET.find(x=>x.id==q);if(p)$id("porsi").value=p.min}
 for(const n in aturan){$id(n).addEventListener("blur",()=>cek(n))}
 $("#form").on("input change",ringkasan);
 $id("form").addEventListener("submit",e=>{
  e.preventDefault();let ok=true;for(const n in aturan){if(!cek(n))ok=false}
  if(!ok)return;
  const p=PAKET.find(x=>x.id==sp.value),porsi=parseInt($id("porsi").value,10),h=hitung(p,porsi,sz.value);
  const o=load("pesanan",[]);
  o.unshift({no:"KT-"+Date.now().toString().slice(-6),paket:p.nama,porsi,tanggal:$id("tanggal").value,jam:$id("jam").value,zona:ZONA[sz.value].label,
   nama:$id("nama").value.trim(),hp:$id("hp").value.trim(),alamat:$id("alamat").value.trim(),catatan:$id("catatan").value.trim(),total:h.total,status:"Baru"});
  save("pesanan",o);location.href="pesanan.html";
 });
 ringkasan();
}
/* ===== Halaman Pesanan ===== */
function initPesanan(){
 const o=load("pesanan",[]),box=$id("daftar");
 let omzet=0,porsiTotal=0,dekat=null;
 box.innerHTML="";
 o.forEach((x,i)=>{
  if(x.status!=="Selesai"){const k=x.tanggal+x.jam;if(!dekat||k<dekat.k)dekat={k,x}}
  if(x.status==="Selesai"){omzet+=x.total;porsiTotal+=x.porsi}
  const d=document.createElement("div");d.className="order";
  d.innerHTML=`<b>${x.no}</b> <span class="tag">${x.status}</span>${x.status==="Selesai"?' <small class="muted">· sudah masuk <a href="rekap.html">rekap penjualan</a></small>':""}<br>${x.paket} × ${x.porsi} porsi — <b>${rp(x.total)}</b><br>
  Kirim: ${fmtTgl(x.tanggal)} pukul ${x.jam} · ${x.zona}<br>${x.nama} (${x.hp})<br><small class="muted">${x.alamat}${x.catatan?" · Catatan: "+x.catatan:""}</small>
  <div class="tools" style="margin:.6rem 0 0"><select data-i="${i}" aria-label="Status pesanan">${STATUS.map(s=>`<option${s===x.status?" selected":""}>${s}</option>`).join("")}</select>
  <button class="btn ghost" data-del="${i}">Hapus</button></div>`;
  box.appendChild(d);
 });
 if(!o.length)box.innerHTML='<p class="muted">Belum ada pesanan. <a href="pesan.html">Buat pesanan pertama</a>.</p>';
 $("#s-order").text(o.length);$("#s-omzet").text(rp(omzet));$("#s-porsi").text(porsiTotal);
 $("#s-next").text(dekat?`${fmtTgl(dekat.x.tanggal)} ${dekat.x.jam}`:"-");
}
function initPesananEvents(){
 const box=$id("daftar");
 box.addEventListener("change",e=>{if(e.target.dataset.i!==undefined){const o=load("pesanan",[]);const x=o[e.target.dataset.i];x.status=e.target.value;if(x.status==="Selesai"){x.selesai=new Date().toLocaleString("id-ID")}else{delete x.selesai}save("pesanan",o);initPesanan();toast(x.status==="Selesai"?"Pesanan selesai dan masuk ke rekap penjualan":"Status diperbarui")}});
 box.addEventListener("click",e=>{const i=e.target.dataset.del;if(i!==undefined&&confirm("Hapus pesanan ini?")){const o=load("pesanan",[]);o.splice(i,1);save("pesanan",o);initPesanan()}});
}
document.addEventListener("DOMContentLoaded",()=>{
 const pg=document.body.dataset.page;
 if(pg==="paket")initPaket();if(pg==="beranda")initBeranda();if(pg==="pesan")initPesan();if(pg==="rekap")initRekap();if(pg==="pesanan"){initPesanan();initPesananEvents()}
});

/* ===== Halaman Rekap Penjualan ===== */
function namaBulan(b){const [y,m]=b.split("-");return ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"][m-1]+" "+y}
function initRekap(){
 const all=load("pesanan",[]).filter(x=>x.status==="Selesai"),sel=$id("bulan");
 [...new Set(all.map(x=>x.tanggal.slice(0,7)))].sort().reverse().forEach(b=>sel.add(new Option(namaBulan(b),b)));
 function tampil(){
  const f=sel.value,data=f==="semua"?all:all.filter(x=>x.tanggal.startsWith(f));
  let omzet=0,porsi=0;const per={};
  data.forEach(x=>{omzet+=x.total;porsi+=x.porsi;if(!per[x.paket])per[x.paket]={pesanan:0,porsi:0,total:0};per[x.paket].pesanan++;per[x.paket].porsi+=x.porsi;per[x.paket].total+=x.total});
  $("#k-order").text(data.length);$("#k-porsi").text(porsi);$("#k-omzet").text(rp(omzet));$("#k-rata").text(rp(data.length?Math.round(omzet/data.length):0));
  const tp=$id("tb-paket"),tr=$id("tb-riwayat");tp.innerHTML="";tr.innerHTML="";
  for(const n in per){tp.innerHTML+=`<tr><td>${n}</td><td>${per[n].pesanan}</td><td>${per[n].porsi}</td><td>${rp(per[n].total)}</td></tr>`}
  data.forEach(x=>{tr.innerHTML+=`<tr><td>${x.no}</td><td>${fmtTgl(x.tanggal)}</td><td>${x.nama}</td><td>${x.paket} × ${x.porsi}</td><td>${rp(x.total)}</td></tr>`});
  $("#kosong").toggle(!data.length);$(".tabel").toggle(!!data.length);
 }
 $("#bulan").on("change",tampil);$("#cetak").on("click",()=>window.print());tampil();
}

/* ===== Halaman Beranda ===== */
function initBeranda(){
 const box=$id("populer");
 [1,3,5].forEach(id=>{
  const p=PAKET.find(x=>x.id===id),d=document.createElement("article");d.className="prod";
  d.innerHTML=`<img src="img/paket-${p.id}.svg" alt="Ilustrasi ${p.nama}"><h3>${p.nama}</h3><small>min. ${p.min} porsi</small><b>${rp(p.harga)} <small>/porsi</small></b><a class="btn" href="pesan.html?paket=${p.id}">Pesan paket ini</a>`;
  box.appendChild(d);
 });
}
