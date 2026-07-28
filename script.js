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
   STORAGE HELPERS (localStorage -> shared across index.html & admin.html on the same browser/domain)
   ========================================================= */
function loadSettings(){
  try{
    const raw = localStorage.getItem('vnsr_settings');
    return raw ? JSON.parse(raw) : DEFAULT_SETTINGS;
  }catch(e){ return DEFAULT_SETTINGS; }
}
function loadCategories(){
  try{
    const raw = localStorage.getItem('vnsr_categories');
    return raw ? JSON.parse(raw) : DEFAULT_CATEGORIES;
  }catch(e){ return DEFAULT_CATEGORIES; }
}
function loadProducts(){
  try{
    const raw = localStorage.getItem('vnsr_products');
    return raw ? JSON.parse(raw) : DEFAULT_PRODUCTS;
  }catch(e){ return DEFAULT_PRODUCTS; }
}
function loadPosts(){
  try{
    const raw = localStorage.getItem('vnsr_posts');
    return raw ? JSON.parse(raw) : DEFAULT_POSTS;
  }catch(e){ return DEFAULT_POSTS; }
}

/* =========================================================
   APPLY SETTINGS TO PAGE
   ========================================================= */
function applySettings(s){
  const root = document.documentElement.style;
  root.setProperty('--primary', s.primary);
  root.setProperty('--secondary', s.secondary);
  root.setProperty('--bg', s.bg);
  root.setProperty('--font-display', s.font);
  root.setProperty('--font-body', s.font);
  root.setProperty('--hero-align', s.heroAlign === 'right' ? 'flex-end' : s.heroAlign === 'left' ? 'flex-start' : 'center');
}

function escapeHtml(str){
  const d = document.createElement('div');
  d.textContent = str || '';
  return d.innerHTML;
}

function productCardHTML(p){
  const img = p.img ? p.img : 'https://placehold.co/560x350/1A2038/6C5CE7?text=VNSR';
  const thumb = `<img class="thumb" src="${img}" alt="${escapeHtml(p.title)}" onerror="this.src='https://placehold.co/560x350/1A2038/6C5CE7?text=VNSR'">`;
  const thumbLinked = p.link
    ? `<a href="${p.link}" target="_blank" rel="noopener" class="thumb-link">${thumb}</a>`
    : thumb;
  return `
    <div class="product-card">
      ${thumbLinked}
      <div class="body">
        <div class="cat">${escapeHtml(p.cat || p.category || 'مشروع')}</div>
        <h3>${escapeHtml(p.title)}</h3>
        <p>${escapeHtml(p.desc || '')}</p>
        ${p.link ? `<a class="go" href="${p.link}" target="_blank" rel="noopener">عرض المشروع
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 5l7 7-7 7M21 12H3"/></svg>
        </a>` : ''}
      </div>
    </div>`;
}

/* Builds one <section> per category, each with its own grid of matching products */
function renderCategorySections(categories, products){
  const container = document.getElementById('categorySections');
  if(!container) return;
  container.innerHTML = categories.map((cat, i) => {
    const items = products.filter(p => p.category === cat);
    const grid = items.length
      ? items.map(productCardHTML).join('')
      : `<div class="empty-note">لسه معندناش حاجات في "${escapeHtml(cat)}". تقدر تضيف من لوحة التحكم.</div>`;
    return `
      <section>
        <div class="section-head">
          <div class="tag">شغلنا</div>
          <h2>${escapeHtml(cat)}</h2>
        </div>
        <div class="products-grid">${grid}</div>
      </section>`;
  }).join('');
}

function postCardHTML(p){
  const inner = `
    ${p.img ? `<img class="thumb" src="${p.img}" alt="${escapeHtml(p.title)}" onerror="this.style.display='none'">` : ''}
    <div class="body">
      <h3>${escapeHtml(p.title)}</h3>
      <p>${escapeHtml(p.content || '')}</p>
    </div>`;
  return p.link ? `<a class="product-card" href="${p.link}" target="_blank" rel="noopener">${inner}</a>` : `<div class="product-card">${inner}</div>`;
}

function renderPosts(posts){
  const grid = document.getElementById('postsGrid');
  if(!grid) return;
  const sorted = [...posts].sort((a,b) => (b.createdAt||0) - (a.createdAt||0));
  grid.innerHTML = sorted.length
    ? sorted.map(postCardHTML).join('')
    : `<div class="empty-note">لسه معندناش منشورات. تقدر تضيف من لوحة التحكم.</div>`;
}

/* =========================================================
   NODE FIELD BACKGROUND (signature ambient animation)
   ========================================================= */
function initNodeField(){
  const canvas = document.getElementById('nodeField');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, nodes = [];
  function resize(){
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);
  const COUNT = Math.min(70, Math.floor(window.innerWidth/22));
  for(let i=0;i<COUNT;i++){
    nodes.push({ x: Math.random()*w, y: Math.random()*h, vx:(Math.random()-0.5)*0.25, vy:(Math.random()-0.5)*0.25 });
  }
  function getVars(){
    const cs = getComputedStyle(document.documentElement);
    return { primary: cs.getPropertyValue('--primary').trim() || '#6C5CE7', secondary: cs.getPropertyValue('--secondary').trim() || '#00D9C0' };
  }
  function tick(){
    ctx.clearRect(0,0,w,h);
    const { primary, secondary } = getVars();
    for(const n of nodes){
      n.x += n.vx; n.y += n.vy;
      if(n.x<0||n.x>w) n.vx*=-1;
      if(n.y<0||n.y>h) n.vy*=-1;
    }
    for(let i=0;i<nodes.length;i++){
      for(let j=i+1;j<nodes.length;j++){
        const a = nodes[i], b = nodes[j];
        const dx=a.x-b.x, dy=a.y-b.y, dist = Math.sqrt(dx*dx+dy*dy);
        if(dist < 140){
          ctx.strokeStyle = primary;
          ctx.globalAlpha = (1 - dist/140) * 0.18;
          ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 0.7;
    for(const n of nodes){
      ctx.fillStyle = secondary;
      ctx.beginPath(); ctx.arc(n.x, n.y, 1.6, 0, Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  }
  tick();
}

/* =========================================================
   INIT
   ========================================================= */
(function init(){
  const yearEl = document.getElementById('year');
  if(yearEl) yearEl.textContent = new Date().getFullYear();

  initNodeField();
  applySettings(loadSettings());
  renderCategorySections(loadCategories(), loadProducts());
  renderPosts(loadPosts());

  // Keep the page in sync if the admin panel is edited in another tab
  window.addEventListener('storage', (e) => {
    if(e.key === 'vnsr_settings') applySettings(loadSettings());
    if(e.key === 'vnsr_categories' || e.key === 'vnsr_products'){
      renderCategorySections(loadCategories(), loadProducts());
    }
    if(e.key === 'vnsr_posts') renderPosts(loadPosts());
  });
})();
