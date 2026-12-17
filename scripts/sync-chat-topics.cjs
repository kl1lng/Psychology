// Copies chat topic titles (not answers) from the backend source to the frontend.
// Usage: node scripts/sync-chat-topics.cjs
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const source = JSON.parse(fs.readFileSync(path.join(root, 'backend/app/data/chat_topics.json'), 'utf8'));
const output = {
  important_note: source.important_note,
  topics: source.topics.map(({ id, title }) => ({ id, title })),
};
fs.writeFileSync(path.join(root, 'frontend/src/content/chat-topics.json'), JSON.stringify(output, null, 2) + '\n');
