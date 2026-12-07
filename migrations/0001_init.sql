CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE,
  status TEXT NOT NULL,
  amount INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  template TEXT NOT NULL,
  data TEXT NOT NULL,
  payment_id TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_orders_slug ON orders(slug);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
