import { spawn } from 'node:child_process';
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';

import { MIGRATION_SOURCE_URI, MIGRATION_DEST_URI, MIGRATION_SOURCE_DB, MIGRATION_DEST_DB } from '../../src/config/env.config.js';

//* MongoDB Connections
const SOURCE_URI = MIGRATION_SOURCE_URI;
const DEST_URI = MIGRATION_DEST_URI;

//* Database Names
const SOURCE_DB = MIGRATION_SOURCE_DB;
const DEST_DB = MIGRATION_DEST_DB;

const BACKUP_DIR = path.resolve('backups'); //* Local Backup
const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const ARCHIVE = path.join(BACKUP_DIR, `${SOURCE_DB}-${timestamp}.archive.gz`);

function run(command, args) {
    return new Promise((resolve, reject) => {
        const child = spawn(command, args, { stdio: 'inherit', shell: false });

        child.on('error', reject);

        child.on('close', (code) => {
            if (code === 0) resolve();
            else reject(new Error(`${command} exited with code ${code}`));
        });
    });
}

async function migrate() {
    if (!SOURCE_URI || !DEST_URI) throw new Error('Both migration URIs must be explicitly configured.');
    if (SOURCE_URI === DEST_URI && SOURCE_DB === DEST_DB) {
        throw new Error('Source and destination cannot be the same');
    }

    await mkdir(BACKUP_DIR, { recursive: true });

    console.log('Creating source database backup...');

    //! Step 1: Dump from SOURCE cluster
    await run('mongodump', [`--uri=${SOURCE_URI}`, `--db=${SOURCE_DB}`, `--archive=${ARCHIVE}`, '--gzip']);

    const file = await stat(ARCHIVE);

    if (!file.size) {
        throw new Error('Backup archive is empty');
    }

    console.log('Backup created:', ARCHIVE);

    //! Step 2: Restore to DESTINATION cluster
    console.log('Restoring into:', DEST_DB);

    await run('mongorestore', [`--uri=${DEST_URI}`, `--archive=${ARCHIVE}`, '--gzip', `--nsFrom=${SOURCE_DB}.*`, `--nsTo=${DEST_DB}.*`]);

    console.log('Migration completed successfully!');
}

migrate().catch((error) => {
    console.error('Migration failed:', error.message);
    process.exitCode = 1;
});
