import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Reads the same ../.env as the mobile app (EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY)
export default defineConfig({
  plugins: [react()],
  envDir: '..',
  envPrefix: ['VITE_', 'EXPO_PUBLIC_'],
  server: { port: 5174, open: true },
});
