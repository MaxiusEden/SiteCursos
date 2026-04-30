// js/models.js

export class Usuario {
    constructor(idUsuario, nomeCompleto, email, senhaHash, dataCadastro, role = 'estudante', status = 'ativo', bio = '', avatarUrl = '', dataNascimento = '') {
        this.idUsuario = idUsuario;
        this.nomeCompleto = nomeCompleto;
        this.email = email;
        this.senhaHash = senhaHash;
        this.dataCadastro = dataCadastro;
        this.role = role; // "admin" | "instrutor" | "estudante"
        this.status = status; // "ativo" | "pendente" | "inativo"
        this.bio = bio;
        this.avatarUrl = avatarUrl;
        this.dataNascimento = dataNascimento;
    }
}

export class Categoria {
    constructor(idCategoria, nome, descricao) {
        this.idCategoria = idCategoria;
        this.nome = nome;
        this.descricao = descricao;
    }
}

export class Curso {
    constructor(idCurso, titulo, descricao, idInstrutor, idCategoria, nivel, dataPublicacao, totalAulas, totalHoras, descricaoCompleta = '', thumbnailUrl = '', tags = [], preco = 0, codigoCurso = '') {
        this.idCurso = idCurso;
        this.titulo = titulo;
        this.descricao = descricao;
        this.idInstrutor = idInstrutor;
        this.idCategoria = idCategoria;
        this.nivel = nivel;
        this.dataPublicacao = dataPublicacao;
        this.totalAulas = totalAulas;
        this.totalHoras = totalHoras;
        this.descricaoCompleta = descricaoCompleta;
        this.thumbnailUrl = thumbnailUrl;
        this.tags = tags;
        this.preco = preco;
        this.codigoCurso = codigoCurso;
    }
}

export class Modulo {
    constructor(idModulo, idCurso, titulo, ordem, descricao = '') {
        this.idModulo = idModulo;
        this.idCurso = idCurso;
        this.titulo = titulo;
        this.ordem = ordem;
        this.descricao = descricao;
    }
}

export class Aula {
    constructor(idAula, idModulo, titulo, tipoConteudo, urlConteudo, duracaoMinutos, ordem, descricao = '') {
        this.idAula = idAula;
        this.idModulo = idModulo;
        this.titulo = titulo;
        this.tipoConteudo = tipoConteudo;
        this.urlConteudo = urlConteudo;
        this.duracaoMinutos = duracaoMinutos;
        this.ordem = ordem;
        this.descricao = descricao;
    }
}

export class Matricula {
    constructor(idMatricula, idUsuario, idCurso, dataMatricula, dataConclusao = null) {
        this.idMatricula = idMatricula;
        this.idUsuario = idUsuario;
        this.idCurso = idCurso;
        this.dataMatricula = dataMatricula;
        this.dataConclusao = dataConclusao;
    }
}

export class ProgressoAula {
    constructor(idUsuario, idAula, dataConclusao, status) {
        this.idUsuario = idUsuario;
        this.idAula = idAula;
        this.dataConclusao = dataConclusao;
        this.status = status;
    }
}

export class Avaliacao {
    constructor(idAvaliacao, idUsuario, idCurso, nota, comentario, dataAvaliacao) {
        this.idAvaliacao = idAvaliacao;
        this.idUsuario = idUsuario;
        this.idCurso = idCurso;
        this.nota = nota;
        this.comentario = comentario;
        this.dataAvaliacao = dataAvaliacao;
    }
}

export class Trilha {
    constructor(idTrilha, titulo, descricao, idCategoria) {
        this.idTrilha = idTrilha;
        this.titulo = titulo;
        this.descricao = descricao;
        this.idCategoria = idCategoria;
    }
}

export class TrilhaCurso {
    constructor(idTrilha, idCurso, ordem) {
        this.idTrilha = idTrilha;
        this.idCurso = idCurso;
        this.ordem = ordem;
    }
}

export class Certificado {
    constructor(idCertificado, idUsuario, idCurso, idTrilha, codigoVerificacao, dataEmissao) {
        this.idCertificado = idCertificado;
        this.idUsuario = idUsuario;
        this.idCurso = idCurso;
        this.idTrilha = idTrilha;
        this.codigoVerificacao = codigoVerificacao;
        this.dataEmissao = dataEmissao;
    }
}

export class Plano {
    constructor(idPlano, nome, descricao, preco, duracaoMeses) {
        this.idPlano = idPlano;
        this.nome = nome;
        this.descricao = descricao;
        this.preco = preco;
        this.duracaoMeses = duracaoMeses;
    }
}

export class Assinatura {
    constructor(idAssinatura, idUsuario, idPlano, dataInicio, dataFim) {
        this.idAssinatura = idAssinatura;
        this.idUsuario = idUsuario;
        this.idPlano = idPlano;
        this.dataInicio = dataInicio;
        this.dataFim = dataFim;
    }
}

export class Pagamento {
    constructor(idPagamento, idAssinatura, valorPago, dataPagamento, metodoPagamento, idTransacaoGateway) {
        this.idPagamento = idPagamento;
        this.idAssinatura = idAssinatura;
        this.valorPago = valorPago;
        this.dataPagamento = dataPagamento;
        this.metodoPagamento = metodoPagamento;
        this.idTransacaoGateway = idTransacaoGateway;
    }
}

export class Notificacao {
    // Para simplificar a aprovação de instrutores
    constructor(idNotificacao, titulo, mensagem, tipo, lida, dataCriacao, dadosExtra = null) {
        this.idNotificacao = idNotificacao;
        this.titulo = titulo;
        this.mensagem = mensagem;
        this.tipo = tipo; // "aprovar_instrutor" | "comum"
        this.lida = lida;
        this.dataCriacao = dataCriacao;
        this.dadosExtra = dadosExtra; // ex { idUsuario: X }
    }
}
