import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0B0D12',
        panel: '#121722',
        accent: '#8B5CF6',
      },
    },
  },
  plugins: [],
} satisfies Config;
