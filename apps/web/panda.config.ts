import { defineConfig } from '@pandacss/dev'

export default defineConfig({
  presets: ['@pandacss/preset-base', '@pandacss/preset-panda'],
  preflight: true,
  optimize: { removeUnusedTokens: true, removeUnusedKeyframes: true },
  include: ['./src/**/*.ts'],
  exclude: [],
  outdir: 'styled-system',
  // The app imports the generated code as `#styled-system/*` (see `imports` in package.json).
  importMap: '#styled-system',
  globalCss: {
    html: {
      color: 'ink',
      bg: 'canvas',
      fontFamily: 'sans',
      fontSynthesis: 'none',
      textRendering: 'optimizeLegibility',
    },
    body: { minW: '320px', minH: '100vh' },
  },
  theme: {
    extend: {
      tokens: {
        colors: {
          ink: { value: '#172033' },
          inkHover: { value: '#2b3a55' },
          muted: { value: '#52617a' },
          line: { value: '#dbe2ec' },
          canvas: { value: '#f8fafc' },
        },
        fonts: {
          sans: { value: 'ui-sans-serif, system-ui, sans-serif' },
          mono: { value: 'ui-monospace, monospace' },
        },
      },
    },
  },
})
