import setupKnex from 'knex';
import type { Knex } from 'knex';
import { env } from './env/index.js';

export const dbConfig: Knex.Config = {
    client: 'sqlite3',
    connection: {
        filename: env.DATABASE_URL,
    },
    useNullAsDefault: true,
    migrations: {
        extension: 'ts',
        directory: './db/migrations'
    }
}

const knex = setupKnex(dbConfig)

export { knex } 