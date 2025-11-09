import pkg from 'pg';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';

dotenv.config();

const { Pool } = pkg;
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

async function seed() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS accounts (
      id SERIAL PRIMARY KEY,
      owner_id INTEGER REFERENCES users(id),
      account_name TEXT,
      balance NUMERIC DEFAULT 0
    );
  `);

  const userCount = await pool.query('SELECT COUNT(*) FROM users;');
  const hasUsers = userCount.rows[0].count > 0;

  if (!hasUsers) {
    const user1Hash = await bcrypt.hash('password1', 10);
    const user2Hash = await bcrypt.hash('password2', 10);

    await pool.query(
      'INSERT INTO users (username, password_hash) VALUES ($1, $2), ($3, $4)',
      ['user1', user1Hash, 'user2', user2Hash]
    );

    const res = await pool.query('SELECT id, username FROM users');
    const users = res.rows;

    await pool.query(
      `
      INSERT INTO accounts (owner_id, account_name, balance)
      VALUES 
        ($1, 'User1 account', 100),
        ($2, 'User2 account', 250)
      `,
      [users[0].id, users[1].id]
    );
    console.log('Database seeded');
  }
}

seed();
