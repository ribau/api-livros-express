const fs = require('node:fs');
const path = require('node:path');

const pasta = path.join(__dirname, 'evidencias');
const resultados = JSON.parse(fs.readFileSync(path.join(pasta, 'resultados.json'), 'utf8'));
const dados = JSON.stringify(resultados).replace(/</g, '\\u003c');
const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Evidências dos testes — API de livros</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f3f5f7;color:#182333;font:16px/1.5 Arial,sans-serif}
main{max-width:1380px;margin:24px auto;padding:0 26px}.topo{display:flex;justify-content:space-between;align-items:center}
.identificacao{font-size:13px;letter-spacing:1.5px;font-weight:bold;color:#52647a}h1{font-size:27px;margin:8px 0 2px}h2{font-size:16px;margin:0}
.subtitulo{margin:0 0 18px;color:#52647a;font-size:14px}.selo{background:#dcf6e9;color:#12603e;padding:9px 16px;border-radius:6px;font-weight:bold;white-space:nowrap}
.meta{display:flex;gap:25px;background:#fff;border:1px solid #d8e0e8;padding:12px 18px;border-radius:8px;margin:14px 0;font-size:14px}
.grade{display:grid;grid-template-columns:0.85fr 1.15fr;gap:18px}.painel{background:#fff;border:1px solid #d8e0e8;border-radius:8px;overflow:hidden}
.cabecalho{padding:13px 18px;background:#eaf0f6;border-bottom:1px solid #d8e0e8;display:flex;justify-content:space-between;align-items:center}
.conteudo{padding:16px 18px}.metodo{font-weight:bold;color:#174e84}.url{font:15px Consolas,monospace;overflow-wrap:anywhere;margin:0 0 15px}
.rotulo{font-weight:bold;font-size:13px;color:#52647a;margin:14px 0 7px}.status{font-weight:bold;color:#12603e}
pre{font:14px/1.4 Consolas,'Courier New',monospace;white-space:pre-wrap;overflow-wrap:anywhere;margin:0;color:#233f5d}
.rodape{color:#52647a;font-size:13px;margin-top:17px;border-top:1px solid #d8e0e8;padding-top:12px}
nav{display:flex;gap:12px;align-items:center;margin-top:14px;font-size:13px}select{padding:6px;max-width:900px}a{color:#174e84}
</style>
</head>
<body><main>
<div class="topo"><div><div class="identificacao">API-LIVROS-EXPRESS · EVIDÊNCIAS</div><h1 id="titulo"></h1></div><span class="selo" id="selo"></span></div>
<p class="subtitulo" id="nome"></p>
<div class="meta"><span id="data"></span><span id="ambiente"></span><span id="duracao"></span></div>
<div class="grade">
<section class="painel"><div class="cabecalho"><h2>Requisição enviada</h2><span class="metodo" id="metodo"></span></div><div class="conteudo">
<p class="url" id="url"></p><div class="rotulo">Cabeçalhos</div><pre id="cabecalhosEnviados"></pre><div class="rotulo">Corpo</div><pre id="corpoEnviado"></pre>
</div></section>
<section class="painel"><div class="cabecalho"><h2>Resposta recebida da API</h2><span class="status" id="status"></span></div><div class="conteudo">
<pre id="cabecalhosResposta"></pre><div class="rotulo">Corpo JSON</div><pre id="corpoResposta"></pre>
</div></section>
</div>
<div class="rodape">Captura do relatório de requisições HTTP reais executadas com fetch do Node.js. Banco SQLite novo no início da sequência.<br>
Fonte: resultados.json · <span id="resumo"></span> · Horários em America/Fortaleza.</div>
<nav><label for="seletor">Verificação:</label><select id="seletor"></select><a href="resultados.json">Resultados completos</a></nav>
</main>
<script>
const dados = ${dados};
const numero = Number(new URLSearchParams(location.search).get('teste') || 1);
const teste = dados.resultados.find(item => item.numero === numero) || dados.resultados[0];
const texto = (id, valor) => { document.getElementById(id).textContent = valor; };
texto('titulo', (teste.categoria === 'Obrigatório' ? 'Teste obrigatório ' : 'Verificação complementar ') + String(teste.numero).padStart(2, '0'));
texto('nome', teste.nome);
texto('selo', teste.aprovado ? 'APROVADO' : 'REPROVADO');
texto('data', new Intl.DateTimeFormat('pt-BR', {dateStyle:'short', timeStyle:'medium', timeZone:'America/Fortaleza'}).format(new Date(teste.instante)));
texto('ambiente', 'Windows · Node.js ' + dados.ambiente.node + ' · SQLite');
texto('duracao', 'Duração: ' + teste.duracaoMs + ' ms');
texto('metodo', teste.metodo);
texto('url', teste.url);
texto('status', 'HTTP ' + teste.status);
texto('cabecalhosEnviados', Object.entries(teste.cabecalhosEnviados).map(([chave, valor]) => chave + ': ' + valor).join('\\n') || 'Sem cabeçalhos adicionais.');
let corpoEnviado = teste.corpoEnviado;
try { if(corpoEnviado !== null) corpoEnviado = JSON.stringify(JSON.parse(corpoEnviado), null, 2); } catch {}
texto('corpoEnviado', corpoEnviado === null ? 'Sem corpo.' : corpoEnviado);
texto('cabecalhosResposta', 'content-type: ' + teste.cabecalhosResposta['content-type']);
texto('corpoResposta', JSON.stringify(teste.corpoResposta, null, 2));
texto('resumo', dados.aprovados + '/' + dados.total + ' verificações aprovadas');
const seletor = document.getElementById('seletor');
for (const item of dados.resultados) {
  const opcao = document.createElement('option');
  opcao.value = item.numero;
  opcao.textContent = String(item.numero).padStart(2, '0') + ' — ' + item.nome;
  opcao.selected = item.numero === teste.numero;
  seletor.append(opcao);
}
seletor.addEventListener('change', () => { location.search = '?teste=' + seletor.value; });
</script></body></html>`;
fs.writeFileSync(path.join(pasta, 'relatorio.html'), html);
console.log('Relatório gerado a partir dos resultados HTTP registrados.');
