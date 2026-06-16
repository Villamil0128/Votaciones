//Todo este codigo se debe reemplazar :)))
//Borrar los emojis porque se me olvido hacerlo
// Pagina no funcional, solo para mostrar el diseño y la experiencia de usuario. No tiene backend ni persistencia real. Todos los datos son simulados y se reinician al recargar la página. Las funciones de "Agregar" o "Crear" solo muestran un mensaje de que es una demo.

const mockData = {
  events: [
    { id: 1, title: 'Concurso de Inventos 2026', description: 'Crea el invento más útil para el colegio.', status: 'active', category: 'Ciencia', participantIds: [1,2,3,4], judgeIds: [1,2], criteriaIds: [1,2], totalVotes: 12 },
    { id: 2, title: 'Olimpiadas de Matemáticas', description: 'Resuelve los acertijos más rápidos.', status: 'upcoming', category: 'Lógica', participantIds: [5,6], judgeIds: [1], criteriaIds: [3], totalVotes: 0 },
    { id: 3, title: 'Feria de Arte', description: 'Pinturas y esculturas de los alumnos.', status: 'completed', category: 'Arte', participantIds: [7,8,9], judgeIds: [2], criteriaIds: [4,5], totalVotes: 8 }
  ],
  participants: [
    { id: 1, name: 'Los Científicos', eventId: 1, category: 'Inventos', avatar: '🔬' },
    { id: 2, name: 'Cerebritos', eventId: 1, category: 'Inventos', avatar: '🧠' },
    { id: 3, name: 'Robotix', eventId: 1, category: 'Robots', avatar: '🤖' },
    { id: 4, name: 'Estrellas', eventId: 1, category: 'Espacio', avatar: '⭐' },
    { id: 5, name: 'Matemágicos', eventId: 2, category: 'Lógica', avatar: '🔢' },
    { id: 6, name: 'Los Calculadores', eventId: 2, category: 'Lógica', avatar: '🧮' },
    { id: 7, name: 'Pinceles Mágicos', eventId: 3, category: 'Pintura', avatar: '🎨' },
    { id: 8, name: 'Colores Vivos', eventId: 3, category: 'Pintura', avatar: '🌈' },
    { id: 9, name: 'Arcilla Creativa', eventId: 3, category: 'Escultura', avatar: '🏺' }
  ],
  judges: [
    { id: 1, name: 'Profe Leo', avatar: '👨‍🏫', eventIds: [1,2] },
    { id: 2, name: 'Profe Marta', avatar: '👩‍🏫', eventIds: [1,3] }
  ],
  criteria: [
    { id: 1, name: 'Creatividad', weight: 50, eventId: 1 },
    { id: 2, name: 'Utilidad', weight: 50, eventId: 1 },
    { id: 3, name: 'Velocidad', weight: 100, eventId: 2 },
    { id: 4, name: 'Técnica', weight: 40, eventId: 3 },
    { id: 5, name: 'Originalidad', weight: 60, eventId: 3 }
  ],
  votes: [
    { judgeId: 2, eventId: 3, participantId: 7, scores: { 4: 9, 5: 10 } },
    { judgeId: 2, eventId: 3, participantId: 8, scores: { 4: 8, 5: 8 } },
    { judgeId: 2, eventId: 3, participantId: 9, scores: { 4: 7, 5: 9 } }
  ],
  activityLog: [
    { text: 'Equipo Robotix se inscribió', time: 'Hace 1 hora', icon: 'ri-robot-fill', color: 'var(--accent-blue)' },
    { text: 'Profe Marta evaluó a Pinceles Mágicos', time: 'Hace 2 horas', icon: 'ri-star-smile-fill', color: 'var(--accent-yellow)' },
    { text: 'Nuevo evento: Concurso de Inventos', time: 'Ayer', icon: 'ri-lightbulb-flash-fill', color: 'var(--accent-green)' }
  ]
};

const state = {
  currentRole: null,
  currentUser: { id: 1, name: 'Profe Leo', avatar: '👨‍🏫' }, // Default for demo
  selectedEventId: null,
  data: { ...mockData }
};

const App = {
  init() {
    this.setupListeners();
  },

  setupListeners() {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        this.navigate(e.currentTarget.dataset.view);
      });
    });

    document.getElementById('sidebar-toggle').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('collapsed');
    });

    document.getElementById('mobile-menu-btn').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('mobile-open');
    });

    document.getElementById('logout-btn').addEventListener('click', () => this.logout());

    document.querySelectorAll('.filter-tab').forEach(tab => {
      tab.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
        e.target.classList.add('active');
        this.renderEvents(e.target.dataset.filter);
      });
    });

    // Delegation for Voting
    document.getElementById('voting-interface').addEventListener('click', (e) => {
      const star = e.target.closest('.rating-star');
      if (star && !star.closest('.voting-criteria-list').hasAttribute('disabled')) {
        const rect = star.getBoundingClientRect();
        const isHalf = (e.clientX - rect.left) < (rect.width / 2);
        const baseValue = parseInt(star.dataset.value);
        const value = isHalf ? baseValue - 0.5 : baseValue;
        
        const cid = star.parentElement.dataset.criteria;
        const pid = star.parentElement.dataset.participant;
        this.setRating(pid, cid, value);
      }
    });

    // Event selectors
    document.getElementById('criteria-event-select')?.addEventListener('change', (e) => this.renderCriteria(parseInt(e.target.value)));
    document.getElementById('results-event-select')?.addEventListener('change', (e) => this.renderResults(parseInt(e.target.value)));

    // Presentation Mode
    document.getElementById('btn-presentation-mode').addEventListener('click', () => this.startPresentation());
    document.getElementById('close-presentation').addEventListener('click', () => {
      document.getElementById('presentation-view').classList.add('hidden');
    });

    // Demo buttons
    const demoButtons = ['btn-new-event', 'btn-add-participant', 'btn-add-judge', 'btn-add-criteria'];
    demoButtons.forEach(id => {
      const el = document.getElementById(id);
      if(el) el.addEventListener('click', () => this.showToast('Esta es una versión demo y no está disponible', 'info'));
    });
    
    document.querySelectorAll('.demo-feature').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        this.showToast('Esta es una versión demo y no está disponible', 'info');
      });
    });
    
    document.getElementById('notif-btn').addEventListener('click', () => this.showToast('¡No tienes notificaciones en la versión demo!', 'info'));
  },

  login(role) {
    state.currentRole = role;
    const isJurado = role === 'jurado';
    
    document.getElementById('sidebar-role').textContent = isJurado ? 'Público / Jurado' : 'Administrador';
    document.getElementById('sidebar-avatar').textContent = isJurado ? '👨‍🏫' : '⚙️';
    document.getElementById('sidebar-name').textContent = isJurado ? 'Profe Leo' : 'Admin';

    if (isJurado) {
      document.getElementById('nav-admin-section').classList.add('hidden');
    } else {
      document.getElementById('nav-admin-section').classList.remove('hidden');
    }

    document.getElementById('view-entry').classList.remove('active');
    document.getElementById('app-layout').classList.remove('hidden');
    
    this.navigate('dashboard');
    this.showToast('¡Bienvenido a Red de rincones!', 'success');
  },

  logout() {
    state.currentRole = null;
    document.getElementById('view-entry').classList.add('active');
    document.getElementById('app-layout').classList.add('hidden');
  },

  navigate(viewName) {
    document.querySelectorAll('.content-view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(v => v.classList.remove('active'));
    
    const viewEl = document.getElementById(`view-${viewName}`);
    if (viewEl) viewEl.classList.add('active');
    
    const navItem = document.querySelector(`.nav-item[data-view="${viewName}"]`);
    if (navItem) navItem.classList.add('active');
    
    document.getElementById('breadcrumb-text').textContent = navItem ? navItem.querySelector('span').textContent : viewName;
    document.getElementById('sidebar').classList.remove('mobile-open');

    switch (viewName) {
      case 'dashboard': this.renderDashboard(); break;
      case 'events': this.renderEvents('all'); break;
      case 'participants': this.renderParticipants(); break;
      case 'judges': this.renderJudges(); break;
      case 'criteria': this.initCriteria(); break;
      case 'voting': this.initVoting(); break;
      case 'results': this.initResults(); break;
    }
  },

  // --- DASHBOARD ---
  renderDashboard() {
    const grid = document.getElementById('stats-grid');
    grid.innerHTML = `
      <div class="stat-card card-bouncy">
        <div class="stat-icon primary"><i class="ri-calendar-event-fill"></i></div>
        <div class="stat-value">${state.data.events.length}</div>
        <div class="stat-label">Eventos</div>
      </div>
      <div class="stat-card card-bouncy">
        <div class="stat-icon success"><i class="ri-group-fill"></i></div>
        <div class="stat-value">${state.data.participants.length}</div>
        <div class="stat-label">Equipos</div>
      </div>
      <div class="stat-card card-bouncy">
        <div class="stat-icon accent"><i class="ri-thumb-up-fill"></i></div>
        <div class="stat-value">${state.data.votes.length}</div>
        <div class="stat-label">Votos</div>
      </div>
    `;

    document.getElementById('recent-events-list').innerHTML = state.data.events.slice(0,3).map(e => `
      <div style="padding: 10px; border-bottom: 2px solid var(--border); display: flex; justify-content: space-between;">
        <strong>${e.title}</strong>
        <span class="badge" style="background: var(--bg-secondary)">${e.category}</span>
      </div>
    `).join('');

    document.getElementById('activity-feed').innerHTML = state.data.activityLog.map(log => `
      <div style="padding: 10px; border-bottom: 2px solid var(--border); display: flex; align-items: center; gap: 10px;">
        <div style="color: ${log.color}; font-size: 1.5rem;"><i class="${log.icon}"></i></div>
        <div>
          <div style="font-weight: 700;">${log.text}</div>
          <div style="font-size: 0.8rem; color: var(--text-muted);">${log.time}</div>
        </div>
      </div>
    `).join('');
  },

  // --- EVENTS ---
  renderEvents(filter) {
    const grid = document.getElementById('events-grid');
    let evts = state.data.events;
    if (filter !== 'all') evts = evts.filter(e => e.status === filter);

    grid.innerHTML = evts.map(e => `
      <div class="event-card card-bouncy">
        <div class="event-card-banner bg-gray" style="display:flex; align-items:center; justify-content:center; font-size: 4rem; color: white;">
          ${e.category === 'Ciencia' ? '🔬' : e.category === 'Arte' ? '🎨' : '🧠'}
          <div class="event-card-status badge ${e.status === 'active' ? 'status-active' : e.status === 'upcoming' ? 'status-upcoming' : 'status-completed'}">
            ${e.status === 'active' ? 'En Vivo' : e.status === 'upcoming' ? 'Próximo' : 'Terminado'}
          </div>
        </div>
        <div class="event-card-body">
          <h3 class="event-card-title">${e.title}</h3>
          <p class="event-card-desc">${e.description}</p>
          <div class="event-card-meta">
            <span><i class="ri-group-fill"></i> ${e.participantIds.length} equipos</span>
          </div>
        </div>
      </div>
    `).join('');
  },

  // --- PARTICIPANTS & QR ---
  renderParticipants() {
    const tbody = document.getElementById('participants-tbody');
    tbody.innerHTML = state.data.participants.map(p => {
      const event = state.data.events.find(e => e.id === p.eventId);
      return `
      <tr>
        <td>
          <div style="display:flex; align-items:center; gap: 10px;">
            <div style="font-size: 1.5rem;">${p.avatar}</div>
            <strong>${p.name}</strong>
          </div>
        </td>
        <td>${event.title}</td>
        <td><span class="badge bg-gray">${p.category}</span></td>
        <td>
          <button class="btn-flat bg-gray qr-btn" onclick="App.showQR(${p.id}, '${p.name}')">
            <i class="ri-qr-code-line"></i> Ver QR
          </button>
        </td>
      </tr>
    `}).join('');
  },

  showQR(participantId, teamName) {
    document.getElementById('qr-team-name').textContent = teamName;
    // Generate actual QR using public API pointing to a mock voting URL for that team
    const votingUrl = encodeURIComponent(`https://github.com/Villamil0128`);
    document.getElementById('qr-image').src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${votingUrl}&color=8b5cf6`;
    document.getElementById('qr-modal-overlay').classList.add('active');
  },

  // --- JUDGES & CRITERIA ---
  renderJudges() {
    document.getElementById('judges-grid').innerHTML = state.data.judges.map(j => `
      <div class="judge-card card-bouncy">
        <div class="judge-avatar">${j.avatar}</div>
        <h3 style="font-weight: 800; font-size: 1.2rem;">${j.name}</h3>
        <p style="color: var(--text-secondary); margin-top: 10px;">Evalúa ${j.eventIds.length} eventos</p>
      </div>
    `).join('');
  },

  initCriteria() {
    const sel = document.getElementById('criteria-event-select');
    sel.innerHTML = state.data.events.map(e => `<option value="${e.id}">${e.title}</option>`).join('');
    if(state.data.events.length) this.renderCriteria(state.data.events[0].id);
  },

  renderCriteria(eventId) {
    const criteria = state.data.criteria.filter(c => c.eventId === eventId);
    document.getElementById('criteria-list-container').innerHTML = criteria.map(c => `
      <div class="criteria-card card-bouncy">
        <div class="criteria-info"><div class="criteria-name">${c.name}</div></div>
        <div class="criteria-weight"><div class="weight-value">${c.weight}%</div></div>
      </div>
    `).join('');
  },

  // --- VOTING ---
  initVoting() {
    const selector = document.getElementById('voting-event-selector');
    const inter = document.getElementById('voting-interface');
    const evts = state.data.events.filter(e => e.status === 'active');
    
    selector.innerHTML = evts.map(e => `
      <div class="card-bouncy" style="padding: 1.5rem; cursor: pointer; text-align: center;" onclick="App.renderVotingInterface(${e.id})">
        <h3 style="color: var(--primary); font-weight: 900; font-size: 1.2rem;">${e.title}</h3>
        <p>¡Toca para votar!</p>
      </div>
    `).join('');
    inter.innerHTML = '';
  },

  renderVotingInterface(eventId) {
    document.getElementById('voting-event-selector').innerHTML = `
      <button class="btn-flat bg-gray" onclick="App.initVoting()">Volver a eventos</button>
    `;
    const parts = state.data.participants.filter(p => p.eventId === eventId);
    const crits = state.data.criteria.filter(c => c.eventId === eventId);
    
    if(!window.voteTemp) window.voteTemp = {};

    document.getElementById('voting-interface').innerHTML = parts.map(p => {
      const isVoted = state.data.votes.some(v => v.eventId === eventId && v.participantId === p.id && v.judgeId === state.currentUser.id);
      
      return `
      <div class="voting-participant-card card-bouncy">
        <div class="voting-participant-header">
          <div style="font-size: 2rem;">${p.avatar}</div>
          <h3 style="font-weight: 900;">${p.name}</h3>
          ${isVoted ? '<span class="badge bg-green" style="margin-left:auto; color:white;">¡Votado!</span>' : ''}
        </div>
        <div class="voting-criteria-list" ${isVoted ? 'disabled style="opacity:0.5; pointer-events:none;"' : ''}>
          ${crits.map(c => `
            <div class="voting-criteria-row">
              <div class="criteria-row-header">
                <span>${c.name}</span>
                <span class="rating-numeric-value" id="val-${p.id}-${c.id}" style="color: var(--primary); font-weight: 800;">0.0</span>
              </div>
              <div class="rating-stars" data-criteria="${c.id}" data-participant="${p.id}">
                ${[1,2,3,4,5].map(val => `<span class="rating-star" data-value="${val}"><i class="ri-star-line"></i></span>`).join('')}
              </div>
            </div>
          `).join('')}
        </div>
        ${!isVoted ? `
          <button class="btn-flat btn-green" style="margin-top: 1.5rem; width: 100%;" onclick="App.confirmVote(${eventId}, ${p.id})">
            ¡Enviar Voto!
          </button>
        ` : ''}
      </div>
      `
    }).join('');
  },

  setRating(pid, cid, val) {
    if(!window.voteTemp[pid]) window.voteTemp[pid] = {};
    window.voteTemp[pid][cid] = val;
    const cont = document.querySelector(`.rating-stars[data-participant="${pid}"][data-criteria="${cid}"]`);
    cont.querySelectorAll('.rating-star').forEach((s, idx) => {
      const starVal = idx + 1;
      if (val >= starVal) {
        s.innerHTML = '<i class="ri-star-fill"></i>';
        s.classList.add('active');
      } else if (val === starVal - 0.5) {
        s.innerHTML = '<i class="ri-star-half-fill"></i>';
        s.classList.add('active');
      } else {
        s.innerHTML = '<i class="ri-star-line"></i>';
        s.classList.remove('active');
      }
    });
    const numericLabel = document.getElementById(`val-${pid}-${cid}`);
    if (numericLabel) numericLabel.textContent = val.toFixed(1);
  },

  confirmVote(eventId, pid) {
    const crits = state.data.criteria.filter(c => c.eventId === eventId);
    const votes = window.voteTemp[pid] || {};
    
    if(Object.keys(votes).length < crits.length) {
      return this.showToast('¡Debes dar estrellas en todos los criterios!', 'warning');
    }
    
    document.getElementById('vote-submit-btn').onclick = () => {
      state.data.votes.push({ judgeId: state.currentUser.id, eventId, participantId: pid, scores: votes });
      document.getElementById('vote-confirm-overlay').classList.remove('active');
      this.createConfetti();
      this.showToast('¡Voto enviado con éxito!', 'success');
      this.renderVotingInterface(eventId);
    };
    
    document.getElementById('vote-cancel-btn').onclick = () => this.closeModal('vote-confirm-overlay');
    document.getElementById('vote-confirm-overlay').classList.add('active');
  },

  // --- RESULTS & PRESENTATION ---
  initResults() {
    const sel = document.getElementById('results-event-select');
    sel.innerHTML = state.data.events.map(e => `<option value="${e.id}">${e.title}</option>`).join('');
    if(state.data.events.length) this.renderResults(state.data.events[0].id);
  },

  renderResults(eventId) {
    state.selectedEventId = eventId;
    const parts = state.data.participants.filter(p => p.eventId === eventId);
    const votes = state.data.votes.filter(v => v.eventId === eventId);
    
    // Simulate scoring: random or based on votes
    // For demo, we just assign a total score to rank them
    let results = parts.map(p => {
      const pvotes = votes.filter(v => v.participantId === p.id);
      let total = pvotes.length > 0 ? Object.values(pvotes[0].scores).reduce((a,b)=>a+b,0) : Math.random()*10;
      return { ...p, score: total };
    }).sort((a,b) => b.score - a.score);

    const top3 = results.slice(0, 3);
    
    if (top3.length === 0) {
      document.getElementById('results-container').innerHTML = '<p class="text-center">Aún no hay resultados.</p>';
      return;
    }

    // Notice we DO NOT render the points (score), only the avatar and name
    document.getElementById('results-container').innerHTML = `
      <div class="results-podium">
        ${top3[1] ? `
        <div class="podium-col pod-2">
          <div class="podium-avatar-mini">${top3[1].avatar}</div>
          <div class="podium-bar">2</div>
          <div class="pod-name">${top3[1].name}</div>
        </div>` : ''}
        
        <div class="podium-col pod-1">
          <i class="ri-vip-crown-fill" style="color: var(--accent-yellow); font-size: 2rem; margin-bottom: 5px;"></i>
          <div class="podium-avatar-mini" style="border-color: var(--accent-yellow);">${top3[0].avatar}</div>
          <div class="podium-bar">1</div>
          <div class="pod-name">${top3[0].name}</div>
        </div>
        
        ${top3[2] ? `
        <div class="podium-col pod-3">
          <div class="podium-avatar-mini">${top3[2].avatar}</div>
          <div class="podium-bar">3</div>
          <div class="pod-name">${top3[2].name}</div>
        </div>` : ''}
      </div>
      
      <div class="text-center" style="margin-top: 2rem;">
        <h3 style="color: var(--text-secondary);">¡Felicidades a los ganadores! 🎉</h3>
      </div>
    `;
  },

  startPresentation() {
    const eventId = state.selectedEventId;
    if(!eventId) return this.showToast('Selecciona un evento primero', 'warning');
    
    const event = state.data.events.find(e => e.id === eventId);
    document.getElementById('presentation-event-title').textContent = event.title;
    
    const parts = state.data.participants.filter(p => p.eventId === eventId);
    const votes = state.data.votes.filter(v => v.eventId === eventId);
    let results = parts.map(p => {
      const pvotes = votes.filter(v => v.participantId === p.id);
      let total = pvotes.length > 0 ? Object.values(pvotes[0].scores).reduce((a,b)=>a+b,0) : Math.random()*10;
      return { ...p, score: total };
    }).sort((a,b) => b.score - a.score).slice(0,3);

    const podiumHtml = `
      ${results[1] ? `
      <div class="pres-card pres-card-2" id="pres-2">
        <div class="pres-rank">2</div>
        <div class="pres-avatar">${results[1].avatar}</div>
        <div class="pres-name">${results[1].name}</div>
        <div class="pres-cat">${results[1].category}</div>
      </div>` : ''}
      
      <div class="pres-card pres-card-1" id="pres-1">
        <div class="pres-rank"><i class="ri-vip-crown-fill"></i></div>
        <div class="pres-avatar">${results[0].avatar}</div>
        <div class="pres-name">${results[0].name}</div>
        <div class="pres-cat">${results[0].category}</div>
      </div>
      
      ${results[2] ? `
      <div class="pres-card pres-card-3" id="pres-3">
        <div class="pres-rank">3</div>
        <div class="pres-avatar">${results[2].avatar}</div>
        <div class="pres-name">${results[2].name}</div>
        <div class="pres-cat">${results[2].category}</div>
      </div>` : ''}
    `;

    document.getElementById('presentation-podium').innerHTML = podiumHtml;
    document.getElementById('presentation-view').classList.remove('hidden');
    
    let step = 0;
    const btn = document.getElementById('presentation-next');
    btn.style.display = 'inline-flex';
    btn.onclick = () => {
      if(step === 0 && results[2]) {
        document.getElementById('pres-3').classList.add('revealed');
      } else if (step === 1 && results[1]) {
        document.getElementById('pres-2').classList.add('revealed');
      } else if (step === 2 || (!results[1] && !results[2])) {
        document.getElementById('pres-1').classList.add('revealed');
        this.createConfetti();
        btn.style.display = 'none';
      }
      step++;
    };
  },

  // --- UTILS ---
  closeModal(id) {
    document.getElementById(id).classList.remove('active');
  },
  
  showToast(msg, type='info') {
    const cont = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span>${msg}</span>`;
    cont.appendChild(toast);
    setTimeout(() => { toast.remove(); }, 3000);
  },

  createConfetti() {
    const colors = ['#fcd34d', '#4ade80', '#38bdf8', '#f472b6', '#fb923c'];
    for(let i=0; i<80; i++) {
      const c = document.createElement('div');
      c.className = 'confetti';
      c.style.left = Math.random()*100 + 'vw';
      c.style.backgroundColor = colors[Math.floor(Math.random()*colors.length)];
      c.style.animationDuration = (Math.random()*2 + 2) + 's';
      document.body.appendChild(c);
      setTimeout(()=>c.remove(), 5000);
    }
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
