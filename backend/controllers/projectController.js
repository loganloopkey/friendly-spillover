const db = require('../db');
const { v4: uuidv4 } = require('uuid');

// haversine distance helper (meters)
function haversineMeters(lat1, lon1, lat2, lon2) {
  function toRad(x){return x * Math.PI/180;}
  const R = 6371000;
  const dLat = toRad(lat2-lat1);
  const dLon = toRad(lon2-lon1);
  const a = Math.sin(dLat/2)*Math.sin(dLat/2) + Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLon/2)*Math.sin(dLon/2);
  const c = 2*Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

function jitter(lat, lon, meters=100) {
  const r = (Math.random()-0.5)*2;
  const dLat = (meters/111320) * r;
  const dLon = dLat / Math.cos(lat * Math.PI/180);
  return { lat: lat + dLat, lon: lon + (dLon * (Math.random()-0.5)*2) };
}

function listProjects(req, res) {
  try {
    const lat = parseFloat(req.query.lat);
    const lng = parseFloat(req.query.lng);
    const radius = parseInt(req.query.radius || '2000');
    const rows = db.prepare('SELECT p.*, u.name as owner_name FROM projects p JOIN users u ON u.id = p.owner_id ORDER BY created_at DESC LIMIT 500').all();
    let out = rows.map(r => {
      const base = {
        id: r.id, title: r.title, description: r.description, category: r.category,
        start_date: r.start_date, end_date: r.end_date, visibility: r.visibility,
        radius_meters: r.radius_meters, owner_name: r.owner_name, lng: r.lng, lat: r.lat
      };
      if (r.visibility === 'approximate') {
        const j = jitter(r.lat, r.lng, Math.min(200, r.radius_meters || 100));
        base.coords = { lat: j.lat, lng: j.lon };
      } else {
        base.coords = { lat: r.lat, lng: r.lng };
      }
      return base;
    });
    if (!isNaN(lat) && !isNaN(lng)) {
      out = out.filter(p => {
        const d = haversineMeters(lat, lng, p.lat, p.lng);
        return d <= (radius + (p.radius_meters || 300));
      });
    }
    res.json(out);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error listing projects' });
  }
}

function getProject(req, res) {
  const id = req.params.id;
  const r = db.prepare('SELECT p.*, u.name as owner_name FROM projects p JOIN users u ON u.id = p.owner_id WHERE p.id = ?').get(id);
  if (!r) return res.status(404).json({ error: 'Not found' });
  const result = { ...r, coords: { lat: r.lat, lng: r.lng } };
  res.json(result);
}

function createProject(req, res) {
  try {
    const { title, description, category, start_date, end_date, lng, lat, visibility, radius_meters } = req.body;
    const owner_id = req.user.id;
    if (!title || !lng || !lat) return res.status(400).json({ error: 'Missing title/lng/lat' });
    const id = uuidv4();
    db.prepare('INSERT INTO projects (id, owner_id, title, description, category, start_date, end_date, lng, lat, visibility, radius_meters, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,datetime("now"))')
      .run(id, owner_id, title, description||'', category||'general', start_date||null, end_date||null, parseFloat(lng), parseFloat(lat), visibility||'approximate', parseInt(radius_meters||300));
    res.json({ id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error creating project' });
  }
}

module.exports = { listProjects, getProject, createProject };
