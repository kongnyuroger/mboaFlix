export interface DatabaseConfig {
  url: string;
}

export interface JwtConfig {
  secret: string;
  refreshSecret: string;
  expiresIn: string;
  refreshExpiresIn: string;
}

export interface CloudflareConfig {
  r2AccountId: string;
  r2AccessKeyId: string;
  r2SecretAccessKey: string;
  r2BucketName: string;
  r2PublicUrl: string;
}

export interface GoogleConfig {
  clientId: string;
  clientSecret: string;
}

export interface RedisConfig {
  url: string;
}

export interface AppConfig {
  port: number;
  frontendUrl: string;
  apiUrl: string;
}

export interface Configuration {
  database: DatabaseConfig;
  jwt: JwtConfig;
  cloudflare: CloudflareConfig;
  google: GoogleConfig;
  redis: RedisConfig;
  app: AppConfig;
}

export default (): Configuration => ({
  database: {
    url: process.env.DATABASE_URL ?? '',
  },
  jwt: {
    secret: process.env.JWT_SECRET ?? '',
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? '',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
  },
  cloudflare: {
    r2AccountId: process.env.CLOUDFLARE_R2_ACCOUNT_ID ?? '',
    r2AccessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID ?? '',
    r2SecretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY ?? '',
    r2BucketName: process.env.CLOUDFLARE_R2_BUCKET_NAME ?? '',
    r2PublicUrl: process.env.CLOUDFLARE_R2_PUBLIC_URL ?? '',
  },
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID ?? '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
  },
  redis: {
    url: process.env.REDIS_URL ?? 'redis://localhost:6379',
  },
  app: {
    port: parseInt(process.env.PORT ?? '4000', 10),
    frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:3000',
    apiUrl: process.env.API_URL ?? 'http://localhost:4000',
  },
});
