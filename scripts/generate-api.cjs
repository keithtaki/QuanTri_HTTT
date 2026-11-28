const fs = require('node:fs');
const path = require('node:path');
async function main() {
  const { buildApp } = require('../apps/api/dist/bootstrap.js');
  const { app, document } = await buildApp();
  fs.mkdirSync('docs/api', { recursive: true });
  fs.writeFileSync('docs/api/openapi.json', JSON.stringify(document, null, 2) + '\n');
  const { default: openapiTS, astToString } = await import('openapi-typescript');
  const ast = await openapiTS(document);
  const target = path.resolve('apps/web/src/shared/api/generated/schema.ts');
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, astToString(ast));
  await app.close();
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
