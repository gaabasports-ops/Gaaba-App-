/**
 * Loads the same .env files Next.js uses so that scripts and the app always
 * agree on STORAGE_DIR and the other settings.
 */
import { loadEnvConfig } from '@next/env';

loadEnvConfig(process.cwd(), process.env.NODE_ENV !== 'production');
