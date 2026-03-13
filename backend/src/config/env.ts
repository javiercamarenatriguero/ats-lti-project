import dotenv from 'dotenv'
import path from 'path'

dotenv.config({ path: process.env.ENV_FILE ?? path.resolve(__dirname, '../../.env') })

export const env = {
  port: Number(process.env.PORT ?? 3000),
  dbHost: process.env.DB_HOST ?? 'localhost',
  dbPort: Number(process.env.DB_PORT ?? 5432),
  dbUser: process.env.POSTGRES_USER ?? 'postgres',
  dbPassword: process.env.POSTGRES_PASSWORD ?? 'postgres',
  dbName: process.env.POSTGRES_DB ?? 'postgres',
}