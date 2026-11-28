import { defineConfig, mergeConfig } from 'vitest/config';
import base from './vite.config.js';
export default mergeConfig(base, defineConfig({ test: { environment: 'jsdom', include: ['smoke/**/*.test.jsx'], testTimeout: 15000 } }));
