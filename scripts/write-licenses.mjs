import { copyFile, mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const directory = 'static/licenses';
const packages = [
  '@fontsource-variable/dm-sans', '@fontsource/instrument-serif',
  '@sveltejs/kit', 'svelte', 'clsx', 'devalue', 'esm-env', 'minisearch', 'yaml',
];

export async function writeLicenses() {
  await mkdir(directory, { recursive: true });
  await Promise.all([
    copyFile('LICENSE', join(directory, 'MIT.txt')),
    copyFile('CONTENT-LICENSE.md', join(directory, 'content.md')),
    ...packages.map(async (name) => {
      const root = join('node_modules', name);
      const license = (await readdir(root)).find((file) => /^license(?:\.(?:md|txt))?$/iu.test(file));
      if (!license) throw new Error('Missing license for ' + name);
      await copyFile(join(root, license), join(directory, name.replace(/^@/u, '').replaceAll('/', '-') + '.txt'));
    }),
  ]);
}
