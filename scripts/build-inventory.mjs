#!/usr/bin/env node
// Build the componentInventory YAML from extracted JSON files.
//
// Reads <cache_dir>/extracted-index.json (produced by extract-code.mjs)
// plus each <cache_dir>/extracted/<ComponentName>.json, and emits a single
// <cache_dir>/inventory.yml that follows the `componentInventory` shape
// from agents/discovery-agent.md, augmented with `source_hash` and
// `extraction_status` per entry so the batch orchestrator can drive
// idempotent re-runs.
//
// Usage:
//   node scripts/build-inventory.mjs [--config path/to/batch.config.yml]

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '..');

function parseArgs() {
  const args = process.argv.slice(2);
  let configPath = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--config' && args[i + 1]) {
      configPath = args[i + 1];
      i++;
    }
  }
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
  const cfg = yaml.load(readFileSync(configPath, 'utf8'));
  if (!cfg.ds_repo_path) {
    throw new Error('ds_repo_path is required in batch config');
  }
  cfg.ds_repo_path = resolve(projectRoot, cfg.ds_repo_path);
  cfg.output_dir = resolve(projectRoot, cfg.output_dir || './output');
  cfg.cache_dir = resolve(projectRoot, cfg.cache_dir || './.cache');
  return cfg;
}

function confidenceFromExtraction(record) {
  if (record.extraction_status !== 'ok') return 'low';
  const hasProps = record.api?.props?.length > 0;
  const hasDescription = !!(record.description && record.description.length > 20);
  if (hasProps && hasDescription) return 'high';
  if (hasProps || hasDescription) return 'medium';
  return 'low';
}

function main() {
  const { configPath } = parseArgs();
  const cfg = loadConfig(configPath);

  const indexPath = join(cfg.cache_dir, 'extracted-index.json');
  if (!existsSync(indexPath)) {
    throw new Error(
      `Missing ${indexPath}. Run scripts/extract-code.mjs first.`,
    );
  }
  const index = JSON.parse(readFileSync(indexPath, 'utf8'));

  const inventory = {
    generated_at: new Date().toISOString(),
    ds_repo_path: cfg.ds_repo_path,
    profile: cfg.profile || 'code-plus-patterns',
    total: index.components.length,
    componentInventory: [],
  };

  for (const entry of index.components) {
    // A name collision has no JSON of its own: `entry.name` points at the
    // JSON of the file that owns the name.
    if (entry.status === 'name-collision') continue;
    const recordPath = join(cfg.cache_dir, 'extracted', `${entry.name}.json`);
    if (!existsSync(recordPath)) continue;
    const record = JSON.parse(readFileSync(recordPath, 'utf8'));
    const recordLocator = relative(projectRoot, recordPath);

    inventory.componentInventory.push({
      name: record.component_name,
      kebab_name: entry.kebab,
      category_guess: record.category_guess,
      package: record.package,
      source_evidence: [
        {
          label: 'source-code',
          type: 'repo',
          locator: record.source_file,
          source_type: 'repo',
        },
        {
          label: 'extracted-api',
          type: 'extracted-json',
          locator: recordLocator,
          source_type: 'repo',
        },
      ],
      stories: [],
      figma_nodes: [],
      source_files: [record.source_file],
      token_refs: [],
      confidence: confidenceFromExtraction(record),
      // Batch-mode additions
      source_hash: record.source_hash,
      extraction_status: record.extraction_status,
      extraction_error: record.extraction_error,
    });
  }

  // Sort alphabetically for stable diffs across runs.
  inventory.componentInventory.sort((a, b) => a.name.localeCompare(b.name));

  const outPath = join(cfg.cache_dir, 'inventory.yml');
  writeFileSync(outPath, yaml.dump(inventory, { lineWidth: 120, noRefs: true }));

  console.log(
    `build-inventory: ${inventory.componentInventory.length} components → ${outPath}`,
  );
}

try {
  main();
} catch (err) {
  console.error('build-inventory failed:', err);
  process.exit(1);
}
