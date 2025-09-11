-- Users table (Auth Service DB)
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Transactions table (Transactions Service DB)
CREATE TABLE IF NOT EXISTS transactions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  date DATE NOT NULL,
  description VARCHAR(255) NOT NULL,
  amount DOUBLE PRECISION NOT NULL,
  category VARCHAR(100),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
