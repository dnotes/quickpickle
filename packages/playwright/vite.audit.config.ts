import { defineConfig } from 'vite';
import { quickpickle } from 'quickpickle';
export default defineConfig({ plugins:[quickpickle({ failTags: ['@no-such-tag'] }) as any], test:{ testTimeout:10000, include:['node_modules/@quickpickle/web-spec/spec/**/*.feature.md'], exclude:[], setupFiles:['./src/world.ts','./tests/spec-adapter.steps.ts','./tests/spec-reference.steps.ts'] } });
