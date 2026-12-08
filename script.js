/* BOXING JOMBANG — website interactions
   Catatan keamanan: password dan localStorage di sisi browser hanya demo.
   Jangan gunakan untuk menyimpan data sensitif atau sebagai admin multi-user. */
const ADMIN_PASSWORD = "boxingjombang2026"; // Ganti sebelum publikasi. Bukan keamanan server.
const WHATSAPP_ADMIN = "6281333693242";
const STORAGE_KEY = "boxingJombangSiteData";

const defaultData = {
  prices: [
    {name:"REGULAR", price:"Rp185.000", detail:"Program latihan regular"},
    {name:"PRIVATE 4X", price:"Rp300.000", detail:"4 kali kunjungan"},
    {name:"PRIVATE 6X", price:"Rp425.000", detail:"6 kali kunjungan"},
    {name:"PRIVATE 8X", price:"Rp550.000", detail:"8 kali kunjungan"},
    {name:"ATLET", price:"Rp250.000", detail:"Program atlet"}
  ],
  schedule: [
    {day:"Senin – Jumat", session:"Konfirmasi jadwal kepada admin", status:"INFO ADMIN"},
    {day:"Sabtu – Minggu", session:"Konfirmasi jadwal kepada admin", status:"INFO ADMIN"}
  ],
  achievements: []
};
let siteData = loadData();

function loadData(){
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved ? {...defaultData, ...saved} : structuredClone(defaultData);
  } catch(e) { return structuredClone(defaultData); }
}
function saveData(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(siteData)); }
function escapeHTML(value){
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[char]));
}

document.getElementById("year").textContent = new Date().getFullYear();
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
menuToggle.addEventListener("click", () => {
  const opened = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(opened));
});
mainNav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
  mainNav.classList.remove("open"); menuToggle.setAttribute("aria-expanded","false");
}));

document.getElementById("registrationForm").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const message = [
    "Halo Admin Boxing Jombang, saya ingin mendaftar latihan.",
    `Nama: ${data.get("nama")}`,
    `Nomor WhatsApp: ${data.get("telepon")}`,
    `Usia: ${data.get("usia")} tahun`,
    `Program: ${data.get("program")}`,
    `Pesan: ${data.get("pesan") || "-"}`
  ].join("\n");
  window.open(`https://wa.me/${WHATSAPP_ADMIN}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
});

const modal = document.getElementById("adminModal");
const openModal = () => { modal.classList.add("open"); modal.setAttribute("aria-hidden","false"); };
const closeModal = () => { modal.classList.remove("open"); modal.setAttribute("aria-hidden","true"); };
document.getElementById("adminOpen").addEventListener("click", openModal);
document.getElementById("adminClose").addEventListener("click", closeModal);
modal.addEventListener("click", e => { if(e.target === modal) closeModal(); });
document.addEventListener("keydown", e => { if(e.key === "Escape") closeModal(); });

document.getElementById("loginForm").addEventListener("submit", e => {
  e.preventDefault();
  if(document.getElementById("adminPassword").value !== ADMIN_PASSWORD){
    alert("Password tidak sesuai."); return;
  }
  document.getElementById("adminLogin").hidden = true;
  document.getElementById("adminDashboard").hidden = false;
  renderAdmin();
});
document.getElementById("logoutAdmin").addEventListener("click", () => {
  document.getElementById("adminDashboard").hidden = true;
  document.getElementById("adminLogin").hidden = false;
  document.getElementById("adminPassword").value = "";
});

function renderPublic(){
  const programGrid = document.getElementById("programGrid");
  programGrid.innerHTML = siteData.prices.map((p,i) => `
    <article class="program-card ${i===1?"featured":""}">
      ${i===1?'<span class="popular">FLEXIBLE TRAINING</span>':""}
      <span class="card-index">${String(i+1).padStart(2,"0")}</span>
      <span class="tag">${i===4?"ATHLETE DEVELOPMENT":i===0?"GROUP TRAINING":"PRIVATE SESSION"}</span>
      <h3>${escapeHTML(p.name)}</h3><p>${escapeHTML(p.detail)}</p>
      <div class="price">${escapeHTML(p.price)}<small>/ program</small></div>
      <a href="#daftar" class="card-link">PILIH PROGRAM <b>↗</b></a>
    </article>`).join("");
  document.getElementById("scheduleList").innerHTML = siteData.schedule.map(s => `
    <div class="schedule-row"><strong>${escapeHTML(s.day)}</strong><span>${escapeHTML(s.session)}</span><b class="status">${escapeHTML(s.status)}</b></div>`).join("");
  const achievements = document.getElementById("achievementGrid");
  achievements.innerHTML = siteData.achievements.length ? siteData.achievements.map(a => `
    <article class="achievement-card"><small>BOXING JOMBANG • ${escapeHTML(a.year)}</small><h3>${escapeHTML(a.athlete)}</h3><p>${escapeHTML(a.title)}</p></article>`).join("") :
    '<div class="achievement-empty"><b>YOUR NEXT VICTORY STARTS HERE.</b><p>Prestasi atlet akan ditampilkan di bagian ini.</p></div>';
}
function renderAdmin(){
  document.getElementById("priceEditor").innerHTML = siteData.prices.map((p,i)=>`
    <div class="editor-row"><input aria-label="Nama program" data-price-name="${i}" value="${escapeHTML(p.name)}"><input aria-label="Harga program" data-price-value="${i}" value="${escapeHTML(p.price)}"></div>`).join("");
  document.getElementById("scheduleEditor").innerHTML = siteData.schedule.map((s,i)=>`
    <div class="editor-row"><input aria-label="Hari" data-schedule-day="${i}" value="${escapeHTML(s.day)}"><input aria-label="Sesi" data-schedule-session="${i}" value="${escapeHTML(s.session)}"></div>`).join("");
  document.getElementById("achievementEditor").innerHTML = siteData.achievements.map((a,i)=>`
    <div class="achievement-card"><small>${escapeHTML(a.year)}</small><h3>${escapeHTML(a.athlete)}</h3><p>${escapeHTML(a.title)}</p><button class="delete-achievement" data-delete-achievement="${i}">HAPUS</button></div>`).join("");
  document.querySelectorAll("[data-delete-achievement]").forEach(btn => btn.addEventListener("click",()=>{
    siteData.achievements.splice(Number(btn.dataset.deleteAchievement),1); saveData(); renderAdmin(); renderPublic();
  }));
}
document.querySelectorAll(".admin-tabs button").forEach(btn => btn.addEventListener("click",()=>{
  document.querySelectorAll(".admin-tabs button").forEach(b=>b.classList.toggle("active",b===btn));
  ["prices","schedule","achievements"].forEach(tab=>document.getElementById(`pane-${tab}`).hidden = tab!==btn.dataset.tab);
}));
document.getElementById("savePrices").addEventListener("click",()=>{
  siteData.prices = siteData.prices.map((p,i)=>({
    ...p,
    name:document.querySelector(`[data-price-name="${i}"]`).value.trim(),
    price:document.querySelector(`[data-price-value="${i}"]`).value.trim()
  }));
  saveData(); renderPublic(); alert("Harga tersimpan di browser ini.");
});
document.getElementById("saveSchedule").addEventListener("click",()=>{
  siteData.schedule = siteData.schedule.map((s,i)=>({
    ...s,
    day:document.querySelector(`[data-schedule-day="${i}"]`).value.trim(),
    session:document.querySelector(`[data-schedule-session="${i}"]`).value.trim()
  }));
  saveData(); renderPublic(); alert("Jadwal tersimpan di browser ini.");
});
document.getElementById("achievementForm").addEventListener("submit",e=>{
  e.preventDefault(); const form = new FormData(e.currentTarget);
  siteData.achievements.unshift({athlete:form.get("athlete"),title:form.get("title"),year:form.get("year")});
  saveData(); e.currentTarget.reset(); renderAdmin(); renderPublic(); alert("Prestasi ditambahkan di browser ini.");
});
document.getElementById("exportData").addEventListener("click",()=>{
  const blob = new Blob([JSON.stringify(siteData,null,2)],{type:"application/json"});
  const url = URL.createObjectURL(blob); const a = document.createElement("a");
  a.href=url; a.download="boxing-jombang-data.json"; a.click(); URL.revokeObjectURL(url);
});
document.getElementById("resetData").addEventListener("click",()=>{
  if(confirm("Kembalikan harga, jadwal, dan prestasi ke data awal?")){
    siteData = structuredClone(defaultData); saveData(); renderAdmin(); renderPublic();
  }
});
renderPublic();
