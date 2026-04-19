# vulnalyzer-demo-ops-dashboard

Demo-only vulnerable npm repository for scanner demonstrations.

This project intentionally pins old versions of common dashboard and ops tooling packages:

- `adm-zip@0.4.7`
- `axios@0.21.1`
- `cookie@0.4.0`
- `debug@2.6.8`
- `ejs@2.5.7`
- `express@4.16.0`
- `formidable@1.2.1`
- `jquery@3.4.0`
- `lodash@4.17.15`
- `marked@0.3.9`
- `minimist@0.0.8`
- `moment@2.19.3`
- `node-serialize@0.0.4`
- `tar@4.4.8`
- `xml2js@0.4.19`

The source includes intentionally unsafe legacy dashboard patterns so dependency and code scanners have obvious findings to report. Do not deploy this service or copy these patterns into production code.

## Run

```bash
npm install
npm start
```

Example requests:

```bash
curl "http://localhost:3200/health"
curl "http://localhost:3200/render?title=Ops&owner=<script>alert(1)</script>"
curl "http://localhost:3200/markdown?body=%23%20Release%20Notes"
curl -X POST "http://localhost:3200/session" -H "content-type: application/json" -d "{\"profile\":\"{\\\"user\\\":\\\"demo\\\"}\"}"
curl -X POST "http://localhost:3200/xml-import" -H "content-type: application/xml" -d "<root><name>demo</name></root>"
```

