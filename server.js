const express = require('express');
const Database = require('better-sqlite3');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

const db = new Database(path.join(__dirname, 'briefs.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS briefs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    name TEXT,
    type TEXT,
    goal TEXT,
    description TEXT,
    audience TEXT,
    audience_age TEXT,
    audience_desc TEXT,
    features TEXT,
    custom_feature TEXT,
    integration TEXT,
    deadline TEXT,
    budget TEXT,
    team TEXT,
    team_size TEXT,
    priority TEXT,
    risk_level INTEGER,
    success_criteria TEXT,
    notes TEXT
  )
`);

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/briefs', (req, res) => {
  const d = req.body;
  try {
    const stmt = db.prepare(`
      INSERT INTO briefs
        (name, type, goal, description, audience, audience_age, audience_desc,
         features, custom_feature, integration, deadline, budget, team, team_size,
         priority, risk_level, success_criteria, notes)
      VALUES
        (@name, @type, @goal, @description, @audience, @audience_age, @audience_desc,
         @features, @custom_feature, @integration, @deadline, @budget, @team, @team_size,
         @priority, @risk_level, @success_criteria, @notes)
    `);
    const result = stmt.run({
      name: d.name || '',
      type: Array.isArray(d.type) ? d.type.join(', ') : d.type || '',
      goal: d.goal || '',
      description: d.description || '',
      audience: Array.isArray(d.audience) ? d.audience.join(', ') : d.audience || '',
      audience_age: d.audienceAge || '',
      audience_desc: d.audienceDesc || '',
      features: Array.isArray(d.features) ? d.features.join(', ') : d.features || '',
      custom_feature: d.customFeature || '',
      integration: Array.isArray(d.integration) ? d.integration.join(', ') : d.integration || '',
      deadline: d.deadline || '',
      budget: d.budget || '',
      team: d.team || '',
      team_size: d.teamSize || '',
      priority: Array.isArray(d.priority) ? d.priority.join(', ') : d.priority || '',
      risk_level: d.riskLevel || 3,
      success_criteria: d.successCriteria || '',
      notes: d.notes || '',
    });
    res.json({ ok: true, id: result.lastInsertRowid });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/briefs', (req, res) => {
  const pwd = req.headers['x-admin-password'];
  if (pwd !== ADMIN_PASSWORD) {
    return res.status(401).json({ ok: false, error: 'Невірний пароль' });
  }
  const briefs = db.prepare('SELECT * FROM briefs ORDER BY created_at DESC').all();
  res.json({ ok: true, briefs });
});

app.put('/api/briefs/:id', (req, res) => {
  const pwd = req.headers['x-admin-password'];
  if (pwd !== ADMIN_PASSWORD) {
    return res.status(401).json({ ok: false, error: 'Невірний пароль' });
  }
  const d = req.body;
  const id = req.params.id;
  try {
    db.prepare(`
      UPDATE briefs SET
        name=@name, type=@type, goal=@goal, description=@description,
        audience=@audience, audience_age=@audience_age, audience_desc=@audience_desc,
        features=@features, custom_feature=@custom_feature, integration=@integration,
        deadline=@deadline, budget=@budget, team=@team, team_size=@team_size,
        priority=@priority, risk_level=@risk_level, success_criteria=@success_criteria,
        notes=@notes
      WHERE id=@id
    `).run({ ...d, id });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.delete('/api/briefs/:id', (req, res) => {
  const pwd = req.headers['x-admin-password'];
  if (pwd !== ADMIN_PASSWORD) {
    return res.status(401).json({ ok: false, error: 'Невірний пароль' });
  }
  db.prepare('DELETE FROM briefs WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});

app.post('/api/auth', (req, res) => {
  const { password } = req.body;
  res.json({ ok: password === ADMIN_PASSWORD });
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.listen(PORT, () => {
  console.log(`Сервер запущено на порту ${PORT}`);
  console.log(`Бриф: http://localhost:${PORT}`);
  console.log(`Адмін: http://localhost:${PORT}/admin`);
});
