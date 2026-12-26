import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const revision = 'cf8b88f5d239e1bea18afd741db2f33c71b789d1'; // openaa-ui 0.25.0
const files = ["navigation.css","subnav.css","controls.css","feedback.css","toast.js","dialog.css","dialog.js","lightbox.css","lightbox.js","scripts/actions.js","themes/config.json","themes/theme.css","themes/theme.js","floating-navigation.css","floating-navigation.js","install.css","scripts/install.js","tokens.css","layout.css","header.css","footer.css","content.css","sites.json","icons/grid.svg","icons/share.svg","assets/brand/logo.png","assets/brand/logo.webp","assets/brand/favicon.ico","assets/brand/favicon/favicon-16x16.png","assets/brand/favicon/favicon-32x32.png","assets/brand/favicon/apple-touch-icon.png","assets/brand/favicon/android-chrome-192x192.png","assets/brand/favicon/android-chrome-512x512.png","assets/brand/favicon/favicon.ico"];
for (const path of files) {
  const dest = path.startsWith('assets/brand/') ? 'public/'+path.slice('assets/brand/'.length) : 'public/openaa-ui/'+path;
  const response = await fetch('https://raw.githubusercontent.com/alititi-jackie/openaa-ui/'+revision+'/'+path);
  if (!response.ok) throw new Error('OpenAA UI sync failed: '+path+' '+response.status);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (!bytes.length) throw new Error('Empty OpenAA UI asset: '+path);
  const target = resolve(root,dest);
  await mkdir(dirname(target),{recursive:true});
  await writeFile(target,bytes);
  if (path.startsWith('icons/')) {
    const name = path.split('/')[1].replace('.svg', '');
    await writeFile(resolve(root, 'lib/openaa-' + name + '.json'), JSON.stringify(bytes.toString('utf8')) + '\n');
  }
  if (path === 'themes/config.json') {
    const config = JSON.parse(bytes.toString('utf8'));
    await writeFile(resolve(dirname(target), 'config.js'), 'window.OpenAAThemeConfig=' + JSON.stringify(config) + ';');
  }
  if (path === 'sites.json') {
    const config = resolve(root,'lib/openaa-sites.json');
    await mkdir(dirname(config),{recursive:true});
    await writeFile(config,bytes);
  }
}
console.log('OpenAA UI synced:',revision);

const aboutResponse = await fetch('https://raw.githubusercontent.com/alititi-jackie/openaa-ui/'+revision+'/about.json');
if (!aboutResponse.ok) throw new Error('OpenAA UI sync failed: about.json');
await writeFile(resolve(root,'lib/openaa-about.json'), Buffer.from(await aboutResponse.arrayBuffer()));
