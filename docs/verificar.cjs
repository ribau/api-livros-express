const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const Database = require('better-sqlite3');

const raiz = path.resolve(__dirname, '..');
const arquivoBanco = path.join(raiz, 'src/database/livros.db');
const pastaEvidencias = path.join(__dirname, 'evidencias');
const resultados = [];
let servidor;
let bancoCriadoPeloTeste = false;
let logServidor = '';

const livroNovo = { titulo: 'A Sociedade do Anel', autor: 'J. R. R. Tolkien', ano: 1954, genero: 'Fantasia' };
const livroAtualizado = { titulo: 'O Hobbit — Edição revisada', autor: 'J. R. R. Tolkien', ano: 1937, genero: 'Fantasia' };
const iniciais = [
  { id: 1, titulo: 'Harry Potter e a Pedra Filosofal', autor: 'J. K. Rowling', ano: 1997, genero: 'Fantasia' },
  { id: 2, titulo: 'O Hobbit', autor: 'J. R. R. Tolkien', ano: 1937, genero: 'Fantasia' },
  { id: 3, titulo: 'Dom Casmurro', autor: 'Machado de Assis', ano: 1899, genero: 'Romance' },
];

function iniciarServidor() {
  return new Promise((resolve, reject) => {
    servidor = spawn(process.execPath, ['src/app.js'], { cwd: raiz, windowsHide: true });
    const temporizador = setTimeout(() => reject(new Error('O servidor não iniciou no prazo de 10 segundos.')), 10000);
    servidor.stdout.setEncoding('utf8');
    servidor.stderr.setEncoding('utf8');
    servidor.stdout.on('data', (texto) => {
      logServidor += texto;
      if (texto.includes('API de livros disponível')) {
        clearTimeout(temporizador);
        resolve();
      }
    });
    servidor.stderr.on('data', (texto) => { logServidor += texto; });
    servidor.once('error', (erro) => { clearTimeout(temporizador); reject(erro); });
    servidor.once('exit', (codigo) => {
      clearTimeout(temporizador);
      reject(new Error(`O servidor encerrou antes de iniciar. Código: ${codigo}.`));
    });
  });
}

async function pararServidor() {
  if (servidor && servidor.exitCode === null && servidor.signalCode === null) {
    const encerramento = once(servidor, 'exit');
    servidor.kill();
    await encerramento;
  }
}

async function requisitar(nome, metodo, rota, corpo, statusEsperado, verificar, categoria = 'Complementar', cabecalhos = {}) {
  const url = `http://localhost:3000${rota}`;
  const corpoEnviado = corpo === undefined ? undefined : (typeof corpo === 'string' ? corpo : JSON.stringify(corpo));
  const headers = corpo === undefined ? { ...cabecalhos } : { 'Content-Type': 'application/json', ...cabecalhos };
  const inicio = Date.now();
  const resposta = await fetch(url, { method: metodo, headers, body: corpoEnviado, signal: AbortSignal.timeout(5000) });
  const texto = await resposta.text();
  let dados;
  try { dados = JSON.parse(texto); } catch { dados = texto; }
  const registro = {
    numero: resultados.length + 1,
    nome,
    categoria,
    instante: new Date().toISOString(),
    metodo,
    url,
    cabecalhosEnviados: headers,
    corpoEnviado: corpoEnviado ?? null,
    status: resposta.status,
    cabecalhosResposta: Object.fromEntries(resposta.headers),
    corpoResposta: dados,
    duracaoMs: Date.now() - inicio,
    aprovado: false,
  };
  resultados.push(registro);
  assert.equal(resposta.status, statusEsperado, `${nome}: status inesperado; resposta: ${texto}`);
  assert.match(resposta.headers.get('content-type'), /application\/json/);
  if (verificar) verificar(dados);
  registro.aprovado = true;
  console.log(`APROVADO ${String(registro.numero).padStart(2, '0')} | ${metodo} ${rota} | HTTP ${resposta.status} | ${nome}`);
  return dados;
}

function salvarEvidencias() {
  fs.mkdirSync(pastaEvidencias, { recursive: true });
  fs.writeFileSync(path.join(pastaEvidencias, 'resultados.json'), JSON.stringify({
    ambiente: { node: process.version, plataforma: process.platform, arquitetura: process.arch, fusoHorario: 'America/Fortaleza' },
    total: resultados.length,
    aprovados: resultados.filter((item) => item.aprovado).length,
    resultados,
  }, null, 2) + '\n');
  fs.writeFileSync(path.join(pastaEvidencias, 'servidor.log'), logServidor);
}

async function executar() {
  if (fs.existsSync(arquivoBanco)) {
    throw new Error('Já existe um banco local. Os testes exigem um banco novo e não apagam dados existentes. Guarde o arquivo src/database/livros.db em outro local antes de executar.');
  }
  try {
    await fetch('http://localhost:3000/livros', { signal: AbortSignal.timeout(1000) });
    throw new Error('Já existe um servidor na porta 3000. Encerre-o antes dos testes.');
  } catch (erro) {
    if (erro.message.startsWith('Já existe')) throw erro;
  }

  bancoCriadoPeloTeste = true;
  await iniciarServidor();
  const obrigatorio = 'Obrigatório';
  await requisitar('Listagem dos três livros iniciais e quantidade', 'GET', '/livros', undefined, 200, (dados) => {
    assert.deepEqual(dados, { quantidade: 3, livros: iniciais });
  }, obrigatorio);
  const criado = await requisitar('Cadastro de um livro', 'POST', '/livros', livroNovo, 201, (dados) => {
    assert.deepEqual(dados, { id: 4, ...livroNovo });
  }, obrigatorio);
  await requisitar('Livro cadastrado aparece na listagem', 'GET', '/livros', undefined, 200, (dados) => {
    assert.deepEqual(dados, { quantidade: 4, livros: [...iniciais, criado] });
  }, obrigatorio);
  await requisitar('Atualização do livro 2', 'PUT', '/livros/2', livroAtualizado, 200, (dados) => {
    assert.deepEqual(dados, { id: 2, ...livroAtualizado });
  }, obrigatorio);
  await requisitar('Dados atualizados aparecem na listagem', 'GET', '/livros', undefined, 200, (dados) => {
    assert.deepEqual(dados, { quantidade: 4, livros: [iniciais[0], { id: 2, ...livroAtualizado }, iniciais[2], criado] });
  }, obrigatorio);
  await requisitar('Exclusão do livro 3 com confirmação', 'DELETE', '/livros/3', undefined, 200, (dados) => {
    assert.deepEqual(dados, { mensagem: 'Livro excluído com sucesso.' });
  }, obrigatorio);
  const depois = await requisitar('Livro excluído não aparece na listagem', 'GET', '/livros', undefined, 200, (dados) => {
    assert.deepEqual(dados, { quantidade: 3, livros: [iniciais[0], { id: 2, ...livroAtualizado }, criado] });
  }, obrigatorio);
  await requisitar('Atualização de livro inexistente', 'PUT', '/livros/9999', livroAtualizado, 404, (dados) => {
    assert.deepEqual(dados, { mensagem: 'Livro não encontrado.' });
  }, obrigatorio);
  await requisitar('Exclusão de livro inexistente', 'DELETE', '/livros/9999', undefined, 404, (dados) => {
    assert.deepEqual(dados, { mensagem: 'Livro não encontrado.' });
  }, obrigatorio);
  await requisitar('Cadastro sem campo obrigatório', 'POST', '/livros', { titulo: 'Livro incompleto', autor: 'Autor de teste', ano: 2020 }, 400, (dados) => {
    assert.deepEqual(dados, { mensagem: 'O campo genero é obrigatório.' });
  }, obrigatorio);

  await pararServidor();
  await iniciarServidor();
  await requisitar('Reinício preserva dados, sem duplicação ou recriação do livro excluído', 'GET', '/livros', undefined, 200, (dados) => {
    assert.deepEqual(dados, depois);
  });

  const mensagem = (dados) => { assert.equal(typeof dados.mensagem, 'string'); assert.ok(dados.mensagem.length > 0); };
  for (const metodo of ['POST', 'PUT']) {
    const rota = metodo === 'POST' ? '/livros' : '/livros/2';
    for (const campo of ['titulo', 'autor', 'ano', 'genero']) {
      const corpo = { ...livroNovo };
      delete corpo[campo];
      await requisitar(`${metodo}: ausência do campo ${campo}`, metodo, rota, corpo, 400, mensagem);
    }
    for (const campo of ['titulo', 'autor', 'genero']) {
      await requisitar(`${metodo}: campo ${campo} com espaços`, metodo, rota, { ...livroNovo, [campo]: '   ' }, 400, mensagem);
      await requisitar(`${metodo}: campo ${campo} nulo`, metodo, rota, { ...livroNovo, [campo]: null }, 400, mensagem);
    }
    for (const ano of ['1954', 1954.5, null, 9007199254740992]) {
      await requisitar(`${metodo}: ano inválido (${JSON.stringify(ano)})`, metodo, rota, { ...livroNovo, ano }, 400, mensagem);
    }
    await requisitar(`${metodo}: id enviado no corpo`, metodo, rota, { ...livroNovo, id: 50 }, 400, mensagem);
    await requisitar(`${metodo}: campo desconhecido`, metodo, rota, { ...livroNovo, outro: 'teste' }, 400, mensagem);
    await requisitar(`${metodo}: lista no lugar de objeto`, metodo, rota, [], 400, mensagem);
    await requisitar(`${metodo}: corpo ausente`, metodo, rota, undefined, 400, mensagem);
  }
  for (const id of ['abc', '0', '-1', '1.5', '9007199254740992']) {
    await requisitar(`Identificador inválido: ${id}`, 'DELETE', `/livros/${id}`, undefined, 400, mensagem);
  }
  await requisitar('JSON malformado', 'POST', '/livros', '{"titulo":', 400, mensagem);
  await requisitar('Rota desconhecida', 'GET', '/inexistente', undefined, 404, mensagem);
  await requisitar('Corpo maior que o limite do Express', 'POST', '/livros', { ...livroNovo, titulo: 'x'.repeat(103000) }, 413, mensagem);
  await requisitar('Codificação não suportada', 'POST', '/livros', livroNovo, 415, mensagem, 'Complementar', { 'Content-Type': 'application/json; charset=invalid' });

  const conexao = new Database(arquivoBanco);
  try {
    conexao.exec('ALTER TABLE livros RENAME TO livros_teste_indisponivel');
    await requisitar('Falha de banco retorna mensagem genérica sem detalhes internos', 'GET', '/livros', undefined, 500, (dados) => {
      assert.deepEqual(dados, { mensagem: 'Erro interno do servidor. Tente novamente mais tarde.' });
      assert.doesNotMatch(JSON.stringify(dados), /SQLITE|stack|SELECT|no such table/i);
    });
  } finally {
    conexao.exec('ALTER TABLE livros_teste_indisponivel RENAME TO livros');
    conexao.close();
  }
  await requisitar('Banco continua íntegro após validações e recuperação da falha', 'GET', '/livros', undefined, 200, (dados) => {
    assert.deepEqual(dados, depois);
  });

  const comEspacos = await requisitar('Remoção de espaços nas extremidades dos textos', 'POST', '/livros', {
    titulo: '  Livro com espaços  ', autor: '  Autor  ', ano: 2020, genero: '  Romance  ',
  }, 201, (dados) => {
    assert.deepEqual(dados, { id: 5, titulo: 'Livro com espaços', autor: 'Autor', ano: 2020, genero: 'Romance' });
  });
  for (const livro of [...depois.livros, comEspacos]) {
    await requisitar(`Esvaziamento controlado: exclusão do livro ${livro.id}`, 'DELETE', `/livros/${livro.id}`, undefined, 200, mensagem);
  }
  await pararServidor();
  await iniciarServidor();
  await requisitar('Reinício com banco vazio não repõe livros excluídos', 'GET', '/livros', undefined, 200, (dados) => {
    assert.deepEqual(dados, { quantidade: 0, livros: [] });
  });
}

executar().then(() => {
  console.log(`\nResultado: ${resultados.length}/${resultados.length} verificações aprovadas, incluindo os 10 testes obrigatórios.`);
}).catch((erro) => {
  console.error('Falha na verificação:', erro.message);
  process.exitCode = 1;
}).finally(async () => {
  await pararServidor();
  if (bancoCriadoPeloTeste) {
    salvarEvidencias();
    // Remove somente o banco criado por esta execução; bancos anteriores são recusados.
    for (const sufixo of ['', '-journal', '-wal', '-shm']) {
      fs.rmSync(arquivoBanco + sufixo, { force: true });
    }
  }
});
