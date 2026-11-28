import { buildApp } from './bootstrap';
import { settings } from './config/config';
async function main() {
  const { app } = await buildApp();
  app.enableShutdownHooks();
  await app.listen(settings().port, settings().host);
}
void main();
