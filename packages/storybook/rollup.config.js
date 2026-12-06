import typescript from '@rollup/plugin-typescript';
import path from 'node:path';

export default {
  input: {
    index: 'src/index.ts',
    node: 'src/node.ts',
    preset: 'src/preset.ts',
  },
  output: {
    dir: 'dist',
    format: 'esm',
    sourcemap: true,
    entryFileNames: '[name].mjs',
    chunkFileNames: '[name]-[hash].mjs',
  },
  plugins: [
    typescript({
      tsconfig: './tsconfig.json',
      declaration: true,
    }),
  ],
  // Bundle only this package's own sources; everything else is a dependency.
  external: (id) => !id.startsWith('.') && !path.isAbsolute(id),
};
