/* =========================================================
   AUTH — credentials are never stored as plain text.
   Username/password are checked against SHA-256 hashes.
   ========================================================= */
const ADMIN_USER_HASH = "fc77ae3e4b59c440ee32887d63738ed3ea3881266c061c3f1b0eb53e4796eacc"; // sha256("ad1")
const ADMIN_PASS_HASH = "90dd4711e0e7993083e18ae82b44d3579f51ff09680e56ac393f617ea53eb351"; // sha256("ad2")

async function sha256(str){
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('');
}

/* =========================================================
   DEFAULTS
   ========================================================= */
const DEFAULT_SETTINGS = {
  primary: "#6C5CE7",
  secondary: "#00D9C0",
  bg: "#0A0D1A",
  font: "'Tajawal', sans-serif",
  heroAlign: "right"
};

const DEFAULT_CATEGORIES = ["مواقع الويب", "برامج وتطبيقات وذكاء اصطناعي"];

const DEFAULT_PRODUCTS = [
  { id: "seed1", category:"برامج وتطبيقات وذكاء اصطناعي", cat:"تطبيق تعليمي", title:"CyberAcademy AR", desc:"أكاديمية تفاعلية لتعليم الأمن السيبراني باللغة العربية.", img:"", link:"" },
  { id: "seed2", category:"برامج وتطبيقات وذكاء اصطناعي", cat:"برمجة شبكات", title:"UDP Protocol Suite", desc:"بروتوكول UDP مخصص بلغة Python مع تجزئة وإعادة تجميع الحزم.", img:"", link:"" }
];

const DEFAULT_POSTS = [];

/* =========================================================
   STORAGE HELPERS (localStorage -> shared with index.html on the same browser/domain)
   ========================================================= */
function loadSettings(){
  try{
    const raw = localStorage.getItem('vnsr_settings');
    return raw ? JSON.parse(raw) : { ...DEFAULT_SETTINGS };
  }catch(e){ return { ...DEFAULT_SETTINGS }; }
}
function saveSettings(s){
  localStorage.setItem('vnsr_settings', JSON.stringify(s));
}
function loadProducts(){
  try{
    const raw = localStorage.getItem('vnsr_products');
    return raw ? JSON.parse(raw) : [...DEFAULT_PRODUCTS];
  }catch(e){ return [...DEFAULT_PRODUCTS]; }
}
function saveProducts(p){
  localStorage.setItem('vnsr_products', JSON.stringify(p));
}
function loadCategories(){
  try{
    const raw = localStorage.getItem('vnsr_categories');
    return raw ? JSON.parse(raw) : [...DEFAULT_CATEGORIES];
  }catch(e){ return [...DEFAULT_CATEGORIES]; }
}
function saveCategories(c){
  localStorage.setItem('vnsr_categories', JSON.stringify(c));
}
function loadPosts(){
  try{
    const raw = localStorage.getItem('vnsr_posts');
    return raw ? JSON.parse(raw) : [...DEFAULT_POSTS];
  }catch(e){ return [...DEFAULT_POSTS]; }
}
function savePosts(p){
  localStorage.setItem('vnsr_posts', JSON.stringify(p));
}

function escapeHtml(str){
  const d = document.createElement('div');
  d.textContent = str || '';
  return d.innerHTML;
}

/* =========================================================
   LOGIN  (session only — logging out / closing the tab requires login again)
   ========================================================= */
let isAdmin = false;
let currentSettings = null;
let currentProducts = null;
let currentCategories = null;
let currentPosts = null;
let selectedCategory = null;

document.getElementById('loginBtn').addEventListener('click', async () => {
  const user = document.getElementById('loginUser').value.trim();
  const pass = document.getElementById('loginPass').value;
  const [uh, ph] = await Promise.all([sha256(user), sha256(pass)]);
  if(uh === ADMIN_USER_HASH && ph === ADMIN_PASS_HASH){
    isAdmin = true;
    document.getElementById('loginError').style.display = 'none';
    showDashboard();
  } else {
    document.getElementById('loginError').style.display = 'block';
  }
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  isAdmin = false;
  document.getElementById('loginUser').value = '';
  document.getElementById('loginPass').value = '';
  showDashboard();
});

function showDashboard(){
  document.getElementById('loginScreen').style.display = isAdmin ? 'none' : 'flex';
  document.getElementById('dashboard').style.display = isAdmin ? 'block' : 'none';
  if(isAdmin) populateAdminForm();
}

/* =========================================================
   APPEARANCE FORM
   ========================================================= */
function populateAdminForm(){
  currentSettings = loadSettings();
  currentProducts = loadProducts();
  currentCategories = loadCategories();
  currentPosts = loadPosts();
  selectedCategory = currentCategories[0] || null;

  document.getElementById('cPrimary').value = currentSettings.primary;
  document.getElementById('cSecondary').value = currentSettings.secondary;
  document.getElementById('cBg').value = currentSettings.bg;
  document.getElementById('fontSelect').value = currentSettings.font;

  document.querySelectorAll('.align-opt').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.v === currentSettings.heroAlign);
  });

  renderCategoryChips();
  renderAdminProductList();
  renderAdminPostList();
  renderConvList();
  buildConvThreadShell();
}

document.querySelectorAll('.align-opt').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.align-opt').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentSettings.heroAlign = btn.dataset.v;
  });
});

document.getElementById('saveAppearance').addEventListener('click', () => {
  currentSettings.primary = document.getElementById('cPrimary').value;
  currentSettings.secondary = document.getElementById('cSecondary').value;
  currentSettings.bg = document.getElementById('cBg').value;
  currentSettings.font = document.getElementById('fontSelect').value;
  saveSettings(currentSettings);
  const status = document.getElementById('appearanceStatus');
  status.textContent = 'تم الحفظ ✓ (افتح الموقع الرئيسي لمشاهدة التغييرات)';
  setTimeout(() => status.textContent = '', 3000);
});

/* =========================================================
   PRODUCTS FORM
   ========================================================= */
function renderAdminProductList(){
  const list = document.getElementById('adminProductList');
  if(!currentProducts.length){
    list.innerHTML = `<div class="admin-product-item" style="justify-content:center;color:#8A90AE;">لا يوجد منتجات بعد.</div>`;
    return;
  }
  list.innerHTML = currentProducts.map(p => `
    <div class="admin-product-item" data-id="${p.id}">
      <img src="${p.img || 'https://placehold.co/80x60/1A2038/6C5CE7?text=VNSR'}" onerror="this.src='https://placehold.co/80x60/1A2038/6C5CE7?text=VNSR'">
      <div class="info">
        <h4>${escapeHtml(p.title)}</h4>
        <p>${escapeHtml(p.category || '')}${p.cat ? ' · ' + escapeHtml(p.cat) : ''}</p>
      </div>
      <button class="del" data-id="${p.id}">حذف</button>
    </div>
  `).join('');

  list.querySelectorAll('.del').forEach(btn => {
    btn.addEventListener('click', () => {
      currentProducts = currentProducts.filter(p => p.id !== btn.dataset.id);
      saveProducts(currentProducts);
      renderAdminProductList();
    });
  });
}

function renderCategoryChips(){
  const wrap = document.getElementById('categoryChips');
  if(!wrap) return;
  wrap.innerHTML = currentCategories.map(cat => `
    <span class="chip ${cat === selectedCategory ? 'active' : ''}" data-cat="${escapeHtml(cat)}">
      <span class="chip-label" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</span>
      <button type="button" class="chip-del" data-cat="${escapeHtml(cat)}" title="مسح التخصص">×</button>
    </span>
  `).join('');

  wrap.querySelectorAll('.chip-label').forEach(label => {
    label.addEventListener('click', () => {
      selectedCategory = label.dataset.cat;
      renderCategoryChips();
    });
  });
  wrap.querySelectorAll('.chip-del').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteCategory(btn.dataset.cat);
    });
  });
}

function deleteCategory(cat){
  const countInCat = currentProducts.filter(p => p.category === cat).length;
  const warning = countInCat
    ? `التخصص "${cat}" فيه ${countInCat} منتج، حذفه هيخلي المنتجات دي تختفي من الموقع (تفضل محفوظة تقدر تنقلها لتخصص تاني قبل الحذف). متأكد؟`
    : `متأكد إنك عايز تمسح تخصص "${cat}"؟`;
  if(!confirm(warning)) return;
  currentCategories = currentCategories.filter(c => c !== cat);
  saveCategories(currentCategories);
  if(selectedCategory === cat) selectedCategory = currentCategories[0] || null;
  renderCategoryChips();
}

document.getElementById('addCatBtn').addEventListener('click', () => {
  const input = document.getElementById('newCatInput');
  const name = input.value.trim();
  if(!name) return;
  if(!currentCategories.includes(name)){
    currentCategories.push(name);
    saveCategories(currentCategories);
  }
  selectedCategory = name;
  input.value = '';
  renderCategoryChips();
});

/* =========================================================
   IMAGE UPLOAD (from device — compressed client-side before saving)
   ========================================================= */
function readImageAsCompressedDataURL(file, maxWidth = 900, quality = 0.82){
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if(width > maxWidth){
          height = Math.round(height * (maxWidth / width));
          width = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width; canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

let pImgData = '';
document.getElementById('pImgUploadBtn').addEventListener('click', () => {
  document.getElementById('pImgFile').click();
});
document.getElementById('pImgFile').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if(!file) return;
  pImgData = await readImageAsCompressedDataURL(file);
  document.getElementById('pImgFileName').textContent = file.name;
  const preview = document.getElementById('pImgPreview');
  preview.src = pImgData;
  preview.style.display = 'block';
});

function resetPImgUpload(){
  pImgData = '';
  document.getElementById('pImgFile').value = '';
  document.getElementById('pImgFileName').textContent = 'لم يتم اختيار صورة';
  const preview = document.getElementById('pImgPreview');
  preview.style.display = 'none';
  preview.src = '';
}

document.getElementById('addProductBtn').addEventListener('click', () => {
  const title = document.getElementById('pTitle').value.trim();
  if(!title || !selectedCategory) return;
  const newProduct = {
    id: 'p_' + Date.now(),
    category: selectedCategory,
    title,
    cat: document.getElementById('pCat').value.trim(),
    desc: document.getElementById('pDesc').value.trim(),
    img: pImgData,
    link: document.getElementById('pLink').value.trim()
  };
  currentProducts.push(newProduct);
  saveProducts(currentProducts);
  renderAdminProductList();

  ['pTitle','pCat','pDesc','pLink'].forEach(id => document.getElementById(id).value = '');
  resetPImgUpload();
});

/* =========================================================
   POSTS ("منشورات" — the third, freeform content area)
   ========================================================= */
function renderAdminPostList(){
  const list = document.getElementById('adminPostList');
  if(!list) return;
  const sorted = [...currentPosts].sort((a,b) => (b.createdAt||0) - (a.createdAt||0));
  if(!sorted.length){
    list.innerHTML = `<div class="admin-product-item" style="justify-content:center;color:#8A90AE;">لا يوجد منشورات بعد.</div>`;
    return;
  }
  list.innerHTML = sorted.map(p => `
    <div class="admin-product-item" data-id="${p.id}">
      <img src="${p.img || 'https://placehold.co/80x60/1A2038/6C5CE7?text=VNSR'}" onerror="this.src='https://placehold.co/80x60/1A2038/6C5CE7?text=VNSR'">
      <div class="info">
        <h4>${escapeHtml(p.title)}</h4>
        <p>${escapeHtml(p.content || '')}</p>
      </div>
      <button class="del" data-id="${p.id}">حذف</button>
    </div>
  `).join('');

  list.querySelectorAll('.del').forEach(btn => {
    btn.addEventListener('click', () => {
      currentPosts = currentPosts.filter(p => p.id !== btn.dataset.id);
      savePosts(currentPosts);
      renderAdminPostList();
    });
  });
}

let postImgData = '';
document.getElementById('postImgUploadBtn').addEventListener('click', () => {
  document.getElementById('postImgFile').click();
});
document.getElementById('postImgFile').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if(!file) return;
  postImgData = await readImageAsCompressedDataURL(file);
  document.getElementById('postImgFileName').textContent = file.name;
  const preview = document.getElementById('postImgPreview');
  preview.src = postImgData;
  preview.style.display = 'block';
});

function resetPostImgUpload(){
  postImgData = '';
  document.getElementById('postImgFile').value = '';
  document.getElementById('postImgFileName').textContent = 'لم يتم اختيار صورة';
  const preview = document.getElementById('postImgPreview');
  preview.style.display = 'none';
  preview.src = '';
}

document.getElementById('addPostBtn').addEventListener('click', () => {
  const title = document.getElementById('postTitle').value.trim();
  const content = document.getElementById('postContent').value.trim();
  if(!title && !content) return;
  const newPost = {
    id: 'post_' + Date.now(),
    title: title || 'منشور',
    content,
    img: postImgData,
    link: document.getElementById('postLink').value.trim(),
    createdAt: Date.now()
  };
  currentPosts.push(newPost);
  savePosts(currentPosts);
  renderAdminPostList();

  ['postTitle','postContent','postLink'].forEach(id => document.getElementById(id).value = '');
  resetPostImgUpload();
});

/* =========================================================
   VISITOR MESSAGES (chat)
   ========================================================= */
function getConversations(){
  try{ return JSON.parse(localStorage.getItem('vnsr_conversations') || '[]'); }
  catch(e){ return []; }
}
function saveConversationsList(list){
  localStorage.setItem('vnsr_conversations', JSON.stringify(list));
}
function getConvMessages(convId){
  try{ return JSON.parse(localStorage.getItem('vnsr_chat_' + convId) || '[]'); }
  catch(e){ return []; }
}
function saveConvMessages(convId, msgs){
  localStorage.setItem('vnsr_chat_' + convId, JSON.stringify(msgs));
}

let activeConvId = null;

function timeLabel(ts){
  const d = new Date(ts);
  return d.toLocaleTimeString('ar-EG', { hour:'2-digit', minute:'2-digit' });
}

function renderConvList(){
  const listEl = document.getElementById('convList');
  if(!listEl) return;
  const convs = getConversations().sort((a,b) => b.updatedAt - a.updatedAt);
  if(!convs.length){
    listEl.innerHTML = `<div class="conv-empty-list">لسه معندناش رسائل من الزوار.</div>`;
    return;
  }
  listEl.innerHTML = convs.map(c => `
    <div class="conv-item ${c.id === activeConvId ? 'active' : ''}" data-id="${c.id}">
      <div class="name">${c.unreadForAdmin ? '<span class="unread-dot"></span>' : ''}${escapeHtml(c.name)}</div>
      <div class="last">${escapeHtml(c.lastMessage || '')}</div>
    </div>
  `).join('');

  listEl.querySelectorAll('.conv-item').forEach(el => {
    el.addEventListener('click', () => openConversation(el.dataset.id));
  });
}

function openConversation(convId){
  const isSwitchingConv = convId !== activeConvId;
  activeConvId = convId;
  const convs = getConversations();
  const conv = convs.find(c => c.id === convId);
  if(conv){
    conv.unreadForAdmin = false;
    saveConversationsList(convs);
  }
  renderConvList();
  if(isSwitchingConv) buildConvThreadShell();
  else refreshConvMessages();
}

/* Builds the thread container + composer ONCE per conversation switch. */
function buildConvThreadShell(){
  const threadEl = document.getElementById('convThread');
  if(!threadEl) return;
  if(!activeConvId){
    threadEl.innerHTML = `<div class="conv-empty">اختار محادثة من القائمة عشان تبدأ الرد.</div>`;
    return;
  }
  threadEl.innerHTML = `
    <div class="conv-messages" id="convMessages"></div>
    <div class="conv-composer">
      <input type="text" id="convReplyInput" placeholder="اكتب الرد...">
      <button id="convReplyBtn">إرسال</button>
    </div>
  `;
  document.getElementById('convReplyBtn').addEventListener('click', sendAdminReply);
  document.getElementById('convReplyInput').addEventListener('keydown', (e) => {
    if(e.key === 'Enter') sendAdminReply();
  });
  refreshConvMessages();
}

/* Updates only the message bubbles — never touches the composer/input, so typing is never interrupted. */
function refreshConvMessages(){
  const messagesBox = document.getElementById('convMessages');
  if(!messagesBox || !activeConvId) return;
  const msgs = getConvMessages(activeConvId);
  const html = msgs.map(m => `
    <div class="conv-msg ${m.sender}">
      ${escapeHtml(m.text)}
      <div class="meta">${timeLabel(m.time)}</div>
    </div>
  `).join('') || '<div class="conv-empty">لا يوجد رسائل بعد.</div>';
  if(messagesBox.innerHTML !== html){
    messagesBox.innerHTML = html;
    messagesBox.scrollTop = messagesBox.scrollHeight;
  }
}

function sendAdminReply(){
  const input = document.getElementById('convReplyInput');
  const text = input.value.trim();
  if(!text || !activeConvId) return;
  const msgs = getConvMessages(activeConvId);
  msgs.push({ sender:'admin', text, time: Date.now() });
  saveConvMessages(activeConvId, msgs);

  const convs = getConversations();
  const conv = convs.find(c => c.id === activeConvId);
  if(conv){ conv.lastMessage = text; conv.updatedAt = Date.now(); }
  saveConversationsList(convs);

  input.value = '';
  refreshConvMessages();
  renderConvList();
}

/* Keep the inbox live while the dashboard is open — messages-only refresh, composer stays untouched */
window.addEventListener('storage', (e) => {
  if(!isAdmin) return;
  if(e.key === 'vnsr_conversations') renderConvList();
  if(activeConvId && e.key === 'vnsr_chat_' + activeConvId) refreshConvMessages();
});
setInterval(() => {
  if(isAdmin && document.getElementById('dashboard').style.display !== 'none'){
    renderConvList();
    if(activeConvId) refreshConvMessages();
  }
}, 2000);

/* =========================================================
   INIT
   ========================================================= */
showDashboard();
