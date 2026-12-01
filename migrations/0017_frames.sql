-- Рамка аватарки: вибрана рамка з колекції (id з src/data/frames.ts), NULL = без рамки
ALTER TABLE users ADD COLUMN frame_id TEXT;
