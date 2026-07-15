import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  server: {
    port: 3000,
    open: true
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        canopy: resolve(__dirname, 'intan_green_canopy.html'),
        horticultureScoringSheet: resolve(__dirname, 'horticulture_scoring_sheet.html')
      }
    }
  }
});

