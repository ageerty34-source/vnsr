function uid(){
  return 'v_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2,8);
}

function getConversations(){
  try{ return JSON.parse(localStorage.getItem('vnsr_conversations') || '[]'); }
  catch(e){ return []; }
}
function saveConversations(list){
  localStorage.setItem('vnsr_conversations', JSON.stringify(list));
}
function getMessages(convId){
  try{ return JSON.parse(localStorage.getItem('vnsr_chat_' + convId) || '[]'); }
  catch(e){ return []; }
}
function saveMessages(convId, msgs){
  localStorage.setItem('vnsr_chat_' + convId, JSON.stringify(msgs));
}

function upsertConversation(convId, name, lastMessage, unreadForAdmin){
  const list = getConversations();
  const idx = list.findIndex(c => c.id === convId);
  const entry = {
    id: convId,
    name: name,
    lastMessage: lastMessage,
    updatedAt: Date.now(),
    unreadForAdmin: unreadForAdmin
  };
  if(idx >= 0) list[idx] = entry; else list.push(entry);
  saveConversations(list);
}

let convId = localStorage.getItem('vnsr_visitor_id');
let visitorName = localStorage.getItem('vnsr_visitor_name');

const nameGate = document.getElementById('nameGate');
const chatWindow = document.getElementById('chatWindow');
const messagesEl = document.getElementById('messages');
const messageInput = document.getElementById('messageInput');

function timeLabel(ts){
  const d = new Date(ts);
  return d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute:'2-digit' });
}

function renderMessages(){
  const msgs = getMessages(convId);
  messagesEl.innerHTML = msgs.map(m => `
    <div class="msg ${m.sender}">
      ${escapeHtml(m.text)}
      <div class="meta">${timeLabel(m.time)}</div>
    </div>
  `).join('') || `<div class="msg system">ابدأ المحادثة وفريق VNSR هيرد عليك من لوحة التحكم.</div>`;
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function escapeHtml(str){
  const d = document.createElement('div');
  d.textContent = str || '';
  return d.innerHTML;
}

function startChat(){
  chatWindow.style.display = 'flex';
  nameGate.style.display = 'none';
  renderMessages();
  messageInput.focus();
}

document.getElementById('startChatBtn').addEventListener('click', () => {
  const name = document.getElementById('visitorNameInput').value.trim();
  if(!name) return;
  visitorName = name;
  convId = convId || uid();
  localStorage.setItem('vnsr_visitor_id', convId);
  localStorage.setItem('vnsr_visitor_name', visitorName);
  upsertConversation(convId, visitorName, 'بدأ المحادثة', true);
  startChat();
});

function sendMessage(){
  const text = messageInput.value.trim();
  if(!text) return;
  const msgs = getMessages(convId);
  msgs.push({ sender:'visitor', text, time: Date.now() });
  saveMessages(convId, msgs);
  upsertConversation(convId, visitorName, text, true);
  messageInput.value = '';
  renderMessages();
}

document.getElementById('sendBtn').addEventListener('click', sendMessage);
messageInput.addEventListener('keydown', (e) => {
  if(e.key === 'Enter') sendMessage();
});

/* Sync when the admin replies (cross-tab live update + polling fallback) */
window.addEventListener('storage', (e) => {
  if(e.key === 'vnsr_chat_' + convId) renderMessages();
});
setInterval(() => { if(chatWindow.style.display !== 'none') renderMessages(); }, 1500);

/* Init */
(function init(){
  if(convId && visitorName){
    startChat();
  }
})();
