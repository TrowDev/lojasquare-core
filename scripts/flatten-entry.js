const fs = require('fs');
const path = require('path');
const indexPath = path.resolve(__dirname, '..', 'dist', 'index.js');
let code = fs.readFileSync(indexPath, 'utf-8');

// Parse: var|const|let name = require("path")
const requirePattern = /(?:var|const|let)\s+(\w+)\s*=\s*require\(["']([^"']+)["']\)/g;
const varToPath = {};
const pathToVar = {};
let m;
while ((m = requirePattern.exec(code)) !== null) {
  varToPath[m[1]] = m[2];
  pathToVar[m[2]] = m[1];
}

// Collect all named exports from Object.defineProperty
const exportPattern = /Object\.defineProperty\s*\(\s*exports\s*,\s*["'](\w+)["']\s*,\s*\{[^}]*get:\s*(?:function\s*\(\)\s*\{?\s*return\s+(\w+)\.(\w+)\s*;?\s*\}?\s*)\s*\}/g;
const namedExports = {};
while ((m = exportPattern.exec(code)) !== null) namedExports[m[1]] = { moduleVar: m[2], prop: m[3] };

// Collect star exports
const starExports = [];
const starPattern = /__exportStar\s*\(\s*require\(["']([^"']+)["']\)\s*,\s*exports\s*\)/g;
while ((m = starPattern.exec(code)) !== null) starExports.push(m[1]);

// Also find all direct require() calls inside __exportStar
const directRequire = /require\(["']([^"']+)["']\)/g;
while ((m = directRequire.exec(code)) !== null) {
  const p = m[1];
  if (!pathToVar[p] && !starExports.includes(p)) {
    const usedIn = code.slice(Math.max(0, m.index - 100), m.index + m[0].length + 100);
    if (usedIn.includes('__exportStar') || usedIn.includes('__importStar')) {
      if (!starExports.includes(p)) starExports.push(p);
    }
  }
}

// Generate require statements - use original variable names but sorted logically
const reqLines = [];
const visited = new Set();
for (const [varname, modPath] of Object.entries(varToPath)) {
  if (!visited.has(varname)) {
    reqLines.push(`const ${varname} = require("${modPath}");`);
    visited.add(varname);
  }
}
for (const modPath of starExports) {
  if (![...Object.values(varToPath)].includes(modPath)) {
    const safeVar = modPath.replace(/[\/\.\-]/g, '_');
    reqLines.push(`const ${safeVar} = require("${modPath}");`);
    pathToVar[modPath] = safeVar;
  }
}

// Build the spread object
const spread = [];
for (const modPath of starExports) {
  const v = pathToVar[modPath];
  if (v) spread.push(`  ...${v}`);
}

for (const [exportName, info] of Object.entries(namedExports)) {
  spread.push(`  ${exportName}: ${info.moduleVar}.${info.prop}`);
}

// Also handle direct exports like: exports.configureLojaSquare = void 0;
// and exports.name = value (but skip void 0 and __esModule)
const directExport = /exports\.(\w+)\s*=\s*([\w\.]+)/g;
while ((m = directExport.exec(code)) !== null) {
  if (m[1] !== '__esModule' && m[2] !== 'void 0' && !namedExports[m[1]]) {
    // Check if this is already covered
    if (!spread.some(l => l.includes(`${m[1]}:`))) {
      spread.push(`  ${m[1]}: ${m[2]}`);
    }
  }
}

const newCode = [
  '"use strict";',
  '',
  ...reqLines,
  '',
  'module.exports = {',
  spread.join(',\n'),
  '};',
  ''
].join('\n');

fs.writeFileSync(indexPath, newCode);
console.log(`Flattened: ${indexPath}`);
console.log(`  requires: ${Object.keys(varToPath).length}`);
console.log(`  star exports: ${starExports.length}`);
console.log(`  named exports: ${Object.keys(namedExports).length}`);
