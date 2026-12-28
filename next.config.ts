import type { NextConfig } from 'next';

// builds plain files into out/, which is what GitHub Pages serves
const config: NextConfig = { output: 'export', reactStrictMode: true };

export default config;
