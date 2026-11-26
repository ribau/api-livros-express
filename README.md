# API de livros com Express e SQLite

## AV2 - Revisão 1/2

Atividade individual de revisão da disciplina **BackendFrameworks**, da **UNINASSAU**.

| Identificação | Informação |
| --- | --- |
| Instituição | UNINASSAU |
| Disciplina | BackendFrameworks |
| Aluno | Vinicius Ribau |
| Matrícula | 01794959 |
| Atividade | AV2 - Revisão 1/2 |

## Objetivo

Desenvolver uma API REST para o gerenciamento de livros, aplicando os conceitos de frameworks de backend estudados na disciplina BackendFrameworks. A aplicação utiliza Node.js, Express e SQLite para cadastrar, listar, atualizar e excluir livros, com validação das requisições e respostas HTTP adequadas.

O banco de dados, a tabela e os três livros iniciais são criados automaticamente pela aplicação. Os registros permanecem armazenados entre execuções, preservando as alterações realizadas.

## Tecnologias

- Node.js: execução do JavaScript no servidor.
- [Express](https://expressjs.com/en/guide/error-handling/): rotas, leitura de JSON e tratamento de erros.
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3/blob/master/docs/api.md): acesso ao SQLite com consultas parametrizadas e transação na carga inicial.
- nodemon: reinício durante o desenvolvimento.

Dependências instaladas nesta entrega: Express 5.3.0, better-sqlite3 13.2.0 e nodemon 3.1.14. O package-lock.json registra as versões resolvidas.

## Pré-requisitos

- Node.js 22 ou superior compatível com better-sqlite3, com npm.
- Git para clonar o repositório.
- Porta 3000 disponível e permissão de escrita em src/database/.

Ambiente verificado: Windows, PowerShell, Node.js v22.18.0 e npm 10.9.3. Não é necessário instalar ou configurar um servidor SQLite separado.

## Instalação

Clone o repositório, entre na pasta do projeto e instale as dependências:

```powershell
git clone https://github.com/ribau/api-livros-express.git
cd api-livros-express
npm install
```

## Execução

```powershell
npm start
```

A API fica disponível em http://localhost:3000/livros. No desenvolvimento:

```powershell
npm run dev
```

Para encerrar, pressione Ctrl+C no terminal do servidor. Para consultar no PowerShell:

```powershell
Invoke-RestMethod -Uri http://localhost:3000/livros | ConvertTo-Json -Depth 5
```

## Organização

```text
api-livros-express/
├── src/
│   ├── database/
│   │   └── database.js
│   ├── routes/
│   │   └── livros.js
│   └── app.js
├── docs/
│   ├── capas/
│   │   ├── capitao-cueca.png
│   │   ├── diario-de-um-banana.png
│   │   └── menino-maluquinho.jpg
│   ├── evidencias/
│   │   ├── 01.png a 10.png (dez prints obrigatórios)
│   │   ├── 11.png, 53.png, 54.png, 57.png e 64.png
│   │   ├── resultados.json
│   │   ├── relatorio.html
│   │   └── servidor.log
│   ├── verificar.cjs
│   ├── gerar-relatorio.cjs
│   ├── capturar.ps1
│   └── testes.http
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

O arquivo src/database/livros.db aparece ao iniciar a aplicação. Ele e seus arquivos auxiliares estão no .gitignore, assim como node_modules/.

## Banco de dados e carga inicial

A tabela livros tem exatamente estas colunas:

| Campo | Definição |
| --- | --- |
| id | INTEGER PRIMARY KEY AUTOINCREMENT |
| titulo | TEXT NOT NULL |
| autor | TEXT NOT NULL |
| ano | INTEGER NOT NULL |
| genero | TEXT NOT NULL |

A carga inicial contém:

| id inicial | titulo | autor | ano | genero |
| --- | --- | --- | --- | --- |
| 1 | As Aventuras do Capitão Cueca | Dav Pilkey | 1997 | Infantil |
| 2 | Diário de um Banana | Jeff Kinney | 2007 | Infantil |
| 3 | O Menino Maluquinho | Ziraldo | 1980 | Infantil |

Os anos indicam a primeira publicação de cada obra. Foram escolhidos os primeiros volumes de Capitão Cueca e Diário de um Banana.

A criação da tabela e a carga inicial ocorrem numa transação. O PRAGMA user_version registra a conclusão da inicialização dentro do próprio arquivo SQLite, sem criar tabelas adicionais. Reinícios preservam inserções, alterações e exclusões, inclusive quando todos os livros forem excluídos. A carga inicial não é repetida. Numa inicialização ainda não registrada, uma consulta de existência também evita inserir novamente um livro inicial já presente.

### Capas e referências dos livros

| As Aventuras do Capitão Cueca | Diário de um Banana | O Menino Maluquinho |
| :---: | :---: | :---: |
| <a href="https://pilkey.com/book/the-adventures-of-captain-underpants-book-1"><img src="docs/capas/capitao-cueca.png" alt="Capa de As Aventuras do Capitão Cueca, de Dav Pilkey, edição em inglês" height="220"></a> | <a href="https://wimpykid.com/books/diary-of-a-wimpy-kid/"><img src="docs/capas/diario-de-um-banana.png" alt="Capa de Diário de um Banana, de Jeff Kinney, edição em inglês" height="220"></a> | <a href="https://books.google.com.br/books?hl=pt-BR&amp;id=yccjghHACNcC&amp;lr="><img src="docs/capas/menino-maluquinho.jpg" alt="Capa de O Menino Maluquinho, de Ziraldo" height="220"></a> |
| Dav Pilkey | Jeff Kinney | Ziraldo |
| [Página oficial do autor](https://pilkey.com/book/the-adventures-of-captain-underpants-book-1) | [Página oficial do livro](https://wimpykid.com/books/diary-of-a-wimpy-kid/) | [Ficha do livro e capa no Google Livros](https://books.google.com.br/books?hl=pt-BR&id=yccjghHACNcC&lr=) |

As imagens estão armazenadas em docs/capas/. As capas de Capitão Cueca e Diário de um Banana correspondem às edições em inglês exibidas nos sites oficiais. Créditos: Dav Pilkey/Scholastic; Jeff Kinney/ABRAMS; Ziraldo/Editora Melhoramentos (capa disponibilizada no Google Livros).

## Validação

- POST e PUT exigem titulo, autor, ano e genero. PUT substitui os quatro campos do registro indicado na URL.
- titulo, autor e genero devem ser textos não vazios. Espaços nas extremidades são removidos; valores com somente espaços são recusados.
- ano deve ser um número inteiro seguro em JSON, entre -9007199254740991 e 9007199254740991. Strings numéricas, valores fracionários, null e números fora desses limites são recusados. A atividade não estabelece um intervalo de datas adicional.
- id é gerado pelo SQLite. Enviar id ou qualquer campo desconhecido no corpo retorna 400.
- O id na URL deve ser um inteiro positivo seguro. Identificadores como abc, 0 e -1 retornam 400.
- Corpos devem ser objetos JSON. Use Content-Type: application/json.

## Rotas

| Método e rota | Operação | Sucesso | Erros previstos |
| --- | --- | --- | --- |
| GET /livros | Lista os livros por id e informa quantidade | 200 | 500 |
| POST /livros | Cadastra um livro | 201, com o livro criado | 400, 500 |
| PUT /livros/:id | Atualiza os quatro campos | 200, com o livro atualizado | 400, 404, 500 |
| DELETE /livros/:id | Exclui o livro | 200, com confirmação JSON | 400, 404, 500 |

Rotas desconhecidas retornam 404. JSON malformado retorna 400. Corpos acima do limite padrão de 100 KiB do express.json() retornam 413 e codificações não suportadas retornam 415. Falhas internas retornam 500 com mensagem genérica; detalhes e rastreamentos ficam apenas no console do servidor.

## Exemplos de requisições e respostas

Os exemplos abaixo usam respostas realmente registradas nos testes. Os ids e a quantidade dependem do estado do banco. A sequência completa pode ser executada no cliente HTTP de sua preferência usando [docs/testes.http](docs/testes.http).

### GET /livros

```http
GET http://localhost:3000/livros
```

HTTP 200 na primeira inicialização:

```json
{
  "quantidade": 3,
  "livros": [
    {
      "id": 1,
      "titulo": "As Aventuras do Capitão Cueca",
      "autor": "Dav Pilkey",
      "ano": 1997,
      "genero": "Infantil"
    },
    {
      "id": 2,
      "titulo": "Diário de um Banana",
      "autor": "Jeff Kinney",
      "ano": 2007,
      "genero": "Infantil"
    },
    {
      "id": 3,
      "titulo": "O Menino Maluquinho",
      "autor": "Ziraldo",
      "ano": 1980,
      "genero": "Infantil"
    }
  ]
}
```

### POST /livros

```http
POST http://localhost:3000/livros
Content-Type: application/json

{
  "titulo": "O Pequeno Príncipe",
  "autor": "Antoine de Saint-Exupéry",
  "ano": 1943,
  "genero": "Fábula"
}
```

HTTP 201:

```json
{
  "id": 4,
  "titulo": "O Pequeno Príncipe",
  "autor": "Antoine de Saint-Exupéry",
  "ano": 1943,
  "genero": "Fábula"
}
```

### PUT /livros/2

```http
PUT http://localhost:3000/livros/2
Content-Type: application/json

{
  "titulo": "Diário de um Banana",
  "autor": "Jeff Kinney",
  "ano": 2007,
  "genero": "Humor"
}
```

HTTP 200:

```json
{
  "id": 2,
  "titulo": "Diário de um Banana",
  "autor": "Jeff Kinney",
  "ano": 2007,
  "genero": "Humor"
}
```

### DELETE /livros/3

```http
DELETE http://localhost:3000/livros/3
```

HTTP 200:

```json
{
  "mensagem": "Livro excluído com sucesso."
}
```

### Livro inexistente

PUT /livros/9999 com os quatro campos válidos ou DELETE /livros/9999 retornam HTTP 404:

```json
{
  "mensagem": "Livro não encontrado."
}
```

### Campo obrigatório ausente

```http
POST http://localhost:3000/livros
Content-Type: application/json

{
  "titulo": "Livro incompleto",
  "autor": "Autor de teste",
  "ano": 2020
}
```

HTTP 400:

```json
{
  "mensagem": "O campo genero é obrigatório."
}
```

## Testes executados e prints

Execução real iniciada em **26/11/2026, 14:28:06 (America/Fortaleza)**, com banco novo e servidor na porta 3000. Resultado: **64/64 verificações aprovadas**, incluindo os dez testes obrigatórios.

Os PNGs são capturas do [relatório HTML](docs/evidencias/relatorio.html), gerado a partir das requisições HTTP reais realizadas pelo script com fetch do Node.js. Cada print mostra método, URL, corpo enviado, status e resposta recebida. O [arquivo de resultados](docs/evidencias/resultados.json) preserva os registros completos, incluindo cabeçalhos e horários.

| Teste | Requisição | Verificação | HTTP recebido | Evidência |
| --- | --- | --- | --- | --- |
| 1 | GET /livros | Listagem dos três livros iniciais e quantidade | 200 | [Print](docs/evidencias/01.png) |
| 2 | POST /livros | Cadastro de um livro | 201 | [Print](docs/evidencias/02.png) |
| 3 | GET /livros | Livro cadastrado aparece na listagem | 200 | [Print](docs/evidencias/03.png) |
| 4 | PUT /livros/2 | Atualização do livro 2 | 200 | [Print](docs/evidencias/04.png) |
| 5 | GET /livros | Dados atualizados aparecem na listagem | 200 | [Print](docs/evidencias/05.png) |
| 6 | DELETE /livros/3 | Exclusão do livro 3 com confirmação | 200 | [Print](docs/evidencias/06.png) |
| 7 | GET /livros | Livro excluído não aparece na listagem | 200 | [Print](docs/evidencias/07.png) |
| 8 | PUT /livros/9999 | Atualização de livro inexistente | 404 | [Print](docs/evidencias/08.png) |
| 9 | DELETE /livros/9999 | Exclusão de livro inexistente | 404 | [Print](docs/evidencias/09.png) |
| 10 | POST /livros | Cadastro sem campo obrigatório | 400 | [Print](docs/evidencias/10.png) |
| 11 | GET /livros | Reinício preserva dados, sem duplicação ou recriação do livro excluído | 200 | [Print](docs/evidencias/11.png) |

A verificação 11 reinicia o servidor após o cadastro, a atualização e a exclusão. Ela compara a resposta completa com a listagem anterior: o livro 2 continua atualizado, o livro 3 continua excluído e o livro 4 continua cadastrado, sem duplicação.

Outras evidências:

- [JSON malformado: 400](docs/evidencias/53.png).
- [Rota desconhecida: 404](docs/evidencias/54.png).
- [Falha simulada de banco: 500 genérico](docs/evidencias/57.png). A tabela foi temporariamente renomeada durante o teste, e restaurada logo depois. A mensagem detalhada foi registrada no [log do servidor](docs/evidencias/servidor.log).
- [Reinício após excluir todos os livros: lista vazia preservada](docs/evidencias/64.png).

Também foram verificados campos ausentes em POST e PUT, textos vazios ou nulos, anos inválidos, campos extras, id no corpo, ids inválidos na URL, corpos ausentes ou em formato de lista, limite do corpo, codificação inválida, remoção de espaços e recuperação após falha do banco.

### Como reproduzir

Com a porta 3000 livre e sem um banco local em src/database/livros.db:

```powershell
node docs/verificar.cjs
node docs/gerar-relatorio.cjs
```

O verificador inicia e encerra o servidor automaticamente. Ele recusa a execução se já existir um banco local, para preservar dados anteriores. Caso queira manter esse banco, encerre o servidor e guarde o arquivo em outra pasta antes de testar. Ao terminar, o script remove somente o banco criado pela própria execução; o próximo npm start cria novamente os três livros iniciais.

Para gerar os prints no Windows, com Chrome ou Edge instalado:

```powershell
.\docs\capturar.ps1
```

Também é possível abrir docs/evidencias/relatorio.html no navegador, selecionar a verificação e fazer a captura manualmente. Ao executar os testes novamente, regenere o relatório e os prints para manter os horários e respostas correspondentes.

### Print da listagem inicial

![Teste 01: listagem inicial com três livros e quantidade](docs/evidencias/01.png)

### Print do cadastro

![Teste 02: cadastro com HTTP 201](docs/evidencias/02.png)

### Print da atualização

![Teste 04: atualização do livro 2 com HTTP 200](docs/evidencias/04.png)

### Print da exclusão

![Teste 06: exclusão com HTTP 200 e confirmação](docs/evidencias/06.png)

### Print da validação

![Teste 10: campo obrigatório ausente com HTTP 400](docs/evidencias/10.png)

## Critérios da atividade

| Critério | Valor | Onde está atendido |
| --- | --- | --- |
| Projeto organizado, executável e README | 1,0 | src/ separado por responsabilidade; scripts start e dev; instruções neste README |
| SQLite, tabela e carga inicial sem duplicação | 1,5 | src/database/database.js; prints 01, 11 e 64 |
| GET /livros com três livros e quantidade | 1,0 | src/routes/livros.js; teste e print 01 |
| POST com 201 | 1,5 | src/routes/livros.js; testes e prints 02 e 03 |
| PUT e resposta 404 | 1,5 | src/routes/livros.js; testes e prints 04, 05 e 08 |
| DELETE e resposta 404 | 1,5 | src/routes/livros.js; testes e prints 06, 07 e 09 |
| Validação, erros e status coerentes | 1,0 | src/routes/livros.js e src/app.js; print 10 e verificações complementares |
| Testes evidenciados e arquivos do projeto | 1,0 | docs/evidencias/, scripts de reprodução, README e package-lock.json |

## Repositório

[api-livros-express no GitHub](https://github.com/ribau/api-livros-express), na branch main.

O .gitignore exclui node_modules/ e os arquivos do banco SQLite. Após clonar, execute npm install e npm start; a aplicação prepara o banco automaticamente.
