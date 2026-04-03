import { createEnv } from '@t3-oss/env-nextjs'
import { z } from 'zod'

export const env = createEnv({
  server: {
    UPSTASH_REDIS_REST_URL: z.string().url().optional(),
    UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
    NHL_API_BASE_URL: z.string().url().default('https://api-web.nhle.com/v1'),
    USE_MOCK_PROVIDER: z
      .string()
      .default('true')
      .transform((v) => v === 'true'),
  },
  client: {
    NEXT_PUBLIC_APP_URL: z.string().url().optional(),
  },
  runtimeEnv: {
    UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
    UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
    NHL_API_BASE_URL: process.env.NHL_API_BASE_URL,
    USE_MOCK_PROVIDER: process.env.USE_MOCK_PROVIDER ?? 'true',
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  },
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
})
