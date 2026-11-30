const path = require('node:path');
const Database = require('better-sqlite3');

const db = new Database(path.join(__dirname, 'livros.db'));

// A transação evita uma carga inicial incompleta em caso de falha.
db.transaction(() => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS livros (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      autor TEXT NOT NULL,
      ano INTEGER NOT NULL,
      genero TEXT NOT NULL
    )
  `);

  // Registra a inicialização, mesmo se todos os livros forem excluídos depois.
  if (db.pragma('user_version', { simple: true }) === 0) {
    const inserirInicial = db.prepare(`
      INSERT INTO livros (titulo, autor, ano, genero)
      SELECT @titulo, @autor, @ano, @genero
      WHERE NOT EXISTS (
        SELECT 1 FROM livros
        WHERE titulo = @titulo AND autor = @autor AND ano = @ano AND genero = @genero
      )
    `);

    inserirInicial.run({
      titulo: 'Harry Potter e a Pedra Filosofal',
      autor: 'J. K. Rowling',
      ano: 1997,
      genero: 'Fantasia',
    });
    inserirInicial.run({
      titulo: 'O Hobbit',
      autor: 'J. R. R. Tolkien',
      ano: 1937,
      genero: 'Fantasia',
    });
    inserirInicial.run({
      titulo: 'Dom Casmurro',
      autor: 'Machado de Assis',
      ano: 1899,
      genero: 'Romance',
    });

    db.pragma('user_version = 1');
  }
})();

module.exports = db;
