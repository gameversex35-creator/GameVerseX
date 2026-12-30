import {
  connectWebsiteDatabase,
  disconnectWebsiteDatabase,
} from '../config/database.js';
import { PluginCategoryModel } from '../models/index.js';

const INITIAL_PLUGIN_CATEGORIES = [
  {
    name: 'Performance',
    slug: 'performance',
    description:
      'FPS boosters, latency reducers, memory optimizers, and frame-pacing tools.',
    sortOrder: 1,
  },
  {
    name: 'Gaming Tools',
    slug: 'gaming-tools',
    description:
      'Launch utilities, macro helpers, telemetry dashboards, and gameplay assistants.',
    sortOrder: 2,
  },
  {
    name: 'Audio',
    slug: 'audio',
    description:
      'Spatial sound enhancers, equalizer presets, voice chat mixers, and noise filters.',
    sortOrder: 3,
  },
  {
    name: 'Overlays',
    slug: 'overlays',
    description:
      'In-game HUD overlays, hardware monitors, chat widgets, and stream tools.',
    sortOrder: 4,
  },
  {
    name: 'Customization',
    slug: 'customization',
    description:
      'Themes, icon packs, layout tweaks, and interface customization plugins.',
    sortOrder: 5,
  },
] as const;

async function main() {
  await connectWebsiteDatabase();

  let inserted = 0;
  let existing = 0;

  for (const cat of INITIAL_PLUGIN_CATEGORIES) {
    const result = await PluginCategoryModel.updateOne(
      { slug: cat.slug },
      { $setOnInsert: cat },
      { upsert: true }
    );
    if (result.upsertedCount > 0) {
      inserted += 1;
    } else {
      existing += 1;
    }
  }

  console.log(
    `[Plugin Categories Seed] Complete — inserted: ${inserted}, already present: ${existing}.`
  );

  await disconnectWebsiteDatabase();
}

main().catch(async (err) => {
  console.error('[Plugin Categories Seed] Failed:', err);
  await disconnectWebsiteDatabase().catch(() => {});
  process.exit(1);
});
