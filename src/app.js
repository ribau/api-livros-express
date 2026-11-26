const express = require('express');

const app = express();
app.use(express.json());

try {
  app.use('/livros', require('./routes/livros'));
} catch (erro) {
  console.error('Não foi possível inicializar o banco de dados:', erro);
  process.exit(1);
}

app.use((req, res) => {
  res.status(404).json({ mensagem: 'Rota não encontrada.' });
});

app.use((erro, req, res, next) => {
  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({ mensagem: 'JSON inválido. Verifique o corpo da requisição.' });
  }

  if (erro.type === 'entity.too.large') {
    return res.status(413).json({ mensagem: 'O corpo da requisição excede o limite permitido.' });
  }

  if (erro.type === 'charset.unsupported' || erro.type === 'encoding.unsupported') {
    return res.status(415).json({ mensagem: 'Codificação do corpo da requisição não suportada.' });
  }

  if (erro.type === 'request.aborted' || erro.type === 'request.size.invalid') {
    return res.status(400).json({ mensagem: 'O corpo da requisição está incompleto ou tem tamanho inválido.' });
  }

  console.error('Erro ao processar a requisição:', erro);
  res.status(500).json({ mensagem: 'Erro interno do servidor. Tente novamente mais tarde.' });
});

const servidor = app.listen(3000, () => {
  console.log('API de livros disponível em http://localhost:3000');
});

servidor.on('error', (erro) => {
  console.error('Não foi possível iniciar o servidor:', erro);
  process.exit(1);
});
