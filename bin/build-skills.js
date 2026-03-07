#!/usr/bin/env node

import { execSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';

const [, , skillName] = process.argv;

if (!skillName) {
  console.error('用法：node bin/build.js <skill-name>');
  console.error('示例：node bin/build.js bazi');
  process.exit(1);
}

// 先编译 TS
console.log(`编译 ${skillName}...`);
execSync('npm run clean', { stdio: 'inherit' });
execSync(`npx tsc --build packages/${skillName}`, { stdio: 'inherit' });
console.log();

const ROOT = new URL('..', import.meta.url).pathname;
const PACKAGES_DIR = join(ROOT, 'packages');
const SKILLS_DIR = join(ROOT, 'skills');

const pkg = skillName;
const pkgPath = join(PACKAGES_DIR, pkg);
const scriptsPath = join(pkgPath, 'scripts');
const skillMdPath = join(pkgPath, 'SKILL.md');
const packageJsonPath = join(pkgPath, 'package.json');
const outputDir = join(SKILLS_DIR, pkg);

// 检查 package 目录是否存在
if (!statSync(pkgPath).isDirectory()) {
  console.error(`错误：找不到 package '${pkg}'`);
  process.exit(1);
}

// 检查 scripts 目录是否存在
if (!statSync(scriptsPath).isDirectory()) {
  console.error(`错误：${pkg} 缺少 scripts 目录`);
  process.exit(1);
}

// 检查 SKILL.md 是否存在
if (!statSync(skillMdPath).isFile()) {
  console.error(`错误：${pkg} 缺少 SKILL.md`);
  process.exit(1);
}

// 清理并创建输出目录
rmSync(outputDir, { recursive: true, force: true });
mkdirSync(outputDir, { recursive: true });
mkdirSync(join(outputDir, 'scripts'), { recursive: true });

// 只复制 scripts 目录下的 .js 文件
const scripts = readdirSync(scriptsPath);
for (const script of scripts) {
  if (script.endsWith('.js')) {
    const srcPath = join(scriptsPath, script);
    const destPath = join(outputDir, 'scripts', script);
    copyFileSync(srcPath, destPath);
    console.log(`复制：${script} -> skills/${pkg}/scripts/${script}`);
  }
}

// 复制 SKILL.md
const skillMdDest = join(outputDir, 'SKILL.md');
copyFileSync(skillMdPath, skillMdDest);
console.log(`复制：SKILL.md -> skills/${pkg}/SKILL.md`);

// 复制 package.json 到输出目录（与 scripts 同级）
const packageJsonDest = join(outputDir, 'package.json');
copyFileSync(packageJsonPath, packageJsonDest);
console.log(`复制：package.json -> skills/${pkg}/package.json`);

console.log(`\n✓ ${pkg} 打包完成`);
