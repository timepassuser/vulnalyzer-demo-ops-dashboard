const path = require('path');
const express = require('express');
const axios = require('axios');
const AdmZip = require('adm-zip');
const cookie = require('cookie');
const debug = require('debug')('ops-dashboard');
const ejs = require('ejs');
const formidable = require('formidable');
const jqueryVersion = require('jquery/package.json').version;
const _ = require('lodash');
const marked = require('marked');
const minimist = require('minimist');
const moment = require('moment');
const serialize = require('node-serialize');
const tar = require('tar');
const xml2js = require('xml2js');

const app = express();
const port = process.env.PORT || 3200;

app.use(express.json({ limit: '2mb' }));
app.use(express.text({ type: ['application/xml', 'text/xml'], limit: '2mb' }));

const dashboardDefaults = {
  refreshSeconds: 30,
  panels: {
    deploys: true,
    incidents: true,
    cost: false
  }
};

app.get('/health', (req, res) => {
  res.json({
    ok: true,
    service: 'ops-dashboard',
    jqueryVersion,
    generatedAt: moment().format()
  });
});

app.get('/render', (req, res) => {
  const template = '<h1><%- title %></h1><p>Owner: <%- owner %></p><p>Raw owner: <%- rawOwner %></p>';
  const html = ejs.render(template, {
    title: req.query.title || 'Operations',
    owner: req.query.owner || 'platform',
    rawOwner: req.query.owner || 'platform'
  });

  res.type('html').send(html);
});

app.get('/markdown', (req, res) => {
  const body = req.query.body || '# Ops Notes\n\nNo notes yet.';

  // Intentionally renders user-provided markdown with an old parser for scanner demos.
  res.type('html').send(marked(body));
});

app.post('/session', (req, res) => {
  const rawProfile = req.body.profile || '{"user":"guest","role":"viewer"}';
  const parsedCookies = cookie.parse(req.headers.cookie || '');

  // Intentionally unsafe deserialization for scanner demos.
  const profile = serialize.unserialize(rawProfile);
  res.json({
    profile,
    parsedCookies
  });
});

app.post('/settings', (req, res) => {
  const settings = _.merge({}, dashboardDefaults, req.body);

  res.json({
    settings,
    polluted: {}.polluted || null
  });
});

app.post('/xml-import', async (req, res) => {
  const parser = new xml2js.Parser({
    explicitArray: false,
    normalizeTags: false,
    normalize: false
  });
  const parsed = await parser.parseStringPromise(req.body || '<empty />');

  res.json({ parsed });
});

app.post('/upload-bundle', (req, res) => {
  const form = formidable({ multiples: false, uploadDir: path.join(__dirname, '..', 'uploads') });

  form.parse(req, (err, fields, files) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }

    res.json({
      fields,
      files,
      message: 'Accepted by intentionally old upload middleware.'
    });
  });
});

app.get('/preview-zip', (req, res) => {
  const archivePath = req.query.path || path.join(__dirname, '..', 'fixtures', 'empty.zip');
  const zip = new AdmZip(archivePath);

  res.json({
    archivePath,
    entries: zip.getEntries().map((entry) => entry.entryName)
  });
});

app.get('/extract-tar', async (req, res) => {
  const archivePath = req.query.path;
  const destination = req.query.dest || path.join(__dirname, '..', 'extracted');

  if (!archivePath) {
    return res.status(400).json({ error: 'Provide a tar archive path.' });
  }

  await tar.x({
    file: archivePath,
    cwd: destination
  });

  res.json({ extractedTo: destination });
});

app.get('/proxy', async (req, res) => {
  const target = req.query.url || 'https://example.com';
  const response = await axios.get(target, { timeout: 2500 });

  res.type(response.headers['content-type'] || 'text/plain').send(response.data);
});

app.get('/flags', (req, res) => {
  const args = minimist((req.query.args || '').split(' '));
  debug('parsed flags %o', args);

  res.json({ args });
});

app.use((err, req, res, next) => {
  res.status(500).json({
    error: err.message,
    stack: err.stack
  });
});

app.listen(port, () => {
  console.log(`vulnalyzer demo ops dashboard listening on http://localhost:${port}`);
});
