// js/auth.js
import { DB, saveDB } from './data.js';

const SESSION_KEY = 'eduplatform_session';

// Retorna null ou o objeto de sessão { idUsuario, nomeCompleto, role, status }
export function getCurrentUser() {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
}

export function isLoggedIn() {
    return getCurrentUser() !== null;
}

export function isAdmin() {
    const user = getCurrentUser();
    return user && user.role === 'admin';
}

export function isInstrutor() {
    const user = getCurrentUser();
    return user && user.role === 'instrutor' && user.status === 'ativo';
}

export function isEstudante() {
    const user = getCurrentUser();
    return user && user.role === 'estudante';
}

// Login checking DB
// NOTA EM PRODUÇÃO: senhas jamais são salvas como plain text, usar bcrypt/argon2
export function login(email, senha) {
    const usuario = DB.usuarios.find(u => u.email === email && u.senhaHash === senha);
    if (usuario) {
        const sessaoObj = {
            idUsuario: usuario.idUsuario,
            nomeCompleto: usuario.nomeCompleto,
            role: usuario.role,
            status: usuario.status
        };
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessaoObj));
        return sessaoObj;
    }
    return null;
}

export function logout() {
    sessionStorage.removeItem(SESSION_KEY);
}

export function registrar(novoUser) {
    // novoUser is a constructed Model object via `new Models.Usuario(...)`
    if (DB.usuarios.find(u => u.email === novoUser.email)) {
        throw new Error('Email já cadastrado.');
    }
    
    DB.usuarios.push(novoUser);
    saveDB(DB);
    return true;
}
