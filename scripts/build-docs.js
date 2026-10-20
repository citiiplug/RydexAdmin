import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import converter from 'api-spec-converter';
import prettySwag from 'pretty-swag';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const openapiPath = path.join(rootDir, 'supabase/functions/_shared/openapi.json');
const outputPath = path.join(rootDir, 'public/pretty-swag.html');

console.log('🔄 Converting OpenAPI 3.0 to Swagger 2.0...');
const openapi = JSON.parse(fs.readFileSync(openapiPath, 'utf8'));

converter.convert({
  from: 'openapi_3',
  to: 'swagger_2',
  source: openapi
}).then(converted => {
  const swagger2 = converted.spec;
  console.log('✨ Generating pretty-swag HTML...');

  prettySwag.run(swagger2, outputPath, {
    format: 'singleFile',
    markdown: true,
    fixedNav: true,
    theme: {
      default: 'indigo',
      GET: 'blue',
      POST: 'indigo',
      DELETE: 'red',
      PUT: 'amber'
    }
  }, (err) => {
    if (err) {
      console.error('❌ Failed to generate pretty-swag:', err);
      process.exit(1);
    }
    console.log(`✅ Pretty-swag documentation generated successfully at: ${outputPath}`);
  });
}).catch(err => {
  console.error('❌ Conversion failed:', err);
  process.exit(1);
});
