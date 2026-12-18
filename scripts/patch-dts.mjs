import { readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const esDir = fileURLToPath(new URL('../es', import.meta.url));

/** 把声明文件里的 ~ 别名改写为相对路径，使用方无需配置 paths */
const rewriteAlias = async (filePath) => {
  const content = await readFile(filePath, 'utf-8');
  const depth = relative(esDir, dirname(filePath))
    .split(sep)
    .filter(Boolean).length;
  const prefix = depth ? '../'.repeat(depth) : './';
  const next = content.replace(/(['"])~\//g, `$1${prefix}`);

  if (next !== content) {
    await writeFile(filePath, next, 'utf-8');
  }
};

const entries = await readdir(esDir, { recursive: true });
const declarationFiles = entries
  .filter((entry) => entry.endsWith('.d.ts'))
  .map((entry) => join(esDir, entry));

await Promise.all(declarationFiles.map(rewriteAlias));

// 让使用方在拿到 es/index.d.ts 时同时获得 AMap 全局命名空间
const entryFile = `${esDir}/index.d.ts`;
const reference = '/// <reference path="../types/index.d.ts" />\n';
const entryContent = await readFile(entryFile, 'utf-8');

if (!entryContent.startsWith(reference)) {
  await writeFile(entryFile, reference + entryContent, 'utf-8');
}
