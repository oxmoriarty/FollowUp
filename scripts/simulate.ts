import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Flagsmith } from '@flagsmith/nodejs';
import {
  createLocalSyntheticPersister,
  runNeutralSimulation,
  validateManifest,
  type PreRunManifest,
} from './simulator/runner';

function loadDotEnvIfPresent(): void {
  try {
    const raw = readFileSync(join(process.cwd(), '.env'), 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim();
      if (key && !(key in process.env)) {
        process.env[key] = val;
      }
    }
  } catch {
    // No .env file; rely on shell environment variables.
  }
}

async function main(): Promise<void> {
  loadDotEnvIfPresent();

  const args = process.argv.slice(2);
  const manifestFlagIdx = args.indexOf('--manifest');
  if (manifestFlagIdx === -1 || !args[manifestFlagIdx + 1]) {
    console.error(
      'Usage: npm run simulate -- --manifest <path-to-approved-manifest.json>'
    );
    process.exit(1);
  }

  const manifestPath = args[manifestFlagIdx + 1]!;
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as PreRunManifest;
  validateManifest(manifest);

  const environmentKey = process.env.FLAGSMITH_ENVIRONMENT_KEY?.trim();
  if (!environmentKey) {
    console.error('FLAGSMITH_ENVIRONMENT_KEY is missing.');
    process.exit(1);
  }

  console.log('=== PRE-RUN MANIFEST (SYNTHETIC) ===');
  console.log(JSON.stringify(manifest, null, 2));

  const client = new Flagsmith({
    environmentKey,
    enableEvents: true,
  });

  const outputDir = join(process.cwd(), 'runs', manifest.runId);

  const { diagnostics } = await runNeutralSimulation({
    manifest,
    flagsmithClient: {
      async getExperimentFlag(featureName, identifier) {
        const flag = await client.getExperimentFlag(featureName, identifier);
        return {
          enabled: flag.enabled,
          value: flag.value,
          inExperiment:
            'experiment' in flag && Boolean(flag.experiment?.inExperiment),
        };
      },
      trackEvent(event, opts) {
        client.trackEvent(event, opts);
      },
      async close() {
        await client.close();
      },
    },
    persistBooking: createLocalSyntheticPersister(),
    outputDir,
    trackBookingStartedEvent: true,
  });

  console.log('=== POST-RUN DIAGNOSTICS (SYNTHETIC) ===');
  console.log(JSON.stringify(diagnostics, null, 2));
}

main().catch((err) => {
  console.error('Simulation failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
