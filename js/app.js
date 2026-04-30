// js/app.js
import { DB, saveDB, generateId } from './data.js';
import * as Models from './models.js';
import { logout } from './auth.js';
import { showToast } from './toast.js';

let currentUser = null;
let currentView = 'dashboard';
let currentCursoDetalheId = null;

export function init(user) {
    currentUser = user;
    
    // Set up navbar based on role
    setupNavbarForRole(currentUser);
    
    // Populate form selects
    populateSelects();

    // Set up initial view based on role
    if (currentUser.role === 'estudante') {
        switchView('catalogo');
    } else {
        switchView('dashboard');
    }
}

export function doLogout() {
    logout();
    window.location.href = 'login.html';
}

function setupNavbarForRole(user) {
    const avatar = document.getElementById('nav-avatar');
    const uName = document.getElementById('nav-username');
    
    avatar.textContent = user.nomeCompleto.charAt(0).toUpperCase();
    uName.textContent = user.nomeCompleto.split(' ')[0];
    
    if (user.role === 'admin') {
        avatar.style.backgroundColor = '#4361ee';
        document.getElementById('nav-item-dashboard').style.display = 'block';
        document.getElementById('nav-item-categorias').style.display = 'block';
        document.getElementById('nav-item-cursos').style.display = 'block';
        document.getElementById('nav-item-usuarios').style.display = 'block';
        document.getElementById('nav-item-financeiro').style.display = 'block';
        document.getElementById('nav-item-perfil').style.display = 'block';
        
        // Notifications badge
        const pending = (DB.notificacoes || []).filter(n => !n.lida && n.tipo === 'aprovar_instrutor');
        if (pending.length > 0) {
            document.getElementById('nav-item-notificacoes').style.display = 'block';
            document.getElementById('badge-notificacoes').style.display = 'block';
            document.getElementById('badge-notificacoes').textContent = pending.length;
        }

    } else if (user.role === 'instrutor') {
        avatar.style.backgroundColor = '#2dc653';
        avatar.style.color = '#000';
        document.getElementById('nav-item-dashboard').style.display = 'block';
        document.getElementById('nav-item-cursos').style.display = 'block';
        document.getElementById('nav-item-perfil').style.display = 'block';
    } else if (user.role === 'estudante') {
        avatar.style.backgroundColor = '#9d4edd';
        document.getElementById('nav-item-catalogo').style.display = 'block';
        document.getElementById('nav-item-meuscursos').style.display = 'block';
        document.getElementById('nav-item-perfil').style.display = 'block';
    }
}

export function switchView(viewId) {
    document.querySelectorAll('.view-section').forEach(sect => sect.classList.remove('active'));
    document.getElementById(`view-${viewId}`).classList.add('active');
    currentView = viewId;

    if (viewId === 'dashboard') {
        renderDashboard();
    } else if (viewId === 'catalogo') {
        renderCatalogo();
    } else if (viewId === 'categorias') {
        renderCategoriasETrilhas();
    } else if (viewId === 'cursos') {
        renderCursosList();
    } else if (viewId === 'usuarios') {
        renderUsuarios();
    } else if (viewId === 'financeiro') {
        renderFinanceiro();
    } else if (viewId === 'perfil') {
        renderPerfil();
    }
}

// ==============================
// Dashboard Rendering
// ==============================
function renderDashboard() {
    const container = document.getElementById('dash-metrics-container');
    const recentActivity = document.getElementById('last-courses-list');
    container.innerHTML = '';
    recentActivity.innerHTML = '';

    if (currentUser.role === 'admin') {
        renderAdminDashboard(container);
        renderAdminActivity(recentActivity);
    } else if (currentUser.role === 'instrutor') {
        renderInstrutorDashboard(container);
        renderInstrutorActivity(recentActivity);
    } else if (currentUser.role === 'estudante') {
        document.getElementById('dash-title').textContent = "Meus Cursos e Progresso";
        renderEstudanteDashboard(container);
        renderEstudanteActivity(recentActivity);
    }
}

function renderAdminDashboard(container) {
    container.innerHTML = `
        <div class="col-md-3"><div class="card card-hover p-4 stat-usuarios h-100"><h6 class="text-muted text-uppercase mb-2">Usuários</h6><p class="dashboard-stat">${DB.usuarios.length}</p><i class="bi bi-people-fill bg-icon"></i></div></div>
        <div class="col-md-3"><div class="card card-hover p-4 stat-cursos h-100"><h6 class="text-muted text-uppercase mb-2">Cursos Ativos</h6><p class="dashboard-stat">${DB.cursos.length}</p><i class="bi bi-play-btn-fill bg-icon"></i></div></div>
        <div class="col-md-3"><div class="card card-hover p-4 stat-matriculas h-100"><h6 class="text-muted text-uppercase mb-2">Matrículas</h6><p class="dashboard-stat">${DB.matriculas.length}</p><i class="bi bi-journal-check bg-icon"></i></div></div>
        <div class="col-md-3"><div class="card card-hover p-4 stat-assinaturas h-100"><h6 class="text-muted text-uppercase mb-2">Transações</h6><p class="dashboard-stat">${DB.pagamentos.length}</p><i class="bi bi-wallet2 bg-icon"></i></div></div>
    `;

    // Painel de aprovações
    const pending = (DB.notificacoes || []).filter(n => !n.lida && n.tipo === 'aprovar_instrutor');
    const painel = document.getElementById('painel-solicitacoes');
    const lista = document.getElementById('lista-solicitacoes');
    
    if (pending.length > 0) {
        painel.style.display = 'block';
        lista.innerHTML = pending.map(n => {
            const userPedindo = DB.usuarios.find(u => u.idUsuario === n.dadosExtra?.idUsuario);
            if(!userPedindo) return '';
            return `
            <div class="card p-3 mb-2 border-warning" id="notif-${n.idNotificacao}">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <strong>${userPedindo.nomeCompleto}</strong> (${userPedindo.email})<br>
                        <small class="text-muted">Bio: ${userPedindo.bio || 'Nenhuma'}</small>
                    </div>
                    <div>
                        <button class="btn btn-sm btn-success me-2" onclick="app.decisaoInstrutor(${userPedindo.idUsuario}, ${n.idNotificacao}, 'aprovar')"><i class="bi bi-check-lg"></i> Aprovar</button>
                        <button class="btn btn-sm btn-danger" onclick="app.decisaoInstrutor(${userPedindo.idUsuario}, ${n.idNotificacao}, 'recusar')"><i class="bi bi-x-lg"></i> Recusar</button>
                    </div>
                </div>
            </div>`;
        }).join('');
    } else {
        painel.style.display = 'none';
        lista.innerHTML = '';
    }
}

export function decisaoInstrutor(idUsuario, idNotificacao, action) {
    const user = DB.usuarios.find(u => u.idUsuario === idUsuario);
    const notif = DB.notificacoes.find(n => n.idNotificacao === idNotificacao);
    if (!user || !notif) return;

    if (action === 'aprovar') {
        user.status = 'ativo';
        showToast(`Instrutor ${user.nomeCompleto} aprovado!`, 'success');
    } else {
        user.status = 'inativo';
        showToast(`Solicitação recusada.`, 'info');
    }
    notif.lida = true;
    saveDB(DB);
    setupNavbarForRole(currentUser); // update badge
    renderDashboard();
}

function renderInstrutorDashboard(container) {
    const meusCursos = DB.cursos.filter(c => c.idInstrutor === currentUser.idUsuario);
    const matriculasNosMeusCursos = DB.matriculas.filter(m => meusCursos.some(c => c.idCurso === m.idCurso));
    container.innerHTML = `
        <div class="col-md-4"><div class="card card-hover p-4 stat-cursos h-100"><h6 class="text-muted text-uppercase mb-2">Meus Cursos</h6><p class="dashboard-stat">${meusCursos.length}</p><i class="bi bi-easel2 bg-icon text-success"></i></div></div>
        <div class="col-md-4"><div class="card card-hover p-4 stat-usuarios h-100"><h6 class="text-muted text-uppercase mb-2">Impacto (Alunos)</h6><p class="dashboard-stat">${matriculasNosMeusCursos.length}</p><i class="bi bi-people bg-icon text-primary"></i></div></div>
        <div class="col-md-4"><div class="card card-hover p-4 stat-matriculas h-100"><h6 class="text-muted text-uppercase mb-2">Módulos Criados</h6><p class="dashboard-stat">${DB.modulos.filter(m => meusCursos.some(c=>c.idCurso===m.idCurso)).length}</p><i class="bi bi-collection bg-icon text-warning"></i></div></div>
    `;
}

function renderEstudanteDashboard(container) {
    const matrics = DB.matriculas.filter(m => m.idUsuario === currentUser.idUsuario);
    const certs = DB.certificados.filter(c => c.idUsuario === currentUser.idUsuario);
    container.innerHTML = `
        <div class="col-md-4"><div class="card card-hover p-4 stat-cursos h-100"><h6 class="text-muted text-uppercase mb-2">Cursos Matriculados</h6><p class="dashboard-stat">${matrics.length}</p><i class="bi bi-journal-bookmark bg-icon"></i></div></div>
        <div class="col-md-4"><div class="card card-hover p-4 stat-matriculas h-100"><h6 class="text-muted text-uppercase mb-2">Certificados</h6><p class="dashboard-stat text-warning">${certs.length}</p><i class="bi bi-trophy bg-icon text-warning"></i></div></div>
    `;
}

function renderAdminActivity(recentActivity) {
    recentActivity.innerHTML = DB.cursos.slice(-3).reverse().map(c => 
        `<li class="list-group-item bg-transparent text-white px-0 border-secondary"><i class="bi bi-plus-circle text-success me-2"></i>Curso Adicionado: <strong>${c.titulo}</strong></li>`
    ).join('') || '<p class="text-muted">Nada por enquanto.</p>';
}

function renderInstrutorActivity(recentActivity) {
    const meusCursos = DB.cursos.filter(c => c.idInstrutor === currentUser.idUsuario);
    recentActivity.innerHTML = meusCursos.slice(-3).reverse().map(c => 
        `<li class="list-group-item bg-transparent text-white px-0 border-secondary"><i class="bi bi-easel me-2 text-primary"></i>${c.titulo}</li>`
    ).join('') || '<p class="text-muted">Nenhum curso ainda.</p>';
}

function renderEstudanteActivity(recentActivity) {
    const matrics = DB.matriculas.filter(m => m.idUsuario === currentUser.idUsuario);
    if(matrics.length === 0) {
        recentActivity.innerHTML = '<p class="text-muted">Você ainda não está matriculado em nenhum curso. Visite o catálogo!</p>';
        return;
    }
    recentActivity.innerHTML = matrics.map(m => {
        const c = DB.cursos.find(curso => curso.idCurso === m.idCurso);
        return `<li class="list-group-item bg-transparent text-white px-0 border-secondary d-flex justify-content-between align-items-center">
            <span><i class="bi bi-play-circle text-primary me-2"></i>${c.titulo}</span>
            <button class="btn btn-sm btn-outline-success" onclick="app.viewCursoDetalhe(${c.idCurso})">Continuar</button>
        </li>`;
    }).join('');
}

// ==============================
// Catálogo (Estudante)
// ==============================
export function renderCatalogo() {
    const container = document.getElementById('catalogo-list-container');
    const term = document.getElementById('filtro-busca').value.toLowerCase();
    const catFiltro = document.getElementById('filtro-categoria').value;
    const nilFiltro = document.getElementById('filtro-nivel').value;

    let filtrados = DB.cursos.filter(c => {
        const matchTitle = c.titulo.toLowerCase().includes(term);
        const matchCat = catFiltro ? c.idCategoria == catFiltro : true;
        const matchNil = nilFiltro ? c.nivel === nilFiltro : true;
        return matchTitle && matchCat && matchNil;
    });

    if (filtrados.length === 0) {
        container.innerHTML = `<div class="col-12 text-center text-muted p-5"><i class="bi bi-search display-1 mb-3"></i><p>Nenhum curso encontrado.</p></div>`;
        return;
    }
    
    // Group trilhas visually if no filters applied
    let trilhasHtml = '';
    if (!term && !catFiltro && !nilFiltro && DB.trilhas && DB.trilhas.length > 0) {
        trilhasHtml = DB.trilhas.map(t => {
            const curNaTrilha = filtrados.filter(c => c.idCategoria == t.idCategoria);
            if(curNaTrilha.length === 0) return '';
            return `<div class="col-12 mb-2 mt-4"><h4 class="text-primary"><i class="bi bi-signpost-split me-2"></i>Trilha: ${t.titulo}</h4><p class="text-muted small mb-3">${t.descricao}</p></div>` + 
            curNaTrilha.map(c => renderCardCursoHtml(c)).join('');
        }).join('');
        
        // Cursos avulsos
        const cursosComTrilhaIds = DB.trilhas.map(t => t.idCategoria);
        const avulsos = filtrados.filter(c => !cursosComTrilhaIds.includes(c.idCategoria));
        
        if (avulsos.length > 0) {
            trilhasHtml += `<div class="col-12 mb-2 mt-4"><h4 class="text-info"><i class="bi bi-journal-code me-2"></i>Outros Cursos</h4></div>` + avulsos.map(c => renderCardCursoHtml(c)).join('');
        }
        
        container.innerHTML = trilhasHtml;
    } else {
        container.innerHTML = filtrados.map(c => renderCardCursoHtml(c)).join('');
    }
}

function renderCardCursoHtml(c) {
    const inst = DB.usuarios.find(u => u.idUsuario === c.idInstrutor);
    const matriculado = DB.matriculas.find(m => m.idCurso === c.idCurso && m.idUsuario === currentUser.idUsuario);
    
    let thumb = c.thumbnailUrl ? `<img src="${c.thumbnailUrl}" class="card-curso-thumb" alt="Thumbnail">` 
                              : `<div class="card-curso-thumb-placeholder"><i class="bi bi-image"></i></div>`;
    
    let badgeClass = c.nivel === 'Iniciante' ? 'bg-success' : (c.nivel === 'Intermediário' ? 'bg-warning text-dark' : 'bg-danger');
    let isPago = c.preco > 0;
    
    return `
    <div class="col-md-4 mb-4">
        <div class="card card-curso bg-dark h-100 border-secondary p-0">
            ${thumb}
            <div class="p-3 d-flex flex-column" style="flex:1">
                <div class="mb-2">
                    <span class="badge ${badgeClass} badge-nivel">${c.nivel}</span>
                    <span class="badge bg-dark border border-secondary text-info">${c.codigoCurso || ''}</span>
                    ${isPago ? `<span class="badge bg-success float-end border border-success">R$ ${c.preco.toFixed(2)}</span>` : `<span class="badge bg-primary float-end">Gratuito</span>`}
                </div>
                <h5 class="card-title line-clamp-2">${c.titulo}</h5>
                <p class="small text-muted line-clamp-2 mb-3">${c.descricao}</p>
                <div class="mt-auto d-flex justify-content-between align-items-center">
                    <small class="text-muted"><i class="bi bi-person-circle me-1"></i>${inst ? inst.nomeCompleto.split(' ')[0] : 'Prof'}</small>
                    ${matriculado 
                        ? `<button class="btn btn-sm btn-success" onclick="app.viewCursoDetalhe(${c.idCurso})"><i class="bi bi-play-fill"></i> Continuar</button>`
                        : `<button class="btn btn-sm btn-outline-primary" onclick="app.viewCursoDetalhe(${c.idCurso})">Detalhes</button>`
                    }
                </div>
            </div>
        </div>
    </div>`;
}


// ==============================
// Curso Detalhe Render
// ==============================
export function viewCursoDetalhe(idCurso) {
    currentCursoDetalheId = parseInt(idCurso);
    document.querySelectorAll('.view-section').forEach(sect => sect.classList.remove('active'));
    document.getElementById('view-curso-detalhe').classList.add('active');

    const curso = DB.cursos.find(c => c.idCurso === currentCursoDetalheId);
    const instrutor = DB.usuarios.find(u => u.idUsuario === curso.idInstrutor);
    const modulos = DB.modulos.filter(m => m.idCurso === currentCursoDetalheId).sort((a,b)=>a.ordem - b.ordem);

    const matriculado = DB.matriculas.find(m => m.idCurso === currentCursoDetalheId && m.idUsuario === currentUser.idUsuario);
    const isOwnerOrAdmin = currentUser.role === 'admin' || (currentUser.role === 'instrutor' && curso.idInstrutor === currentUser.idUsuario);

    document.getElementById('btn-add-modulo').style.display = isOwnerOrAdmin ? 'inline-block' : 'none';

    // Check progress
    let progressoTotal = 0;
    if (matriculado) {
        const todasAulas = DB.aulas.filter(a => modulos.some(m => m.idModulo === a.idModulo));
        if(todasAulas.length > 0) {
            const aulasConcluidas = DB.progresso.filter(p => p.idUsuario === currentUser.idUsuario && p.status === 'concluida' && todasAulas.some(a=>a.idAula === p.idAula)).length;
            progressoTotal = Math.round((aulasConcluidas / todasAulas.length) * 100);
        }
    }

    // Hero
    let badgeClass = curso.nivel === 'Iniciante' ? 'bg-success' : (curso.nivel === 'Intermediário' ? 'bg-warning text-dark' : 'bg-danger');
    let matriculaHtml = '';
    let precoFormatado = curso.preco ? curso.preco.toFixed(2) : '0.00';
    let isPago = curso.preco > 0;
    
    if (isOwnerOrAdmin) {
        matriculaHtml = `<span class="badge bg-secondary p-2 mt-2">Visão de Autor</span>`;
    } else if (matriculado) {
        matriculaHtml = `
            <div class="mt-3">
                <p class="mb-1 small text-success fw-bold">Você está matriculado</p>
                <div class="progress mb-2"><div class="progress-bar progress-bar-striped" style="width: ${progressoTotal}%"></div></div>
                <small>${progressoTotal}% Concluído</small>
                ${progressoTotal === 100 ? `<button class="btn btn-sm btn-outline-warning mt-2 w-100" onclick="app.emitirCertificado(${curso.idCurso})"><i class="bi bi-trophy-fill"></i> Gerar Certificado</button>` : ''}
            </div>
        `;
    } else {
        if (isPago) {
            matriculaHtml = `<button class="btn btn-success btn-lg fw-bold mt-3 w-100" onclick="app.abrirCheckoutCurso(${curso.idCurso})"><i class="bi bi-cart"></i> Comprar (R$ ${precoFormatado})</button>`;
        } else {
            matriculaHtml = `<button class="btn btn-primary btn-lg fw-bold mt-3 w-100" onclick="app.handleMatriculaPropria(${curso.idCurso})">Matricular-se Grátis</button>`;
        }
    }

    document.getElementById('curso-hero-container').innerHTML = `
        <div class="card p-4 bg-dark border-secondary" style="backdrop-filter: blur(10px); background: rgba(30, 30, 30, 0.8) !important;">
            <div class="row">
                <div class="col-md-4 text-center text-md-start">
                    ${curso.thumbnailUrl ? `<img src="${curso.thumbnailUrl}" class="img-fluid rounded border border-secondary" style="max-height:220px; object-fit:cover;">` : '<div class="card-curso-thumb-placeholder rounded h-100 w-100"><i class="bi bi-image"></i></div>'}
                </div>
                <div class="col-md-8 d-flex flex-column justify-content-between">
                    <div>
                        <div class="d-flex align-items-center gap-2 mb-2">
                            <span class="badge ${badgeClass}">${curso.nivel}</span>
                            <span class="badge bg-dark border border-secondary text-info">${curso.codigoCurso || 'S/ COD'}</span>
                            ${(curso.tags||[]).map(t => `<span class="badge bg-secondary">#${t}</span>`).join('')}
                        </div>
                        <h2 class="fw-bold mb-2">${curso.titulo}</h2>
                        <p class="text-muted"><i class="bi bi-person-circle me-1"></i> ${instrutor?.nomeCompleto || 'Desconhecido'} &bull; <i class="bi bi-clock"></i> ${curso.totalHoras}h &bull; <i class="bi bi-file-earmark-play"></i> ${curso.totalAulas} aulas</p>
                        <p class="lead" style="font-size:1.1rem; line-height: 1.6">${curso.descricaoCompleta || curso.descricao}</p>
                    </div>
                    <div>
                        ${matriculaHtml}
                    </div>
                </div>
            </div>
        </div>
    `;

    // Instrutor Tab
    document.getElementById('instrutor-detalhe-container').innerHTML = `
        <div class="d-flex align-items-center mb-3">
            <div class="avatar-circle avatar-lg me-3 d-flex align-items-center justify-content-center bg-success text-dark">${instrutor?.nomeCompleto.charAt(0)}</div>
            <div>
                <h4 class="mb-0">${instrutor?.nomeCompleto}</h4>
                <p class="text-muted mb-0">${instrutor?.email}</p>
            </div>
        </div>
        <p>${instrutor?.bio || 'O instrutor ainda não adicionou uma biografia.'}</p>
    `;

    renderModulosAcordeao(modulos, isOwnerOrAdmin, matriculado);
}

function renderModulosAcordeao(modulos, isOwnerOrAdmin, matriculado) {
    const acc = document.getElementById('modulos-accordion');
    
    if (modulos.length === 0) {
        acc.innerHTML = `<p class="text-muted p-3">Nenhum módulo cadastrado neste curso.</p>`;
        return;
    }

    acc.innerHTML = modulos.map((m, idx) => {
        const aulas = DB.aulas.filter(a => a.idModulo === m.idModulo).sort((a,b)=>a.ordem - b.ordem);
        
        let aulasHtml = aulas.length === 0 ? '<li class="list-group-item bg-transparent text-muted px-0">Sem aulas ainda.</li>' : aulas.map(a => {
            const hasProgresso = DB.progresso.find(p => p.idAula === a.idAula && p.idUsuario === currentUser.idUsuario && p.status === 'concluida');
            const chckBoxHtml = matriculado && !isOwnerOrAdmin 
                ? `<input class="form-check-input me-3 mt-0" type="checkbox" ${hasProgresso?'checked':''} onchange="app.toggleProgresso(${a.idAula}, this)">` 
                : `<i class="bi ${a.tipoConteudo === 'Vídeo' ? 'bi-play-circle text-primary' : 'bi-file-text text-warning'} me-3 fs-5"></i>`;
            
            return `
            <li class="list-group-item bg-transparent text-white px-0 d-flex justify-content-between align-items-center border-secondary">
                <div class="d-flex align-items-center">
                    ${chckBoxHtml}
                    <div>
                        <span class="mb-0 fw-bold">${a.titulo}</span>
                        ${a.descricao ? `<br><small class="text-muted">${a.descricao}</small>` : ''}
                    </div>
                </div>
                <span class="badge bg-secondary">${a.duracaoMinutos} min</span>
            </li>`;
        }).join('');

        const headerId = `heading-${m.idModulo}`;
        const collapseId = `collapse-${m.idModulo}`;

        return `
        <div class="accordion-item mb-2 rounded border border-secondary overflow-hidden">
            <h2 class="accordion-header" id="${headerId}">
                <button class="accordion-button ${idx!==0?'collapsed':''} fw-bold" type="button" data-bs-toggle="collapse" data-bs-target="#${collapseId}">
                    Módulo ${m.ordem}: ${m.titulo} <span class="badge bg-secondary ms-2 fw-normal">${aulas.length} aulas</span>
                </button>
            </h2>
            <div id="${collapseId}" class="accordion-collapse collapse ${idx===0?'show':''}" aria-labelledby="${headerId}" data-bs-parent="#modulos-accordion">
                <div class="accordion-body bg-dark">
                    ${m.descricao ? `<p class="small text-muted mb-3">${m.descricao}</p>` : ''}
                    <ul class="list-group list-group-flush border-top border-secondary">
                        ${aulasHtml}
                    </ul>
                    ${isOwnerOrAdmin ? `<button class="btn btn-sm btn-outline-primary mt-3" onclick="app.novaAula(${m.idModulo})"><i class="bi bi-plus"></i> Adicionar Aula</button>` : ''}
                </div>
            </div>
        </div>`;
    }).join('');
}


// ==============================
// Outras Tabs & Actions (Admin/Instrutor)
// ==============================
export function novaAula(idModulo) {
    document.getElementById('aula-modulo-id').value = idModulo;
    openModal('modalNovaAula');
}

export function handleMatriculaPropria(idCurso) {
    const cursoObj = DB.cursos.find(c => c.idCurso === idCurso);
    const existing = DB.matriculas.find(m => m.idUsuario === currentUser.idUsuario && m.idCurso === idCurso);
    if(existing) return;

    DB.matriculas.push(new Models.Matricula(generateId('matriculas'), currentUser.idUsuario, idCurso, new Date().toISOString()));
    saveDB(DB);
    showToast(`Matriculado em ${cursoObj.titulo}!`, 'success');
    viewCursoDetalhe(idCurso); // refresh
}

export function toggleProgresso(idAula, checkboxEl) {
    let p = DB.progresso.find(x => x.idAula === idAula && x.idUsuario === currentUser.idUsuario);
    if(checkboxEl.checked) {
        if(!p) {
            DB.progresso.push(new Models.ProgressoAula(currentUser.idUsuario, idAula, new Date().toISOString(), 'concluida'));
        } else {
            p.status = 'concluida';
        }
    } else {
        if(p) { p.status = 'pendente'; p.dataConclusao = null; }
    }
    saveDB(DB);
    showToast(checkboxEl.checked ? 'Aula marcada como concluída!' : 'Progresso desfeito.', 'success');
    // Refresh to check for 100%
    setTimeout(() => viewCursoDetalhe(currentCursoDetalheId), 500);
}

export function emitirCertificado(idCurso) {
    const isEmmitted = DB.certificados.find(c => c.idCurso === idCurso && c.idUsuario === currentUser.idUsuario);
    if (isEmmitted) {
        showToast('Você já emitiu o certificado para este curso!', 'info');
        abrirCertificado(idCurso);
        return;
    }
    const code = 'CERT-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    DB.certificados.push(new Models.Certificado(generateId('certificados'), currentUser.idUsuario, idCurso, null, code, new Date().toISOString()));
    saveDB(DB);
    showToast('Certificado emitido com sucesso! Parabéns!', 'certificate');
    abrirCertificado(idCurso);
    setTimeout(() => viewCursoDetalhe(currentCursoDetalheId), 500);
}

// ------------------------------
// Edição e Checkout
// ------------------------------

export function deleteUser(id) {
    if(!confirm("Tem certeza que deseja remover este usuário? Esta ação é irreversível.")) return;
    DB.usuarios = DB.usuarios.filter(u => u.idUsuario !== id);
    saveDB(DB);
    showToast("Usuário removido com sucesso.", "success");
    renderUsuarios();
}

export function abrirEdicaoCurso(idCurso) {
    const curso = DB.cursos.find(c => c.idCurso === idCurso);
    if (!curso) return;
    
    document.getElementById('edit-curso-id').value = curso.idCurso;
    document.getElementById('edit-curso-titulo').value = curso.titulo;
    document.getElementById('edit-curso-nivel').value = curso.nivel;
    document.getElementById('edit-curso-categoria').value = curso.idCategoria;
    document.getElementById('edit-curso-thumb').value = curso.thumbnailUrl || '';
    document.getElementById('edit-curso-tags').value = (curso.tags || []).join(', ');
    document.getElementById('edit-curso-preco').value = curso.preco || 0;
    document.getElementById('edit-curso-codigo').value = curso.codigoCurso || '';
    document.getElementById('edit-curso-desc').value = curso.descricao;
    document.getElementById('edit-curso-desc-full').value = curso.descricaoCompleta || '';
    
    openModal('modalEditarCurso');
}

export function salvarEdicaoCurso(e) {
    e.preventDefault();
    const id = parseInt(document.getElementById('edit-curso-id').value);
    const curso = DB.cursos.find(c => c.idCurso === id);
    
    curso.titulo = document.getElementById('edit-curso-titulo').value;
    curso.nivel = document.getElementById('edit-curso-nivel').value;
    curso.idCategoria = parseInt(document.getElementById('edit-curso-categoria').value);
    curso.thumbnailUrl = document.getElementById('edit-curso-thumb').value;
    curso.tags = document.getElementById('edit-curso-tags').value.split(',').map(s=>s.trim()).filter(s=>s);
    curso.preco = parseFloat(document.getElementById('edit-curso-preco').value) || 0;
    curso.codigoCurso = document.getElementById('edit-curso-codigo').value;
    curso.descricao = document.getElementById('edit-curso-desc').value;
    curso.descricaoCompleta = document.getElementById('edit-curso-desc-full').value;
    
    saveDB(DB);
    closeModal('modalEditarCurso');
    showToast('Curso atualizado com sucesso!', 'success');
    renderCursosList();
}

export function abrirCheckoutCurso(idCurso) {
    const curso = DB.cursos.find(c => c.idCurso === idCurso);
    document.getElementById('compra-curso-id').value = curso.idCurso;
    document.getElementById('compra-curso-titulo').textContent = curso.titulo;
    document.getElementById('compra-curso-codigo').textContent = curso.codigoCurso || 'Sem Código';
    document.getElementById('compra-curso-preco').textContent = (curso.preco || 0).toFixed(2);
    
    openModal('modalCheckoutCurso');
}

export function processarCompraCurso(e) {
    e.preventDefault();
    const idCurso = parseInt(document.getElementById('compra-curso-id').value);
    const curso = DB.cursos.find(c => c.idCurso === idCurso);
    const metodo = document.getElementById('compra-curso-metodo').value;
    
    // Registrar Pagamento Avulso (Sem Assinatura)
    DB.pagamentos.push(new Models.Pagamento(
        generateId('pagamentos'), 
        null, // null idAssinatura
        curso.preco, 
        new Date().toISOString(), 
        metodo, 
        'CURSO-'+Math.random().toString(16).substr(2,8).toUpperCase()
    ));
    
    // Efetivar Matrícula
    DB.matriculas.push(new Models.Matricula(generateId('matriculas'), currentUser.idUsuario, idCurso, new Date().toISOString()));
    saveDB(DB);
    
    closeModal('modalCheckoutCurso');
    showToast(`Pagamento aprovado! Você agora tem acesso ao curso.`, 'success');
    viewCursoDetalhe(idCurso);
}

export function abrirCertificado(idCurso) {
    const cert = DB.certificados.find(c => c.idCurso === idCurso && c.idUsuario === currentUser.idUsuario);
    if (!cert) return;
    const curso = DB.cursos.find(c => c.idCurso === idCurso);
    
    document.getElementById('cert-aluno').textContent = currentUser.nomeCompleto;
    document.getElementById('cert-curso').textContent = curso.titulo;
    document.getElementById('cert-codigo').textContent = curso.codigoCurso || 'N/A';
    document.getElementById('cert-horas').textContent = curso.totalHoras;
    document.getElementById('cert-data').textContent = new Date(cert.dataEmissao).toLocaleDateString();
    document.getElementById('cert-hash').textContent = cert.codigoVerificacao;
    
    openModal('modalVerCertificado');
}

// ------------------------------
// Forms e Modais Genericos
// ------------------------------
export function openModal(id) {
    const m = new bootstrap.Modal(document.getElementById(id));
    m.show();
}

export function closeModal(id) {
    const el = document.getElementById(id);
    if(!el) return;
    const inst = bootstrap.Modal.getInstance(el) || new bootstrap.Modal(el);
    if(inst) inst.hide();
    const form = el.querySelector('form');
    if(form) form.reset();
}

export function goBack() {
    if(currentUser.role === 'estudante') switchView('catalogo');
    else if(currentUser.role === 'admin') switchView('cursos');
    else switchView('dashboard'); // instrutor
}

export function handleFormSubmit(e, type) {
    e.preventDefault();
    try {
        if (type === 'categoria') {
            DB.categorias.push(new Models.Categoria(generateId('categorias'), document.getElementById('cat-nome').value, document.getElementById('cat-desc').value));
            showToast('Categoria salva.', 'success');
            renderCategoriasETrilhas();
            populateSelects();
            closeModal('modalNovaCategoria');
        } else if (type === 'trilha') {
            DB.trilhas.push(new Models.Trilha(generateId('trilhas'), document.getElementById('trilha-titulo').value, document.getElementById('trilha-desc').value, document.getElementById('trilha-categoria').value));
            showToast('Trilha salva.', 'success');
            renderCategoriasETrilhas();
            closeModal('modalNovaTrilha');
        } else if (type === 'curso') {
            const tags = document.getElementById('curso-tags').value.split(',').map(s=>s.trim()).filter(s=>s);
            DB.cursos.push(new Models.Curso(
                generateId('cursos'),
                document.getElementById('curso-titulo').value,
                document.getElementById('curso-desc').value,
                parseInt(document.getElementById('curso-instrutor').value),
                parseInt(document.getElementById('curso-categoria').value),
                document.getElementById('curso-nivel').value,
                new Date().toISOString(),
                0, 0,
                document.getElementById('curso-desc-full').value,
                document.getElementById('curso-thumb').value,
                tags,
                parseFloat(document.getElementById('curso-preco').value) || 0,
                document.getElementById('curso-codigo').value
            ));
            showToast('Curso Criado!', 'success');
            renderCursosList();
            closeModal('modalNovoCurso');
        } else if (type === 'modulo') {
            DB.modulos.push(new Models.Modulo(
                generateId('modulos'), currentCursoDetalheId,
                document.getElementById('modulo-titulo').value,
                parseInt(document.getElementById('modulo-ordem').value),
                document.getElementById('modulo-desc').value
            ));
            showToast('Módulo adicionado.', 'success');
            viewCursoDetalhe(currentCursoDetalheId);
            closeModal('modalNovoModulo');
        } else if (type === 'aula') {
            DB.aulas.push(new Models.Aula(
                generateId('aulas'), parseInt(document.getElementById('aula-modulo-id').value),
                document.getElementById('aula-titulo').value,
                document.getElementById('aula-tipo').value,
                document.getElementById('aula-url').value,
                parseInt(document.getElementById('aula-duracao').value),
                parseInt(document.getElementById('aula-ordem').value),
                document.getElementById('aula-desc').value
            ));
            showToast('Aula cadastrada.', 'success');
            viewCursoDetalhe(currentCursoDetalheId);
            closeModal('modalNovaAula');
        } else if (type === 'usuario') {
            const email = document.getElementById('admin-user-email').value;
            if(DB.usuarios.find(u => u.email === email)) throw new Error('Email já em uso.');
            DB.usuarios.push(new Models.Usuario(
                generateId('usuarios'),
                document.getElementById('admin-user-nome').value,
                email, document.getElementById('admin-user-senha').value,
                new Date().toISOString(),
                document.getElementById('admin-user-role').value,
                'ativo'
            ));
            showToast('Usuário cadastrado com sucesso.', 'success');
            renderUsuarios();
            closeModal('modalNovoUsuario');
        } else if (type === 'matricula') {
            DB.matriculas.push(new Models.Matricula(
                generateId('matriculas'),
                parseInt(document.getElementById('matricula-estudante').value),
                parseInt(document.getElementById('matricula-curso').value),
                new Date().toISOString()
            ));
            showToast('Matrícula manual efetuada.', 'success');
            renderUsuarios();
            closeModal('modalNovaMatricula');
        } else if (type === 'checkout') {
            // Plan Checkout
            const jaAssinante = DB.assinaturas.find(a => a.idUsuario === currentUser.idUsuario && new Date(a.dataFim) > new Date());
            if (jaAssinante) {
                showToast('Você já possui uma assinatura ativa na plataforma.', 'warning');
                return; // Do not save or close modal yet
            }

            const pid = parseInt(document.getElementById('checkout-plano').value);
            const plano = DB.planos.find(p=>p.idPlano === pid);
            
            const dataAtual = new Date();
            const dataFim = new Date(dataAtual);
            dataFim.setMonth(dataFim.getMonth() + plano.duracaoMeses);
            
            const aid = generateId('assinaturas');
            DB.assinaturas.push(new Models.Assinatura(aid, currentUser.idUsuario, pid, dataAtual.toISOString(), dataFim.toISOString()));
            
            DB.pagamentos.push(new Models.Pagamento(
                generateId('pagamentos'), aid, plano.preco, 
                dataAtual.toISOString(), document.getElementById('checkout-metodo').value, 
                'TRANS-'+Math.random().toString(16).substr(2,8).toUpperCase()
            ));

            // Liberar matrículas para todos os cursos ativos
            let novasMatriculas = 0;
            DB.cursos.forEach(c => {
                const jaMatriculado = DB.matriculas.find(m => m.idCurso === c.idCurso && m.idUsuario === currentUser.idUsuario);
                if(!jaMatriculado) {
                    DB.matriculas.push(new Models.Matricula(generateId('matriculas'), currentUser.idUsuario, c.idCurso, dataAtual.toISOString()));
                    novasMatriculas++;
                }
            });

            showToast(`Assinatura processada! Acesso a ${novasMatriculas} cursos ativado.`, 'success');
            renderFinanceiro();
            closeModal('modalComprarPlano');
        }
        
        saveDB(DB);
    } catch (err) {
        showToast(err.message, 'error');
    }
}

// ------------------------------
// Legacy / Admin Renders (Adaptados)
// ------------------------------

function renderCategoriasETrilhas() {
    document.getElementById('table-body-categorias').innerHTML = DB.categorias.map(c => `<tr><td>${c.idCategoria}</td><td>${c.nome}</td><td>N/A</td></tr>`).join('');
    document.getElementById('table-body-trilhas').innerHTML = DB.trilhas.map(t => {
        const cat = DB.categorias.find(c => c.idCategoria == t.idCategoria);
        return `<tr><td>${t.idTrilha}</td><td>${t.titulo}</td><td><span class="badge bg-secondary">${cat?cat.nome:''}</span></td></tr>`;
    }).join('');
}

function renderCursosList() {
    const container = document.getElementById('cursos-list-container');
    const myViewOnly = currentUser.role === 'instrutor';
    const list = myViewOnly ? DB.cursos.filter(c => c.idInstrutor === currentUser.idUsuario) : DB.cursos;

    container.innerHTML = list.map(c => {
        let badgeClass = c.nivel === 'Iniciante' ? 'bg-success' : (c.nivel === 'Intermediário' ? 'bg-warning text-dark' : 'bg-danger');
        let thumb = c.thumbnailUrl ? `<img src="${c.thumbnailUrl}" class="card-curso-thumb" alt="Thumbnail">` : `<div class="card-curso-thumb-placeholder rounded-top"><i class="bi bi-image"></i></div>`;
        return `
        <div class="col-md-4 mb-4">
            <div class="card card-curso bg-dark h-100 border-secondary p-0">
                ${thumb}
                <div class="p-3 d-flex flex-column" style="flex:1">
                    <div class="mb-2">
                        <span class="badge ${badgeClass} badge-nivel">${c.nivel}</span>
                        <span class="badge bg-dark border border-secondary text-info">${c.codigoCurso || ''}</span>
                    </div>
                    <h5 class="card-title line-clamp-2">${c.titulo}</h5>
                    <p class="small text-muted mb-2">ID: ${c.idCurso} | ${c.totalAulas} aulas</p>
                    <div class="mt-auto pt-2 border-top border-secondary d-flex gap-2">
                        <button class="btn btn-sm btn-outline-primary w-100" onclick="app.viewCursoDetalhe(${c.idCurso})"><i class="bi bi-pencil-square"></i> Conteúdo</button>
                        <button class="btn btn-sm btn-outline-warning w-100" onclick="app.abrirEdicaoCurso(${c.idCurso})"><i class="bi bi-gear"></i> Editar</button>
                    </div>
                </div>
            </div>
        </div>`;
    }).join('');
}

function renderUsuarios() {
    document.getElementById('table-body-usuarios').innerHTML = DB.usuarios.map(u => {
        let badgeP = u.role==='admin'?'bg-primary':u.role==='instrutor'?'bg-success text-dark':'bg-secondary';
        let badgeS = u.status==='ativo'?'bg-success':u.status==='pendente'?'bg-warning text-dark':'bg-danger';
        return `<tr><td>${u.idUsuario}</td><td>${u.nomeCompleto}</td><td><span class="badge ${badgeP}">${u.role}</span></td><td><span class="badge ${badgeS}">${u.status}</span></td><td><button class="btn btn-sm btn-outline-info"><i class="bi bi-eye"></i></button></td></tr>`;
    }).join('');
}

function renderFinanceiro() {
    document.getElementById('planos-list-container').innerHTML = DB.planos.map((p,i) => `
        <div class="col-md-4">
            <div class="card bg-dark text-center py-4 ${i===1?'border-success':''}">
                <h5 class="card-title">${p.nome}</h5><p class="text-muted">${p.descricao}</p>
                <h3 class="my-3">R$ ${p.preco.toFixed(2)}<small class="fs-6 text-muted">/${p.duracaoMeses}m</small></h3>
            </div>
        </div>
    `).join('');
    
    document.getElementById('table-body-pagamentos').innerHTML = DB.pagamentos.map(pag => {
        const ass = DB.assinaturas.find(a => a.idAssinatura === pag.idAssinatura);
        const u = DB.usuarios.find(ux => ux.idUsuario === ass.idUsuario);
        const plan = DB.planos.find(p => p.idPlano === ass.idPlano);
        return `<tr><td><code>${pag.idTransacaoGateway}</code></td><td>${u?u.email:''}</td><td>${plan?plan.nome:''}</td><td>${new Date(pag.dataPagamento).toLocaleDateString()}</td><td><span class="badge bg-secondary">${pag.metodoPagamento}</span></td><td class="text-success fw-bold">R$ ${pag.valorPago.toFixed(2)}</td></tr>`;
    }).join('');
}

// ------------------------------
// Perfil & Configurações
// ------------------------------
export function renderPerfil() {
    document.getElementById('perfil-avatar').textContent = currentUser.nomeCompleto.charAt(0);
    document.getElementById('perfil-nome').textContent = currentUser.nomeCompleto;
    document.getElementById('perf-nome').value = currentUser.nomeCompleto;
    document.getElementById('perf-bio').value = currentUser.bio || '';
    
    let rb = document.getElementById('perfil-role-badge');
    rb.textContent = currentUser.role.toUpperCase();
    rb.className = 'badge badge-role-' + currentUser.role;

    const statsC = document.getElementById('perfil-stats-container');
    if (currentUser.role === 'admin') {
        statsC.innerHTML = '<p class="text-muted">Acesso total concedido.</p>';
    } else if (currentUser.role === 'instrutor') {
        const myC = DB.cursos.filter(c => c.idInstrutor === currentUser.idUsuario);
        statsC.innerHTML = `<div class="col-6"><div class="card bg-dark border-secondary p-3 text-center"><h3 class="text-success mb-0">${myC.length}</h3><small>Cursos</small></div></div>`;
    } else if (currentUser.role === 'estudante') {
        const myM = DB.matriculas.filter(c => c.idUsuario === currentUser.idUsuario);
        const myCR = DB.certificados.filter(c => c.idUsuario === currentUser.idUsuario);
        statsC.innerHTML = `
            <div class="col-6"><div class="card bg-dark border-secondary p-3 text-center"><h3 class="text-primary mb-0">${myM.length}</h3><small>Matrículas</small></div></div>
            <div class="col-6"><div class="card bg-dark border-secondary p-3 text-center"><h3 class="text-warning mb-0">${myCR.length}</h3><small>Certificados</small></div></div>
            <div class="col-12 mt-4"><h5 class="mb-3">Meus Certificados</h5><div id="lista-certificados-usuario"></div></div>
        `;
        
        if (myCR.length > 0) {
            document.getElementById('lista-certificados-usuario').innerHTML = myCR.map(c => {
                const curso = DB.cursos.find(cx => cx.idCurso === c.idCurso);
                return `<div class="alert text-white mb-2 pb-3 d-flex justify-content-between align-items-center">
                    <div>
                        <strong>${curso.titulo}</strong><br>
                        <small>Código Verificação: <code>${c.codigoVerificacao}</code> — Emitido em: ${new Date(c.dataEmissao).toLocaleDateString()}</small>
                    </div>
                    <button class="btn btn-outline-warning btn-sm" onclick="app.abrirCertificado(${c.idCurso})"><i class="bi bi-eye"></i> Visualizar</button>
                </div>`;
            }).join('');
        } else {
             document.getElementById('lista-certificados-usuario').innerHTML = '<p class="text-muted small">Nenhum certificado ainda.</p>';
        }
    }
}

export function handlePerfilEdit(e) {
    e.preventDefault();
    const nx = document.getElementById('perf-nome').value;
    const bx = document.getElementById('perf-bio').value;
    const userRef = DB.usuarios.find(u => u.idUsuario === currentUser.idUsuario);
    userRef.nomeCompleto = nx;
    userRef.bio = bx;
    saveDB(DB);
    currentUser.nomeCompleto = nx; // updating runtime session could be done via auth.js re-set
    sessionStorage.setItem('eduplatform_session', JSON.stringify(currentUser));
    showToast('Perfil atualizado com sucesso.', 'success');
    setupNavbarForRole(currentUser);
    renderPerfil();
}

export function handleSenhaEdit(e) {
    e.preventDefault();
    const curr = document.getElementById('perf-senha-atual').value;
    const nov = document.getElementById('perf-senha-nova').value;
    const userRef = DB.usuarios.find(u => u.idUsuario === currentUser.idUsuario);
    if(userRef.senhaHash !== curr) {
        showToast('Senha atual incorreta.', 'error');
        return;
    }
    userRef.senhaHash = nov;
    saveDB(DB);
    e.target.reset();
    showToast('Senha alterada com sucesso!', 'success');
}


function populateSelects() {
    const cats = DB.categorias.map(c => `<option value="${c.idCategoria}">${c.nome}</option>`).join('');
    const curInst = DB.usuarios.filter(u => u.role === 'instrutor' && u.status === 'ativo').map(u => `<option value="${u.idUsuario}">${u.nomeCompleto}</option>`).join('');
    const ests = DB.usuarios.filter(u => u.role === 'estudante').map(u => `<option value="${u.idUsuario}">${u.nomeCompleto}</option>`).join('');
    const curs = DB.cursos.map(c => `<option value="${c.idCurso}">${c.titulo}</option>`).join('');
    const pls = DB.planos.map(p => `<option value="${p.idPlano}">${p.nome} - R$ ${p.preco}</option>`).join('');

    const setHtml = (id, html) => { let el = document.getElementById(id); if(el) el.innerHTML = html; };
    setHtml('curso-categoria', cats);
    setHtml('trilha-categoria', cats);
    setHtml('filtro-categoria', '<option value="">Todas as Categorias</option>' + cats);
    setHtml('curso-instrutor', curInst);
    setHtml('matricula-estudante', ests);
    setHtml('matricula-curso', curs);
    setHtml('checkout-plano', pls);

    // Ajuste criacao curso
    if(currentUser && currentUser.role === 'instrutor') {
        setHtml('wrapper-instrutor', `<input type="hidden" id="curso-instrutor" value="${currentUser.idUsuario}">`);
    }
}

// Window exposing for HTML inline callbacks
window.app = {
    init, doLogout, switchView, openModal, closeModal, goBack, handleFormSubmit,
    viewCursoDetalhe, handleMatriculaPropria, toggleProgresso, novaAula,
    renderCatalogo, emitirCertificado, decisaoInstrutor, handlePerfilEdit, handleSenhaEdit,
    abrirEdicaoCurso, salvarEdicaoCurso, abrirCheckoutCurso, processarCompraCurso, abrirCertificado,
    deleteUser
};
