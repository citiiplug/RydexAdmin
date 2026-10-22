import process from 'node:process';
import fs from 'node:fs';
import path from 'node:path';

const token = process.env.SUPABASE_ACCESS_TOKEN || 'sbp_fce8dfc8475b931c85a9f4e9c3ccd59717946979';
const project = process.env.SUPABASE_PROJECT_ID || 'axdzpemhvtnshjivczeu';

// Read the latest openapi.json
const openApiPath = path.resolve(process.cwd(), 'supabase/functions/_shared/openapi.json');
const openApiContent = fs.readFileSync(openApiPath, 'utf-8');
const openApiParsed = JSON.parse(openApiContent);

// 1. Prepare api-docs Edge Function code (self-contained)
const apiDocsCode = `
const spec = ${JSON.stringify(openApiParsed)};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE',
};

const SWAGGER_HTML = \`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>RYDEX Admin API Docs</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5.18.2/swagger-ui.css" />
  <link rel="icon" type="image/png" href="https://unpkg.com/swagger-ui-dist@5.18.2/favicon-32x32.png" />
  <style>
    body { margin: 0; padding: 0; background: #0f172a; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .header-bar {
      background: #1e293b;
      color: #f8fafc;
      padding: 16px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #334155;
    }
    .header-bar h1 { margin: 0; font-size: 1.25rem; font-weight: 700; display: flex; align-items: center; gap: 8px; }
    .header-bar .badge { background: #3b82f6; color: white; padding: 3px 8px; border-radius: 6px; font-size: 0.75rem; }
    .header-bar a { color: #94a3b8; text-decoration: none; font-size: 0.875rem; margin-left: 12px; }
    .header-bar a:hover { color: #f8fafc; }
    .swagger-ui .topbar { display: none; }
    .swagger-ui { background: #ffffff; min-height: 100vh; padding-bottom: 40px; }
  </style>
</head>
<body>
  <div class="header-bar">
    <h1><span>RYDEX Admin API</span> <span class="badge">v1.0.0</span></h1>
    <div>
      <a href="?ui=scalar">✨ Pretty Scalar View</a>
      <a href="?format=json" target="_blank">📄 Raw OpenAPI JSON</a>
    </div>
  </div>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5.18.2/swagger-ui-bundle.js"></script>
  <script src="https://unpkg.com/swagger-ui-dist@5.18.2/swagger-ui-standalone-preset.js"></script>
  <script>
    window.onload = () => {
      window.ui = SwaggerUIBundle({
        url: window.location.pathname + '?format=json',
        dom_id: '#swagger-ui',
        deepLinking: true,
        presets: [
          SwaggerUIBundle.presets.apis,
          SwaggerUIStandalonePreset
        ],
        layout: "StandaloneLayout",
        displayRequestDuration: true,
        docExpansion: "list",
        filter: true,
        showExtensions: true,
        persistAuthorization: true
      });
    };
  </script>
</body>
</html>\`;

const SCALAR_HTML = \`<!doctype html>
<html>
  <head>
    <title>RYDEX Admin API — Modern Reference</title>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="icon" type="image/png" href="https://axdzpemhvtnshjivczeu.supabase.co/storage/v1/object/public/avatars/favicon.png" />
    <style>
      body { margin: 0; }
    </style>
  </head>
  <body>
    <script
      id="api-reference"
      data-url="./api-docs?format=json"
      data-proxy-url=""
      data-theme="purple"
      data-layout="modern">
    </script>
    <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
  </body>
</html>\`;

Deno.serve((req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const url = new URL(req.url);
  const accept = req.headers.get('accept') || '';
  const format = url.searchParams.get('format');
  const ui = url.searchParams.get('ui');

  if (format === 'json' || (accept.includes('application/json') && !accept.includes('text/html'))) {
    const base = (Deno.env.get('SUPABASE_URL') || 'https://axdzpemhvtnshjivczeu.supabase.co') + '/functions/v1';
    return new Response(JSON.stringify({ ...spec, servers: [{ url: base, description: 'Production' }] }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60' },
    });
  }

  if (ui === 'scalar') {
    return new Response(SCALAR_HTML, {
      headers: { ...corsHeaders, 'Content-Type': 'text/html; charset=utf-8' },
    });
  }

  return new Response(SWAGGER_HTML, {
    headers: { ...corsHeaders, 'Content-Type': 'text/html; charset=utf-8' },
  });
});
`;

// 2. Prepare swagger Edge Function code
const swaggerCode = `
const spec = ${JSON.stringify(openApiParsed)};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE',
};

Deno.serve((req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const base = (Deno.env.get('SUPABASE_URL') || 'https://axdzpemhvtnshjivczeu.supabase.co') + '/functions/v1';
  return new Response(JSON.stringify({ ...spec, servers: [{ url: base, description: 'Production' }] }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60' },
  });
});
`;

async function deploy() {
  console.log('🚀 Deploying updated api-docs and swagger Edge Functions...');

  // Update api-docs
  const resDocs = await fetch(`https://api.supabase.com/v1/projects/${project}/functions/api-docs`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ body: apiDocsCode, verify_jwt: false }),
  });
  const dataDocs = await resDocs.json();
  console.log('✅ api-docs deploy status:', dataDocs.status, 'version:', dataDocs.version);

  // Update swagger
  const resSwagger = await fetch(`https://api.supabase.com/v1/projects/${project}/functions/swagger`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ body: swaggerCode, verify_jwt: false }),
  });
  const dataSwagger = await resSwagger.json();
  console.log('✅ swagger deploy status:', dataSwagger.status, 'version:', dataSwagger.version);
}

deploy().catch(console.error);
