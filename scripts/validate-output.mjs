#!/usr/bin/env node
// Deterministic validator for the documentation the workflow writes.
//
// Checks the structure of every `usage.yml` and `index.md` under --out with no
// LLM involved, so the audit reports what a script measured instead of what the
// model that wrote the docs believes about them. It judges nothing that needs
// reading prose.
//
// Nothing the checks compare against is written down here. The sources are:
//   schemas/usage-contract.schema.yml          enums, written as `a | b | c`
//   config/quality-gates.yml                   required sections, gate ids, profiles
//   config/glossary.yml                        section titles by language
//   config/evidence-model.yml                  evidence levels
//   config/profiles/<id>.yml                   sidecars and front matter keys per profile
//   training/usage-playbooks/archetype-map.yml valid archetypes
//   <cache_dir>/extracted/<Component>.json     the real package name (`package`)
//
// Usage:
//   node scripts/validate-output.mjs --out <output_dir> [--cache <cache_dir>]
//                                    [--config <batch.config.yml>] [--json]
//
// Exit code: 0 when there is no blocker, 1 when there is at least one, 2 when
// the script cannot run (bad arguments, unreadable config).

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '..');

const EXIT_BLOCKERS = 1;
const EXIT_CANNOT_RUN = 2;
const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const ENUM_VALUE = /^[a-z][a-z0-9_-]*(?: \| [a-z][a-z0-9_-]*)+$/;
const SCALAR_TYPES = new Set(['string', 'boolean', 'integer', 'number', 'null']);
const NEEDS_VALIDATION = 'needs_validation';
const EXAMPLE_LIMIT = 5;

class CannotRun extends Error {}

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const norm = (name) => String(name).toLowerCase().replace(/[^a-z0-9]/g, '');
const firstLine = (text) => String(text).split('\n')[0];

// ---------------------------------------------------------------------------
// Boundary: arguments and spec files
// ---------------------------------------------------------------------------

const USAGE = `Usage: node scripts/validate-output.mjs --out <output_dir> [--cache <cache_dir>] [--config <batch.config.yml>] [--json]`;

function parseArgs(argv) {
  const args = { out: null, cache: null, config: null, json: false };
  const valueFlags = new Set(['out', 'cache', 'config']);
  for (let i = 0; i < argv.length; i++) {
    const [flag, inline] = argv[i].startsWith('--') ? argv[i].slice(2).split(/=(.*)/s) : [null];
    if (flag === 'help') {
      console.log(USAGE);
      process.exit(0);
    }
    if (flag === 'json' && inline === undefined) {
      args.json = true;
    } else if (valueFlags.has(flag)) {
      const value = inline ?? argv[++i];
      if (!value) throw new CannotRun(`--${flag} needs a value\n${USAGE}`);
      args[flag] = value;
    } else {
      throw new CannotRun(`unknown argument "${argv[i]}"\n${USAGE}`);
    }
  }
  if (!args.out) throw new CannotRun(`--out is required\n${USAGE}`);
  return args;
}

function readYaml(path) {
  try {
    return yaml.load(readFileSync(path, 'utf8')) ?? {};
  } catch (err) {
    throw new CannotRun(`cannot read ${relative(projectRoot, path) || path}: ${firstLine(err.message)}`);
  }
}

// Reads every `a | b | c` string of a schema as an enum and keys it by its
// path (`usage_contract.rules[].type`), so a new enum in the schema is
// validated without touching this file.
function collectEnums(node, path = [], found = new Map()) {
  if (typeof node === 'string') {
    const values = node.trim().split(' | ');
    if (ENUM_VALUE.test(node.trim()) && !values.some((value) => SCALAR_TYPES.has(value))) {
      found.set(path.join('.'), { path, values: new Set(values) });
    }
  } else if (Array.isArray(node)) {
    node.forEach((item) => collectEnums(item, [...path, '[]'], found));
  } else if (isObject(node)) {
    Object.entries(node).forEach(([key, value]) => collectEnums(value, [...path, key], found));
  }
  return found;
}

function collectGateIds(qualityGates) {
  const ids = new Set();
  const visit = (node) => {
    if (Array.isArray(node)) node.forEach((item) => isObject(item) && typeof item.id === 'string' && ids.add(item.id));
    else if (isObject(node)) Object.values(node).forEach(visit);
  };
  visit(qualityGates);
  return ids;
}

function loadSpecs(configPath, configGiven) {
  const read = (rel) => readYaml(join(projectRoot, rel));
  const gatesFile = read('config/quality-gates.yml');
  const qualityGates = gatesFile.quality_gates;
  const glossary = read('config/glossary.yml').glossary;
  const levels = read('config/evidence-model.yml').evidence_model?.levels;
  const archetypeMap = read('training/usage-playbooks/archetype-map.yml').archetype_map;
  const usageSchema = read('schemas/usage-contract.schema.yml');
  if (!qualityGates || !glossary || !levels || !archetypeMap) {
    throw new CannotRun('a spec file is missing its root key (quality_gates, glossary, evidence_model.levels or archetype_map)');
  }
  if (configGiven && !existsSync(configPath)) throw new CannotRun(`--config does not exist: ${configPath}`);
  const batchConfig = existsSync(configPath) ? readYaml(configPath) : {};

  const profiles = Object.fromEntries(
    Object.entries(gatesFile.profiles ?? {}).map(([id, entry]) => [id, readYaml(join(projectRoot, 'config', entry.path))]),
  );

  return {
    qualityGates,
    glossary,
    batchConfig,
    profiles,
    enums: collectEnums(usageSchema),
    evidenceLevels: new Set(Object.keys(levels)),
    archetypes: new Set([...Object.values(archetypeMap).map((entry) => entry.archetype), 'general']),
    gateIds: collectGateIds(qualityGates),
  };
}

function gate(specs, id) {
  if (!specs.gateIds.has(id)) throw new CannotRun(`config/quality-gates.yml defines no gate "${id}"`);
  return id;
}

// ---------------------------------------------------------------------------
// Discovery and parsing
// ---------------------------------------------------------------------------

// A unit is a folder that holds an index.md or a usage.yml. A root index.md
// next to unit folders is a navigation page, not a doc.
function discoverUnits(outDir) {
  const found = [];
  const walk = (dir) => {
    const entries = readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    const has = (name) => entries.some((entry) => entry.isFile() && entry.name === name);
    if (has('index.md') || has('usage.yml')) {
      found.push({
        dir,
        rel: relative(outDir, dir).split(sep).join('/'),
        usageFile: join(relative(outDir, dir), 'usage.yml').split(sep).join('/'),
        indexFile: join(relative(outDir, dir), 'index.md').split(sep).join('/'),
        folder: basename(dir),
        hasIndex: has('index.md'),
        hasUsage: has('usage.yml'),
        findings: [],
      });
    }
    for (const entry of entries) {
      if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== '_meta' && entry.name !== 'node_modules') {
        walk(join(dir, entry.name));
      }
    }
  };
  walk(outDir);
  if (found.length > 1 && found[0].rel === '') found.shift();
  return found;
}

function parseUsage(unit) {
  if (!unit.hasUsage) return { contract: null, error: null };
  try {
    const doc = yaml.load(readFileSync(join(unit.dir, 'usage.yml'), 'utf8'));
    return { doc, contract: isObject(doc) && isObject(doc.usage_contract) ? doc.usage_contract : null, error: null };
  } catch (err) {
    return { doc: null, contract: null, error: firstLine(err.message) };
  }
}

function parseIndex(unit) {
  if (!unit.hasIndex) return null;
  const lines = readFileSync(join(unit.dir, 'index.md'), 'utf8').replace(/^﻿/, '').split(/\r?\n/);
  const result = { fm: null, fmError: null, hasFrontMatter: false, lines, bodyStart: 0 };
  if (lines[0]?.trim() !== '---') return result;
  result.hasFrontMatter = true;
  const end = lines.findIndex((line, i) => i > 0 && line.trim() === '---');
  if (end === -1) {
    result.fmError = 'front matter is never closed with ---';
    return result;
  }
  result.bodyStart = end + 1;
  try {
    const fm = yaml.load(lines.slice(1, end).join('\n'));
    if (isObject(fm)) result.fm = fm;
    else result.fmError = 'front matter is not a mapping';
  } catch (err) {
    result.fmError = firstLine(err.message);
  }
  return result;
}

// Every body line with its 1-based number and whether it sits inside a fenced
// code block. The fence lines themselves are not yielded.
function* walkBody(index) {
  let fence = null;
  for (let i = index.bodyStart; i < index.lines.length; i++) {
    const line = index.lines[i];
    const marker = line.match(/^\s{0,3}(`{3,}|~{3,})/);
    if (marker) {
      if (!fence) fence = marker[1][0];
      else if (marker[1][0] === fence) fence = null;
      continue;
    }
    yield { text: line, number: i + 1, fenced: fence !== null };
  }
}

function* bodyLines(index) {
  for (const line of walkBody(index)) if (!line.fenced) yield line;
}

const HEADING = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/;

// The fenced code blocks that sit under the heading named by `names`, up to the
// next heading of the same or a higher level.
function codeSectionBlocks(index, names) {
  const blocks = [];
  let level = null;
  let block = null;
  const close = () => {
    if (block) blocks.push({ text: block.lines.join('\n'), startLine: block.start });
    block = null;
  };
  for (const { text, number, fenced } of walkBody(index)) {
    if (fenced) {
      if (level === null) continue;
      if (!block) block = { start: number, lines: [] };
      block.lines.push(text);
      continue;
    }
    close();
    const heading = text.match(HEADING);
    if (!heading) continue;
    if (level !== null && heading[1].length <= level) level = null;
    if (level === null && names.has(normalizeHeading(heading[2]))) level = heading[1].length;
  }
  close();
  return blocks;
}

function loadTruth(cacheDir, explicit) {
  const extracted = cacheDir && existsSync(join(cacheDir, 'extracted')) ? join(cacheDir, 'extracted') : null;
  if (!extracted) {
    if (explicit) throw new CannotRun(`--cache has no extracted/ folder: ${explicit}`);
    return { records: new Map(), unreadable: [], present: false };
  }
  const records = new Map();
  const unreadable = [];
  for (const file of readdirSync(extracted).filter((name) => name.endsWith('.json')).sort()) {
    try {
      const record = JSON.parse(readFileSync(join(extracted, file), 'utf8'));
      records.set(norm(basename(file, '.json')), record);
      if (record.component_name) records.set(norm(record.component_name), record);
    } catch {
      unreadable.push(file);
    }
  }
  return { records, unreadable, present: true };
}

// ---------------------------------------------------------------------------
// Checks. Each one appends findings to a unit, or to `repo` when it spans units.
// ---------------------------------------------------------------------------

const blocker = (id, message, location) => ({ id, severity: 'blocker', message, location });
const warning = (id, message, location) => ({ id, severity: 'warning', message, location });

function gateSeverity(id, profile, docType) {
  const overrides = profile?.overrides ?? {};
  const listed = (key) => (overrides[key] ?? []).some((entry) => entry.id === id);
  if (docType === 'component' && listed('ignore_for_component_runs')) return null;
  return listed('downgrade_to_warning') ? 'warning' : 'blocker';
}

function* valuesAt(node, path, trail) {
  if (path.length === 0) return;
  const [head, ...rest] = path;
  if (head === '[]') {
    if (!Array.isArray(node)) return;
    for (let i = 0; i < node.length; i++) {
      if (rest.length) yield* valuesAt(node[i], rest, `${trail}[${i}]`);
      else yield { value: node[i], where: `${trail}[${i}]` };
    }
    return;
  }
  if (!isObject(node)) return;
  const here = trail ? `${trail}.${head}` : head;
  if (rest.length === 0) yield { value: node[head], where: here };
  else if (node[head] !== undefined) yield* valuesAt(node[head], rest, here);
}

function enumFindings(doc, enums, file) {
  const out = [];
  for (const { path, values } of enums.values()) {
    for (const { value, where } of valuesAt(doc, path, '')) {
      if (typeof value === 'string' && values.has(value)) continue;
      const shown = value === undefined ? 'is missing' : `is ${JSON.stringify(value)}`;
      out.push(blocker('usage_enum_invalid', `${where} ${shown}, expected one of ${[...values].join(' | ')}`, `${file}#${where}`));
    }
  }
  return out;
}

function checkArchetype(value, specs, location) {
  if (typeof value === 'string' && specs.archetypes.has(value)) return [];
  const shown = value === undefined ? 'is missing' : `is ${JSON.stringify(value)}`;
  return [blocker('archetype_invalid', `archetype ${shown}, expected a value of training/usage-playbooks/archetype-map.yml or "general"`, location)];
}

function checkUsage(unit, specs) {
  const file = unit.usageFile;
  const { contract, doc, error } = unit.usage;
  if (error) return unit.findings.push(blocker('usage_yaml_invalid', `usage.yml does not parse: ${error}`, file));
  if (!contract) {
    const why = isObject(doc) ? 'has no `usage_contract` mapping at its root' : 'is empty or not a mapping';
    return unit.findings.push(blocker('usage_contract_missing', `usage.yml ${why}`, file));
  }
  unit.findings.push(...enumFindings(doc, specs.enums, file));
  unit.findings.push(...checkArchetype(contract.archetype, specs, `${file}#usage_contract.archetype`));
}

function resolveDocType(unit, fm) {
  if (fm?.type === 'component' || fm?.type === 'foundation') return fm.type;
  return unit.rel.split('/').includes('foundations') ? 'foundation' : 'component';
}

const normalizeHeading = (text) =>
  text
    .replace(/[’‘]/g, "'")
    .replace(/[*`]/g, '')
    .replace(/\s*:\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

function gatesForSection(typeConfig, sectionKey) {
  const paths = new Set(typeConfig.section_schema_paths?.[sectionKey]?.paths ?? []);
  return Object.entries(typeConfig.gate_schema_paths ?? {})
    .filter(([, path]) => typeof path === 'string' && paths.has(path))
    .map(([id]) => id);
}

function checkIndex(unit, specs, profile) {
  const file = unit.indexFile;
  const { index } = unit;
  if (index.fmError) unit.findings.push(blocker('front_matter_invalid', `front matter does not parse: ${index.fmError}`, file));
  else if (!index.hasFrontMatter) unit.findings.push(blocker('front_matter_invalid', 'index.md has no front matter', file));

  const fm = index.fm ?? {};
  const docType = unit.docType;
  const typeConfig = specs.qualityGates[docType];

  for (const key of ['type', ...(profile?.output_requirements?.frontmatter_fields ?? []).map((field) => field.key)]) {
    if (index.fm && fm[key] === undefined) unit.findings.push(warning('front_matter_field_missing', `front matter lacks \`${key}\``, `${file}#${key}`));
  }
  for (const key of ['category', 'status']) {
    const allowed = specs.enums.get(`usage_contract.${key}`)?.values;
    if (allowed && fm[key] !== undefined && !allowed.has(fm[key])) {
      unit.findings.push(blocker('usage_enum_invalid', `front matter ${key} is ${JSON.stringify(fm[key])}, expected one of ${[...allowed].join(' | ')}`, `${file}#${key}`));
    }
  }
  if (fm.archetype !== undefined) unit.findings.push(...checkArchetype(fm.archetype, specs, `${file}#archetype`));

  const supported = specs.glossary.supported_languages ?? [];
  const defaultLanguage = specs.glossary.language ?? 'en';
  let language = typeof fm.language === 'string' ? fm.language : defaultLanguage;
  if (!supported.includes(language)) {
    unit.findings.push(warning('front_matter_invalid', `language ${JSON.stringify(language)} is not one of ${supported.join(', ')}; section titles checked in ${defaultLanguage}`, `${file}#language`));
    language = defaultLanguage;
  }

  const headings = new Set();
  for (const { text } of bodyLines(index)) {
    const match = text.match(HEADING);
    if (match) headings.add(normalizeHeading(match[2]));
  }
  for (const key of typeConfig?.required_sections ?? []) {
    if ([...acceptedHeadings(specs, docType, key, language)].some((name) => headings.has(name))) continue;
    const gates = gatesForSection(typeConfig, key);
    const title = specs.glossary.section_titles?.[docType]?.[key]?.[language];
    const expected = title ? `"${title}"` : `"${key}"`;
    const message = `required section ${key} has no heading (expected ${expected})`;
    if (gates.length === 0) {
      unit.findings.push(blocker('missing_required_section', message, `${file}#${key}`));
      continue;
    }
    for (const id of gates) {
      const severity = gateSeverity(id, profile, docType);
      if (severity) unit.findings.push({ id, severity, message: `${message}, required by gate ${id}`, location: `${file}#${key}` });
    }
  }

  checkEvidenceLabels(unit, specs, file);

  if (docType === 'component' && typeConfig?.required_sections?.includes('code')) {
    const blocks = codeSectionBlocks(index, acceptedHeadings(specs, docType, 'code', language));
    unit.imports = codeImports(blocks, componentNames(unit));
  }
}

function acceptedHeadings(specs, docType, key, language) {
  const title = specs.glossary.section_titles?.[docType]?.[key]?.[language];
  return new Set([key, key.replace(/_/g, ' '), key.replace(/_/g, '-'), title].filter(Boolean).map(normalizeHeading));
}

const pascalCase = (name) => name.replace(/(^|[-_ ]+)(.)/g, (_, __, letter) => letter.toUpperCase());

function componentNames(unit) {
  const fm = unit.index?.fm ?? {};
  const names = [unit.usage.contract?.component, fm.component_name, fm.title, pascalCase(unit.folder)];
  return [...new Set(names.filter((name) => typeof name === 'string' && /^[A-Za-z_$][\w$]*$/.test(name)))];
}

// `import <clause> from '<spec>'`, whose clause is `Default`, `{ A, B as C }`,
// `* as NS` or a mix, and the bare `import '<spec>'`.
const IMPORT_FROM = /\bimport\s+(?:type\s+)?([\w\s{},*$]+?)\s+from\s*(['"])([^'"\n]+)\2/g;
const IMPORT_BARE = /(?:^|[\s;])import\s*(['"])([^'"\n]+)\1/g;

function importedNames(clause) {
  const names = new Set();
  const braces = clause.match(/\{([^}]*)\}/);
  if (braces) {
    for (const part of braces[1].split(',')) {
      const name = part.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0].trim();
      if (name) names.add(name);
    }
  }
  for (const part of clause.replace(/\{[^}]*\}/, '').split(',')) {
    const name = part.trim();
    if (name && !name.startsWith('*')) names.add(name);
  }
  return names;
}

const isRelative = (specifier) => specifier.startsWith('.') || specifier.startsWith('/');

// `@scope/name/sub/path` and `name/sub/path` both belong to the package before the sub path.
function packageOf(specifier) {
  const parts = specifier.split('/');
  return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}

// Only the imports that bring in the documented component count: the clause
// names it, or a segment of the specifier does (`@scope/react/button`). Other
// imports in a Code section (react, icons, utilities) say nothing about the
// package that ships the component.
function codeImports(blocks, names) {
  const wanted = new Set(names);
  const keys = new Set(names.map(norm));
  const namesComponent = (specifier) => specifier.split('/').some((segment) => keys.has(norm(segment)));
  const found = [];
  for (const { text, startLine } of blocks) {
    const lineOf = (offset) => startLine + text.slice(0, offset).split('\n').length - 1;
    const add = (specifier, offset) => found.push({ specifier, package: packageOf(specifier), line: lineOf(offset) });
    for (const match of text.matchAll(IMPORT_FROM)) {
      const specifier = match[3];
      if (isRelative(specifier)) continue;
      if ([...importedNames(match[1])].some((name) => wanted.has(name)) || namesComponent(specifier)) add(specifier, match.index);
    }
    for (const match of text.matchAll(IMPORT_BARE)) {
      if (!isRelative(match[2]) && namesComponent(match[2])) add(match[2], match.index);
    }
  }
  return found;
}

// An inline label is `[level · source]` with a level from config/evidence-model.yml.
function checkEvidenceLabels(unit, specs, file) {
  const levels = [...specs.evidenceLevels];
  const startsWithLevel = new RegExp(`^(${levels.join('|')})(?![\\w])`, 'i');
  const strict = /^(\S+) · (\S.*)$/;
  let valid = 0;
  for (const { text, number } of bodyLines(unit.index)) {
    const prose = text.replace(/`[^`]*`/g, '');
    for (const match of prose.matchAll(/\[([^\[\]]+)\](?![(\[])/g)) {
      const inner = match[1].trim();
      const labelled = strict.exec(inner);
      if (labelled && specs.evidenceLevels.has(labelled[1])) {
        valid++;
      } else if (labelled) {
        unit.findings.push(blocker('evidence_label_invalid', `"[${inner}]" has the [level · source] shape but its level is not one of ${levels.join(', ')}`, `${file}:${number}`));
      } else if (startsWithLevel.test(inner)) {
        unit.findings.push(warning('evidence_label_malformed', `"[${inner}]" starts with an evidence level but is not written [level · source]`, `${file}:${number}`));
      }
    }
  }
  if (valid === 0) unit.findings.push(warning('evidence_label_missing', 'index.md has no inline evidence label [level · source]', file));
}

function checkSidecar(unit, specs, profile) {
  if (unit.hasUsage && !unit.hasIndex) {
    unit.findings.push(blocker('index_missing', 'usage.yml has no sibling index.md', unit.usageFile));
  }
  if (!unit.hasIndex || unit.hasUsage || unit.docType !== 'component') return;
  const sidecars = profile?.output_requirements?.sidecar_files ?? [];
  if (!sidecars.some((sidecar) => sidecar.path === 'usage.yml')) return;
  const id = gate(specs, 'machine_contract_missing');
  const severity = gateSeverity(id, profile, unit.docType);
  if (severity) unit.findings.push({ id, severity, message: `profile ${profile.profile?.id} requires a usage.yml next to index.md and none exists`, location: unit.indexFile });
}

function checkRuleIds(units) {
  const seen = new Map();
  for (const unit of units) {
    const rules = unit.usage.contract?.rules;
    if (!Array.isArray(rules)) continue;
    const file = unit.usageFile;
    rules.forEach((rule, i) => {
      const id = isObject(rule) ? rule.id : undefined;
      const location = `${file}#usage_contract.rules[${i}].id`;
      if (typeof id !== 'string' || !KEBAB_CASE.test(id)) {
        const shown = id === undefined ? 'is missing' : `is ${JSON.stringify(id)}`;
        unit.findings.push(blocker('rule_id_invalid', `rule id ${shown}, expected kebab-case`, location));
        return;
      }
      if (!seen.has(id)) seen.set(id, []);
      seen.get(id).push({ unit, location });
    });
  }
  for (const [id, uses] of seen) {
    if (uses.length < 2) continue;
    for (const { unit, location } of uses) {
      const others = uses.filter((use) => use.location !== location).map((use) => use.location);
      const shown = others.slice(0, EXAMPLE_LIMIT).join(', ') + (others.length > EXAMPLE_LIMIT ? `, and ${others.length - EXAMPLE_LIMIT} more` : '');
      unit.findings.push(blocker('rule_id_duplicate', `rule id "${id}" is used ${uses.length} times in the output, also at ${shown}`, location));
    }
  }
}

function checkReferences(units) {
  const documented = new Set();
  for (const unit of units) {
    documented.add(norm(unit.folder));
    for (const name of [unit.usage.contract?.component, unit.index?.fm?.component_name]) if (name) documented.add(norm(name));
  }
  const unresolved = (value) => typeof value === 'string' && norm(value) !== 'none' && !documented.has(norm(value));
  for (const unit of units) {
    const contract = unit.usage.contract;
    if (!contract) continue;
    const file = unit.usageFile;
    const report = (value, where) => {
      const why = /,| or | and /.test(value) ? 'is a list or a phrase, the schema expects one component name' : 'is not a documented component of this output';
      unit.findings.push(warning('component_reference_unresolved', `"${value}" ${why}`, `${file}#${where}`));
    };
    (Array.isArray(contract.do_not_use_when) ? contract.do_not_use_when : []).forEach((entry, i) => {
      if (unresolved(entry?.use_instead)) report(entry.use_instead, `usage_contract.do_not_use_when[${i}].use_instead`);
    });
    (Array.isArray(contract.alternatives) ? contract.alternatives : []).forEach((entry, i) => {
      if (unresolved(entry?.component)) report(entry.component, `usage_contract.alternatives[${i}].component`);
    });
    (Array.isArray(contract.rules) ? contract.rules : []).forEach((rule, i) => {
      (Array.isArray(rule?.alternatives) ? rule.alternatives : []).forEach((name, j) => {
        if (unresolved(name)) report(name, `usage_contract.rules[${i}].alternatives[${j}]`);
      });
    });
  }
}

const slashed = (path) => path.replace(/\\/g, '/').replace(/^\.\//, '');
const samePath = (a, b) => slashed(a) === slashed(b);

// The record is found by component name, which a cache from another design
// system can share (two systems both have a Button). When the doc names its
// source_file and the record names a different one, the record is not evidence
// about this doc.
function lookupTruth(unit, truth) {
  for (const name of [unit.usage.contract?.component, unit.folder, unit.index?.fm?.component_name]) {
    const record = name && truth.records.get(norm(name));
    if (!record) continue;
    const declared = unit.index?.fm?.source_file;
    if (typeof declared === 'string' && typeof record.source_file === 'string' && !samePath(declared, record.source_file)) {
      return { record: null, foreign: { declared, found: record.source_file } };
    }
    return { record, foreign: null };
  }
  return { record: null, foreign: null };
}

const tally = (names) => {
  const counts = new Map();
  names.forEach((name) => counts.set(name, (counts.get(name) ?? 0) + 1));
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
};
const formatTally = (entries) => entries.map(([name, count]) => `${name} (${count})`).join(', ');

const concrete = (name) => typeof name === 'string' && name !== '' && name !== NEEDS_VALIDATION;
const NO_PRE_PASS = { record: null, foreign: null, reason: 'profile has no code pre-pass' };

// A package is cited by usage.yml and by the imports of the Code section of
// index.md. Per-component findings go to the unit, cross-component ones to
// `repo`. Returns the counts the summary prints.
function checkPackages(units, truth, specs, repo) {
  const id = gate(specs, 'code_package_unverified');
  const manifests = new Map();
  const unverifiable = [];
  const foreign = [];
  let verified = 0;

  for (const unit of units) {
    const contract = unit.usage.contract;
    if (!contract && unit.imports.length === 0) continue;
    const usageCited = contract ? (typeof contract.package === 'string' && contract.package !== '' ? contract.package : null) : undefined;
    const importPackages = [...new Set(unit.imports.map((entry) => entry.package))];
    const citedNames = [...(contract ? [usageCited ?? '(none)'] : []), ...importPackages];

    const lookup = unit.profile?.pre_pass === 'none' ? NO_PRE_PASS : lookupTruth(unit, truth);
    const { record, foreign: mismatch } = lookup;
    if (mismatch) foreign.push({ unit, ...mismatch });
    const hasPackageField = record && Object.hasOwn(record, 'package');
    const truthName = record?.package?.name;
    const explicitNull = hasPackageField && record.package === null;

    if (typeof truthName === 'string' && truthName !== '') {
      if (contract && usageCited !== truthName) {
        unit.findings.push(blocker(id, `usage.yml cites package ${usageCited ? JSON.stringify(usageCited) : '(none)'}, the extracted JSON has ${JSON.stringify(truthName)} (manifest ${record.package.manifest})`, `${unit.usageFile}#usage_contract.package`));
      }
      const manifest = record.package.manifest ?? '(no manifest)';
      if (!manifests.has(manifest)) manifests.set(manifest, []);
      citedNames.forEach((name) => manifests.get(manifest).push({ unit, cited: name }));
    } else if (explicitNull && contract && usageCited !== NEEDS_VALIDATION) {
      unit.findings.push(blocker(id, `the extracted JSON has package: null (no package.json found), so usage.yml must cite ${NEEDS_VALIDATION}, it cites ${usageCited ? JSON.stringify(usageCited) : '(none)'}`, `${unit.usageFile}#usage_contract.package`));
    }

    for (const entry of unit.imports.filter((one, i, all) => all.findIndex((other) => other.package === one.package) === i)) {
      const reasons = [];
      if (typeof truthName === 'string' && truthName !== '' && packageOf(truthName) !== entry.package) {
        reasons.push(`the extracted JSON has package ${JSON.stringify(truthName)}`);
      }
      if (explicitNull && entry.package !== NEEDS_VALIDATION) reasons.push('the extracted JSON has package: null (no package.json found)');
      if (concrete(usageCited) && packageOf(usageCited) !== entry.package) reasons.push(`usage.yml cites ${JSON.stringify(usageCited)}`);
      if (reasons.length) {
        unit.findings.push(blocker(id, `index.md imports from ${JSON.stringify(entry.specifier)}, but ${reasons.join(' and ')}`, `${unit.indexFile}:${entry.line}`));
      }
    }

    if ((typeof truthName === 'string' && truthName !== '') || explicitNull) {
      verified++;
    } else {
      const reason = lookup.reason ?? (mismatch ? 'extracted JSON is for another source_file' : record ? 'JSON has no package field' : 'no extracted JSON');
      unverifiable.push({ unit, names: [...new Set([usageCited, ...importPackages].filter(concrete))], reason });
    }
  }

  for (const [manifest, members] of manifests) {
    const names = tally(members.map((member) => member.cited));
    if (names.length > 1) {
      repo.push(blocker(id, `components that share manifest ${manifest} cite ${names.length} different packages: ${formatTally(names)}`, manifest));
    }
  }

  if (foreign.length) {
    const examples = foreign
      .slice(0, EXAMPLE_LIMIT)
      .map((entry) => `${entry.unit.name} (doc ${entry.declared}, JSON ${entry.found})`)
      .join('; ');
    repo.push(
      warning(
        'extracted_json_foreign',
        `${foreign.length} components have an extracted JSON for a different source_file than their front matter, so the JSON was not used as evidence. Either the cache belongs to another design system or run, or the doc cites the wrong source_file. Examples: ${examples}`,
        'extracted/',
      ),
    );
  }

  const citedNames = unverifiable.flatMap((entry) => entry.names);
  const names = tally(citedNames);
  if (names.length > 1) {
    const reasons = tally(unverifiable.map((entry) => entry.reason));
    const extractable = unverifiable.some((entry) => entry.reason !== NO_PRE_PASS.reason);
    repo.push(
      warning(
        'package_names_diverge',
        `${unverifiable.filter((entry) => entry.names.length).length} components with no extracted package to compare against cite ${names.length} different package names: ${formatTally(names)}. Reason (${formatTally(reasons)})${extractable ? '. Extract with the current scripts/extract-code.mjs and pass --cache to verify them' : ''}`,
        'usage_contract.package',
      ),
    );
  }
  return { verified, notVerifiable: unverifiable.length };
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

function collect(units, repo) {
  const all = [];
  for (const unit of units) {
    for (const finding of unit.findings) all.push({ ...finding, component: unit.name });
  }
  for (const finding of repo) all.push({ ...finding, component: null });
  return all;
}

function summarize(units, all, packageCheck) {
  const byCheck = new Map();
  for (const finding of all) {
    const key = `${finding.severity}|${finding.id}`;
    if (!byCheck.has(key)) byCheck.set(key, { id: finding.id, severity: finding.severity, findings: 0, components: new Set() });
    const entry = byCheck.get(key);
    entry.findings++;
    if (finding.component) entry.components.add(finding.component);
  }
  const withBlockers = units.filter((unit) => unit.findings.some((f) => f.severity === 'blocker')).length;
  const withFindings = units.filter((unit) => unit.findings.length > 0).length;
  return {
    components: units.length,
    with_blockers: withBlockers,
    with_warnings_only: withFindings - withBlockers,
    clean: units.length - withFindings,
    blockers: all.filter((f) => f.severity === 'blocker').length,
    warnings: all.filter((f) => f.severity === 'warning').length,
    package_check: { verified: packageCheck.verified, not_verifiable: packageCheck.notVerifiable },
    by_check: [...byCheck.values()]
      .map((entry) => ({ id: entry.id, severity: entry.severity, findings: entry.findings, components: entry.components.size }))
      .sort((a, b) => (a.severity === b.severity ? b.findings - a.findings || a.id.localeCompare(b.id) : a.severity === 'blocker' ? -1 : 1)),
  };
}

function renderText(args, shown, units, repo, summary, exitCode) {
  const out = [`validate-output: ${summary.components} component docs under ${args.out}`, ''];
  const block = (title, findings) => {
    if (findings.length === 0) return;
    out.push(title);
    for (const finding of findings.filter((f) => f.severity === 'blocker')) out.push(`  BLOCKER  ${finding.id}  ${finding.message}  [${finding.location}]`);
    for (const finding of findings.filter((f) => f.severity === 'warning')) out.push(`  warning  ${finding.id}  ${finding.message}  [${finding.location}]`);
    out.push('');
  };
  for (const unit of units) block(`${unit.name}  (${unit.rel || '.'})`, unit.findings);
  block('(repo-wide)', repo);

  out.push('Summary');
  out.push(`  components: ${summary.components} (${summary.with_blockers} with blockers, ${summary.with_warnings_only} with warnings only, ${summary.clean} clean)`);
  out.push(`  package check: ${summary.package_check.verified} verified against the extracted JSON, ${summary.package_check.not_verifiable} not verifiable (cache ${shown.cache}, config ${shown.config})`);
  out.push(`  blockers: ${summary.blockers}, warnings: ${summary.warnings}`);
  if (summary.by_check.length) {
    const width = Math.max(...summary.by_check.map((entry) => entry.id.length), 5);
    out.push(`  ${'check'.padEnd(width)}  severity  findings  components`);
    for (const entry of summary.by_check) {
      out.push(`  ${entry.id.padEnd(width)}  ${entry.severity.padEnd(8)}  ${String(entry.findings).padEnd(8)}  ${entry.components}`);
    }
  }
  out.push('', `Result: ${exitCode === 0 ? 'PASS' : 'FAIL'} (exit ${exitCode})`);
  return out.join('\n');
}

// ---------------------------------------------------------------------------

function run(argv) {
  const args = parseArgs(argv);
  const outDir = resolve(process.cwd(), args.out);
  if (!existsSync(outDir) || !statSync(outDir).isDirectory()) throw new CannotRun(`--out is not a folder: ${args.out}`);

  const configPath = args.config ? resolve(process.cwd(), args.config) : join(projectRoot, 'config/batch.config.yml');
  const specs = loadSpecs(configPath, Boolean(args.config));
  const cacheSetting = args.cache ?? specs.batchConfig.cache_dir ?? './.cache';
  const cacheDir = args.cache ? resolve(process.cwd(), args.cache) : resolve(projectRoot, cacheSetting);
  const truth = loadTruth(cacheDir, args.cache);
  const shown = { cache: truth.present ? cacheSetting : `${cacheSetting} (not found)`, config: args.config ?? 'config/batch.config.yml' };

  const units = discoverUnits(outDir);
  if (units.length === 0) throw new CannotRun(`no index.md or usage.yml found under ${args.out}`);

  const repo = truth.unreadable.map((file) => warning('extracted_json_unreadable', `${file} in the extraction cache is not valid JSON and was ignored`, `extracted/${file}`));
  for (const unit of units) {
    unit.usage = parseUsage(unit);
    unit.index = parseIndex(unit);
    unit.name = unit.usage.contract?.component ?? unit.index?.fm?.component_name ?? unit.folder;
    unit.docType = resolveDocType(unit, unit.index?.fm);
    unit.imports = [];
  }
  for (const unit of units) {
    const profileId = unit.index?.fm?.profile ?? specs.batchConfig.profile;
    const declared = specs.profiles[profileId];
    if (unit.index && profileId && !declared) {
      unit.findings.push(warning('profile_unknown', `profile ${JSON.stringify(profileId)} is not defined in config/quality-gates.yml`, `${unit.indexFile}#profile`));
    }
    const profile = declared?.profile?.applies_to?.includes(unit.docType) ? declared : null;
    unit.profile = profile;
    if (unit.hasUsage) checkUsage(unit, specs);
    if (unit.hasIndex) checkIndex(unit, specs, profile);
    checkSidecar(unit, specs, profile);
  }
  checkRuleIds(units);
  checkReferences(units);
  const packageCheck = checkPackages(units, truth, specs, repo);

  const all = collect(units, repo);
  const summary = summarize(units, all, packageCheck);
  const exitCode = summary.blockers > 0 ? EXIT_BLOCKERS : 0;

  if (args.json) {
    const json = {
      out: args.out,
      cache: shown.cache,
      config: shown.config,
      exit_code: exitCode,
      pass: exitCode === 0,
      summary,
      blockers: all.filter((f) => f.severity === 'blocker'),
      warnings: all.filter((f) => f.severity === 'warning'),
      components: units.map((unit) => ({
        name: unit.name,
        path: unit.rel || '.',
        blockers: unit.findings.filter((f) => f.severity === 'blocker').length,
        warnings: unit.findings.filter((f) => f.severity === 'warning').length,
      })),
    };
    console.log(JSON.stringify(json, null, 2));
  } else {
    console.log(renderText(args, shown, units, repo, summary, exitCode));
  }
  return exitCode;
}

try {
  process.exitCode = run(process.argv.slice(2));
} catch (err) {
  if (!(err instanceof CannotRun)) throw err;
  console.error(`validate-output: ${err.message}`);
  process.exitCode = EXIT_CANNOT_RUN;
}
