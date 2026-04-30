// js/data.js
import * as Models from './models.js';

const STORAGE_KEY = 'eduplatform_db';

export function getDefaultDB() {
    return {
        usuarios: [],
        categorias: [],
        cursos: [],
        modulos: [],
        aulas: [],
        matriculas: [],
        progresso: [],
        avaliacoes: [],
        trilhas: [],
        trilhasCursos: [],
        certificados: [],
        planos: [],
        assinaturas: [],
        pagamentos: [],
        notificacoes: []
    };
}

export function getDB() {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : getDefaultDB();
}

export function saveDB(dbObj) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dbObj));
}

// Global Singleton Memory DB
export let DB = getDB();

export function seedData() {
    // Only seed if Users empty array
    if (DB.usuarios && DB.usuarios.length > 0) return;

    const dataAtual = new Date().toISOString();

    // Usuarios
    DB.usuarios.push(new Models.Usuario(1, "Administrador", "admin@eduplatform.com", "admin123", dataAtual, "admin", "ativo", "CEO e Fundador da EduPlatform.", "", ""));
    DB.usuarios.push(new Models.Usuario(2, "Maria Instrutora", "maria@email.com", "123456", dataAtual, "instrutor", "ativo", "Designer experiente e desenvolvedora web independente.", "", "1990-05-12"));
    DB.usuarios.push(new Models.Usuario(3, "João Silva Estudante", "joao@email.com", "123456", dataAtual, "estudante", "ativo", "Estudante ávido por tecnologia.", "", "2000-01-20"));

    // Planos
    DB.planos.push(new Models.Plano(1, "Básico", "Acesso aos cursos iniciantes", 29.90, 1));
    DB.planos.push(new Models.Plano(2, "Pro", "Acesso a todos os cursos", 69.90, 1));
    DB.planos.push(new Models.Plano(3, "Anual Pro", "Acesso anual completo", 599.90, 12));

    // Categorias
    DB.categorias.push(new Models.Categoria(1, "Programação & Lógica", "Cursos direcionados para desenvolvedores."));
    DB.categorias.push(new Models.Categoria(2, "UI/UX & Design", "Aprenda sobre interfaces incríveis."));

    // Cursos (with rich description, tags, price, and code)
    DB.cursos.push(new Models.Curso(
        1, "Desenvolvimento Web Moderno", "Crie sites rápidos e responsivos.", 
        2, 1, "Iniciante", dataAtual, 3, 10,
        "<p>Um guia prático para entrar no mundo do desenvolvimento web com HTML, CSS e JavaScript.</p>",
        "https://images.unsplash.com/photo-1547658719-da2b51169166?auto=format&fit=crop&w=600&h=300",
        ["html", "css", "web"],
        49.90, "WEB-01"
    ));
    DB.cursos.push(new Models.Curso(
        2, "JavaScript Avançado", "Domine o ecossistema JS.", 
        2, 1, "Avançado", dataAtual, 3, 15,
        "<p>Aprofunde-se em closures, promises, async/await e padrões de design em JavaScript.</p>",
        "https://images.unsplash.com/photo-1555099962-4199c345e5dd?auto=format&fit=crop&w=600&h=300",
        ["javascript", "avancado", "es6"],
        99.90, "JS-02"
    ));
    DB.cursos.push(new Models.Curso(
        3, "React para Iniciantes", "Construa interfaces dinâmicas.", 
        2, 1, "Intermediário", dataAtual, 3, 12,
        "<p>Aprenda componentes, estado, hooks e as bases da biblioteca mais popular do mercado.</p>",
        "https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=600&h=300",
        ["react", "frontend", "ui"],
        79.90, "RCT-03"
    ));
    DB.cursos.push(new Models.Curso(
        4, "Fundamentos de UI/UX", "Crie experiências inesquecíveis.", 
        2, 2, "Iniciante", dataAtual, 3, 8,
        "<p>Entenda heurísticas, jornada do usuário e princípios de design visual.</p>",
        "https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=600&h=300",
        ["ux", "ui", "design"],
        59.90, "UX-01"
    ));
    DB.cursos.push(new Models.Curso(
        5, "Figma Masterclass", "Prototipagem de alta fidelidade.", 
        2, 2, "Avançado", dataAtual, 3, 20,
        "<p>Do wireframe ao protótipo interativo e design system completo com Figma.</p>",
        "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=600&h=300",
        ["figma", "design", "prototipo"],
        129.90, "FIG-02"
    ));
    DB.cursos.push(new Models.Curso(
        6, "Lógica de Programação com Python", "Pensamento computacional para iniciantes.", 
        2, 1, "Iniciante", dataAtual, 3, 10,
        "<p>Aprenda a estruturar soluções e resolver problemas usando a linguagem Python.</p>",
        "https://images.unsplash.com/photo-1526379095098-d400fd0bfce8?auto=format&fit=crop&w=600&h=300",
        ["python", "logica", "iniciante"],
        39.90, "PY-01"
    ));

    // Modulos
    for(let i=1; i<=6; i++) {
        DB.modulos.push(new Models.Modulo(i, i, "Módulo Fundamental", 1, "Conceitos centrais e fundamentais."));
    }
    
    // Aulas (3 para cada curso/módulo)
    let aulaId = 1;
    for(let i=1; i<=6; i++) {
        DB.aulas.push(new Models.Aula(aulaId++, i, "Aula 1: Introdução", "Vídeo", "https://youtube.com", 15, 1, "Bem-vindo ao curso."));
        DB.aulas.push(new Models.Aula(aulaId++, i, "Aula 2: Conceitos Core", "Texto", "https://exemplo.com", 20, 2, "Lendo sobre a teoria."));
        DB.aulas.push(new Models.Aula(aulaId++, i, "Aula 3: Exercícios Práticos", "Quiz", "https://exemplo.com", 10, 3, "Teste seus conhecimentos."));
    }

    // Trilhas
    DB.trilhas.push(new Models.Trilha(1, "Trilha Fullstack Fundamentos", "Essencial para qualquer júnior.", 1));

    saveDB(DB);
}

// Reset for debugging purposes
export function resetDB() {
    localStorage.removeItem(STORAGE_KEY);
    DB = getDefaultDB();
    seedData();
    location.reload();
}

window.resetDB = resetDB;

export const generateId = (table) => {
    return DB[table] && DB[table].length > 0 
        ? Math.max(...DB[table].map(i => {
            let key = Object.keys(i).find(k => k.toLowerCase().startsWith('id'));
            return i[key] || 0;
          })) + 1 
        : 1;
};

// Initialize seed data if empty
seedData();
