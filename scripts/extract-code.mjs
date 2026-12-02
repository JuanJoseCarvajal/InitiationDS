#!/usr/bin/env node
// Deterministic React/TypeScript component API extractor.
//
// Reads config/batch.config.yml, walks the configured globs in
// ds_repo_path, runs react-docgen-typescript on each match, and writes
// one JSON file per component to <cache_dir>/extracted/<ComponentName>.json.
//
// Files are visited in relative-path order. When two files claim the same
// component name, the first one owns it and every later one is recorded in
// extracted-index.json as `name-collision` instead of overwriting the JSON.
//
// Output shape matches the `code.api` section of
// schemas/component-doc.schema.yml so agents can consume it as
// authoritative (no LLM re-parsing).
//
// Usage:
//   node scripts/extract-code.mjs [--config path/to/batch.config.yml]

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve, basename, isAbsolute, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { glob } from 'glob';
import yaml from 'js-yaml';
import * as docgen from 'react-docgen-typescript';
import * as reactDocgen from 'react-docgen';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '..');
// Babel resolves a preset given by name from process.cwd(), which breaks when
// the script is not launched from scripts/. An absolute path does not.
const typescriptPreset = createRequire(import.meta.url).resolve('@babel/preset-typescript');

function parseArgs() {
  const args = process.argv.slice(2);
  let configPath = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--config' && args[i + 1]) {
      configPath = args[i + 1];
      i++;
    }
  }
  // If user supplied --config, resolve against CWD (so both absolute and
  // CWD-relative paths work). Otherwise default to projectRoot/config/...
  if (configPath) {
    configPath = resolve(process.cwd(), configPath);
  } else {
    configPath = resolve(projectRoot, 'config/batch.config.yml');
  }
  return { configPath };
}

function loadConfig(configPath) {
  if (!existsSync(configPath)) {
    throw new Error(`Config not found: ${configPath}`);
  }
  const raw = readFileSync(configPath, 'utf8');
  const cfg = yaml.load(raw);
  if (!cfg.ds_repo_path) {
    throw new Error('ds_repo_path is required in batch config');
  }
  cfg.ds_repo_path = resolve(projectRoot, cfg.ds_repo_path);
  if (!existsSync(cfg.ds_repo_path)) {
    throw new Error(`ds_repo_path does not exist: ${cfg.ds_repo_path}`);
  }
  cfg.component_globs = cfg.component_globs || ['src/components/**/index.tsx'];
  cfg.exclude_patterns = cfg.exclude_patterns || [];
  cfg.output_dir = resolve(projectRoot, cfg.output_dir || './output');
  cfg.cache_dir = resolve(projectRoot, cfg.cache_dir || './.cache');
  return cfg;
}

function findTsconfig(dsRepoPath, explicitPath) {
  if (explicitPath) {
    const abs = resolve(dsRepoPath, explicitPath);
    if (existsSync(abs)) return abs;
    throw new Error(`tsconfig_path does not exist: ${abs}`);
  }
  // Search common locations. Prefer package-level tsconfigs first because
  // monorepo root tsconfigs often use `references` with empty `files` and
  // do not actually compile sources.
  const candidates = [
    'packages/react/tsconfig.json',
    'packages/components/tsconfig.json',
    'packages/ui/tsconfig.json',
    'tsconfig.json',
    'tsconfig.build.json',
  ];
  for (const name of candidates) {
    const p = join(dsRepoPath, name);
    if (existsSync(p)) return p;
  }
  return null;
}

function pascalCase(str) {
  return str
    .replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ''))
    .replace(/^./, (c) => c.toUpperCase());
}

function deriveComponentName(filePath, dsRepoPath) {
  const rel = relative(dsRepoPath, filePath);
  const segments = rel.split('/').filter(Boolean);
  let raw;
  // <root>/<...>/<component-name>/index.tsx  →  use parent folder
  if (segments.length >= 2 && /^index\.(tsx?|jsx?)$/.test(segments.at(-1))) {
    raw = segments.at(-2);
  } else {
    // <root>/<...>/<component-name>.tsx  →  use file name
    raw = basename(segments.at(-1), '.tsx').replace(/\.(tsx?|jsx?)$/, '');
  }
  // Files in the repo are kebab-case (button.tsx) but React components are
  // PascalCase (Button). Normalize so we can match against displayName and
  // the kebab form is still recoverable via toKebabCase().
  return pascalCase(raw);
}

function toKebabCase(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
}

function nameCollision(componentName, sourceFile, claimedName, owner) {
  return {
    name: componentName,
    status: 'name-collision',
    out: null,
    kebab: toKebabCase(componentName),
    source_file: sourceFile,
    extraction_error: `component name "${claimedName}" is already owned by ${owner}; this file was not extracted`,
  };
}

function categoryGuess(componentName, filePath) {
  const n = componentName.toLowerCase();
  const path = filePath.toLowerCase();
  if (/button|link|cta|action/.test(n)) return 'action';
  if (/input|field|textarea|select|checkbox|radio|switch|toggle|combobox|date/.test(n)) return 'input';
  if (/nav|menu|tab|breadcrumb|pagination|stepper/.test(n)) return 'navigation';
  if (/toast|alert|banner|notification|snackbar|badge|progress|spinner|skeleton/.test(n)) return 'feedback';
  if (/modal|dialog|drawer|popover|tooltip|sheet|overlay/.test(n)) return 'overlay';
  if (/table|list|card|grid|tree/.test(n)) return 'data';
  if (/stack|flex|box|container|divider|spacer/.test(n)) return 'layout';
  if (/ai|chat|prompt|agent/.test(n) || /\/ai\//.test(path)) return 'ai';
  return 'utility';
}

function unquote(literal) {
  const text = String(literal);
  const quote = text[0];
  return text.length >= 2 && /['"`]/.test(quote) && text.at(-1) === quote ? text.slice(1, -1) : text;
}

// Members of a literal union such as 'sm' | 'md' | 'lg', or null for any other
// type. `type` stays "enum" (or "union"), so `values` is the only place the
// members survive, and the source_hash needs them to notice an added member.
function literalMembers(type) {
  if (!Array.isArray(type?.value)) return null;
  return type.value.map((member) => unquote(member.value));
}

function normalizeProp(prop) {
  return {
    name: prop.name,
    type: prop.type?.name ?? prop.type?.raw ?? 'unknown',
    values: literalMembers(prop.type),
    default: prop.defaultValue?.value ?? '',
    required: !!prop.required,
    description: (prop.description || '').trim(),
    deprecated: prop.tags?.deprecated ? String(prop.tags.deprecated) : null,
  };
}

// react-docgen reports a literal union as tsType.elements; hand them over in the
// react-docgen-typescript shape ({ value: [{ value }] }) that literalMembers reads.
function literalUnionValue(tsType) {
  const elements = tsType?.name === 'union' ? tsType.elements : null;
  if (!elements?.length || !elements.every((element) => element.name === 'literal')) return undefined;
  return elements.map((element) => ({ value: element.value }));
}

// react-docgen v7 returns a different shape than react-docgen-typescript.
// Normalize it into the same {props: {<name>: {...}}, displayName, description}
// shape so the rest of the extractor does not need to branch.
function normalizeReactDocgenComponent(c) {
  const props = {};
  for (const [name, raw] of Object.entries(c.props || {})) {
    props[name] = {
      name,
      required: !!raw.required,
      description: raw.description || '',
      defaultValue: raw.defaultValue ? { value: String(raw.defaultValue.value).replace(/^['"]|['"]$/g, '') } : null,
      type: {
        name: raw.tsType?.name || raw.flowType?.name || raw.type?.name || 'unknown',
        raw: raw.tsType?.raw || raw.type?.raw || '',
        value: literalUnionValue(raw.tsType),
      },
      tags: {},
    };
  }
  return {
    displayName: c.displayName,
    description: c.description || '',
    props,
    methods: c.methods || [],
    tags: {},
  };
}

function tryReactDocgenFallback(filePath) {
  try {
    const src = readFileSync(filePath, 'utf8');
    const result = reactDocgen.parse(src, {
      filename: filePath,
      babelOptions: {
        babelrc: false,
        configFile: false,
        presets: [[typescriptPreset, { isTSX: true, allExtensions: true }]],
      },
    });
    return (result || []).map(normalizeReactDocgenComponent);
  } catch (err) {
    return { error: String(err.message || err) };
  }
}

function extractEventsAndSlots(props) {
  const events = [];
  const slots = [];
  const apiProps = [];
  for (const prop of props) {
    // React event handler convention: onSomething: (...) => void
    if (/^on[A-Z]/.test(prop.name) && /=>/.test(prop.type?.raw || prop.type?.name || '')) {
      events.push({
        name: prop.name,
        description: (prop.description || '').trim(),
      });
    } else if (prop.name === 'children' || /Slot$|^slot/.test(prop.name)) {
      slots.push({
        name: prop.name,
        description: (prop.description || '').trim(),
      });
    } else {
      apiProps.push(normalizeProp(prop));
    }
  }
  return { events, slots, props: apiProps };
}

function isInside(root, dir) {
  const rel = relative(root, dir);
  return rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel);
}

function readPackageManifest(dir, dsRepoPath) {
  const manifestPath = join(dir, 'package.json');
  if (!existsSync(manifestPath)) return null;
  let json;
  try {
    json = JSON.parse(readFileSync(manifestPath, 'utf8'));
  } catch (err) {
    console.warn(`extract-code: ignoring unreadable ${manifestPath}: ${err.message}`);
    return null;
  }
  if (typeof json.name !== 'string' || json.name === '') return null;
  return {
    name: json.name,
    version: json.version ?? null,
    manifest: relative(dsRepoPath, manifestPath),
  };
}

// Walks up to ds_repo_path inclusive and never past it, so a package.json
// above the design system repo cannot be picked up.
function findPackage(dir, dsRepoPath, cache) {
  if (cache.has(dir)) return cache.get(dir);
  let pkg = readPackageManifest(dir, dsRepoPath);
  const parent = dirname(dir);
  if (!pkg && parent !== dir && isInside(dsRepoPath, parent)) {
    pkg = findPackage(parent, dsRepoPath, cache);
  }
  cache.set(dir, pkg);
  return pkg;
}

function canonicalize(value) {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, canonicalize(value[key])]),
    );
  }
  return value;
}

function hashJSON(obj) {
  const stable = JSON.stringify(canonicalize(obj));
  return 'sha256:' + createHash('sha256').update(stable).digest('hex');
}

async function main() {
  const { configPath } = parseArgs();
  const cfg = loadConfig(configPath);

  const tsconfigPath = findTsconfig(cfg.ds_repo_path, cfg.tsconfig_path);
  if (tsconfigPath) {
    console.log(`extract-code: using tsconfig at ${tsconfigPath}`);
  } else {
    console.warn('extract-code: no tsconfig.json found; using default config (path aliases may not resolve)');
  }
  const parser = tsconfigPath
    ? docgen.withCustomConfig(tsconfigPath, {
        savePropValueAsString: true,
        shouldExtractLiteralValuesFromEnum: true,
        shouldRemoveUndefinedFromOptional: true,
        propFilter: (prop) => !prop.parent || !/node_modules/.test(prop.parent.fileName),
      })
    : docgen.withDefaultConfig({
        savePropValueAsString: true,
        shouldExtractLiteralValuesFromEnum: true,
        shouldRemoveUndefinedFromOptional: true,
        propFilter: (prop) => !prop.parent || !/node_modules/.test(prop.parent.fileName),
      });

  const matched = new Set();
  for (const pattern of cfg.component_globs) {
    const files = await glob(pattern, {
      cwd: cfg.ds_repo_path,
      absolute: true,
      ignore: cfg.exclude_patterns,
    });
    files.forEach((f) => matched.add(f));
  }

  const outDir = join(cfg.cache_dir, 'extracted');
  mkdirSync(outDir, { recursive: true });

  const summary = [];
  const packageCache = new Map();
  // Owner of each name, keyed in lower case because a case-insensitive
  // filesystem maps `Iconbutton.json` and `IconButton.json` to one file.
  const owners = new Map();
  const collide = (componentName, sourceFile, claimedName) => {
    const owner = owners.get(claimedName.toLowerCase());
    console.warn(`extract-code: name collision on "${claimedName}": ${sourceFile} not extracted, ${owner} owns the name`);
    summary.push(nameCollision(componentName, sourceFile, claimedName, owner));
  };

  const relativeKey = (filePath) => relative(cfg.ds_repo_path, filePath).split(sep).join('/');
  const ordered = [...matched].sort((a, b) => {
    const [ka, kb] = [relativeKey(a), relativeKey(b)];
    return ka < kb ? -1 : ka > kb ? 1 : 0;
  });

  for (const filePath of ordered) {
    const componentName = deriveComponentName(filePath, cfg.ds_repo_path);
    const sourceFile = relative(cfg.ds_repo_path, filePath);
    if (owners.has(componentName.toLowerCase())) {
      collide(componentName, sourceFile, componentName);
      continue;
    }
    const record = {
      component_name: componentName,
      source_file: sourceFile,
      package: findPackage(dirname(filePath), cfg.ds_repo_path, packageCache),
      category_guess: categoryGuess(componentName, filePath),
      extraction_status: 'ok',
      extraction_error: null,
      extracted_at: new Date().toISOString(),
      api: { props: [], events: [], slots: [] },
      raw_docgen: null,
    };

    try {
      let parsed = parser.parse(filePath);
      let parserUsed = 'react-docgen-typescript';
      let fallbackError = null;
      // react-docgen-typescript has known issues with forwardRef + generic
      // type arguments. Fall back to react-docgen (Babel-based) which
      // handles those patterns.
      if (!parsed || parsed.length === 0) {
        const fallback = tryReactDocgenFallback(filePath);
        if (Array.isArray(fallback) && fallback.length > 0) {
          parsed = fallback;
          parserUsed = 'react-docgen';
        } else if (!Array.isArray(fallback)) {
          fallbackError = fallback.error;
        }
      }
      record.parser_used = parserUsed;
      if (!parsed || parsed.length === 0) {
        record.extraction_status = 'no-component';
        record.extraction_error = fallbackError
          ? `no parser found a React component in this file; react-docgen fallback failed: ${fallbackError}`
          : 'no parser found a React component in this file';
      } else {
        // Prefer an exact match against the derived (PascalCase) name; fall
        // back to a case-insensitive match; finally take the first component.
        const exact = parsed.find((c) => c.displayName === componentName);
        const ci = parsed.find(
          (c) => c.displayName?.toLowerCase() === componentName.toLowerCase(),
        );
        const match = exact || ci || parsed[0];
        record.display_name = match.displayName;
        // Update canonical name to what react-docgen actually found.
        record.component_name = match.displayName || componentName;
        record.description = (match.description || '').trim();
        const propsArr = Object.values(match.props || {});
        const { events, slots, props } = extractEventsAndSlots(propsArr);
        record.api.props = props;
        record.api.events = events;
        record.api.slots = slots;
        record.raw_docgen = {
          tags: match.tags || {},
          methods: match.methods || [],
        };
      }
    } catch (err) {
      record.extraction_status = 'failed';
      record.extraction_error = String(err.message || err);
    }

    if (owners.has(record.component_name.toLowerCase())) {
      collide(componentName, sourceFile, record.component_name);
      continue;
    }

    record.source_hash = hashJSON({
      component_name: record.component_name,
      package: record.package,
      api: record.api,
      description: record.description || '',
    });

    const outPath = join(outDir, `${componentName}.json`);
    writeFileSync(outPath, JSON.stringify(record, null, 2));
    owners.set(componentName.toLowerCase(), sourceFile);
    owners.set(record.component_name.toLowerCase(), sourceFile);
    summary.push({
      name: componentName,
      status: record.extraction_status,
      out: relative(projectRoot, outPath),
      kebab: toKebabCase(componentName),
    });
  }

  const countByStatus = (status) => summary.filter((s) => s.status === status).length;
  const okCount = countByStatus('ok');
  const noComponentCount = countByStatus('no-component');
  const failCount = countByStatus('failed');
  const collisionCount = countByStatus('name-collision');

  // Persist a small index alongside extracted JSONs so build-inventory.mjs
  // does not need to re-walk the cache dir.
  writeFileSync(
    join(cfg.cache_dir, 'extracted-index.json'),
    JSON.stringify(
      {
        generated_at: new Date().toISOString(),
        ds_repo_path: cfg.ds_repo_path,
        total: summary.length,
        ok: okCount,
        no_component: noComponentCount,
        failed: failCount,
        name_collision: collisionCount,
        components: summary,
      },
      null,
      2,
    ),
  );

  console.log(
    `extract-code: ${summary.length} files matched, ${okCount} extracted, ${noComponentCount} no-component, ${failCount} failed, ${collisionCount} name_collision → ${relative(projectRoot, outDir)}`,
  );
}

main().catch((err) => {
  console.error('extract-code failed:', err);
  process.exit(1);
});
