const express = require('express');
const db = require('../database/database');

const router = express.Router();
const campos = ['titulo', 'autor', 'ano', 'genero'];

function validarLivro(req, res, next) {
  const corpo = req.body;

  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) {
    return res.status(400).json({ mensagem: 'Envie um objeto JSON com titulo, autor, ano e genero.' });
  }

  const extras = Object.keys(corpo).filter((campo) => !campos.includes(campo));
  if (extras.length > 0) {
    return res.status(400).json({ mensagem: 'Campos não permitidos. Envie apenas titulo, autor, ano e genero.' });
  }

  for (const campo of campos) {
    if (!Object.hasOwn(corpo, campo)) {
      return res.status(400).json({ mensagem: `O campo ${campo} é obrigatório.` });
    }

    if (campo === 'ano') {
      if (!Number.isSafeInteger(corpo.ano)) {
        return res.status(400).json({ mensagem: 'O campo ano deve ser um número inteiro seguro em JSON.' });
      }
    } else {
      if (typeof corpo[campo] !== 'string' || corpo[campo].trim().length === 0) {
        return res.status(400).json({ mensagem: `O campo ${campo} deve ser um texto não vazio.` });
      }
      corpo[campo] = corpo[campo].trim();
    }
  }

  next();
}

router.param('id', (req, res, next, valor) => {
  if (!/^[1-9]\d*$/.test(valor) || !Number.isSafeInteger(Number(valor))) {
    return res.status(400).json({ mensagem: 'O id deve ser um número inteiro positivo seguro.' });
  }

  req.livroId = Number(valor);
  next();
});

router.get('/', (req, res) => {
  const livros = db.prepare('SELECT id, titulo, autor, ano, genero FROM livros ORDER BY id').all();
  res.status(200).json({ quantidade: livros.length, livros });
});

router.post('/', validarLivro, (req, res) => {
  const resultado = db.prepare(`
    INSERT INTO livros (titulo, autor, ano, genero)
    VALUES (@titulo, @autor, @ano, @genero)
  `).run(req.body);
  const livro = db.prepare('SELECT id, titulo, autor, ano, genero FROM livros WHERE id = ?')
    .get(resultado.lastInsertRowid);

  res.status(201).json(livro);
});

router.put('/:id', validarLivro, (req, res) => {
  const resultado = db.prepare(`
    UPDATE livros SET titulo = @titulo, autor = @autor, ano = @ano, genero = @genero
    WHERE id = @id
  `).run({ ...req.body, id: req.livroId });

  if (resultado.changes === 0) {
    return res.status(404).json({ mensagem: 'Livro não encontrado.' });
  }

  const livro = db.prepare('SELECT id, titulo, autor, ano, genero FROM livros WHERE id = ?')
    .get(req.livroId);
  res.status(200).json(livro);
});

router.delete('/:id', (req, res) => {
  const resultado = db.prepare('DELETE FROM livros WHERE id = ?').run(req.livroId);

  if (resultado.changes === 0) {
    return res.status(404).json({ mensagem: 'Livro não encontrado.' });
  }

  res.status(200).json({ mensagem: 'Livro excluído com sucesso.' });
});

module.exports = router;
