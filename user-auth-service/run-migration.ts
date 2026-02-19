#!/usr/bin/env ts-node
/**
 * Script to run TypeORM migrations for user-auth-service
 * 
 * Usage:
 *   ts-node run-migration.ts migration:run
 *   ts-node run-migration.ts migration:revert
 *   ts-node run-migration.ts migration:show
 */

import { AppDataSource } from './src/database/connection';

const command = process.argv[2] || 'migration:run';

async function run() {
  try {
    await AppDataSource.initialize();
    console.log('✅ Database connection established');

    switch (command) {
      case 'migration:run': {
        const migrations = await AppDataSource.runMigrations();
        if (migrations.length === 0) {
          console.log('✅ No pending migrations');
        } else {
          console.log(`✅ Ran ${migrations.length} migration(s):`);
          migrations.forEach((migration) => {
            console.log(`   - ${migration.name}`);
          });
        }
        break;
      }

      case 'migration:revert':
        await AppDataSource.undoLastMigration();
        console.log('✅ Last migration reverted');
        break;

      case 'migration:show': {
        const hasPendingMigrations = await AppDataSource.showMigrations();
        if (hasPendingMigrations) {
          console.log('📋 There are pending migrations');
          console.log('   Run "migration:run" to apply them');
        } else {
          console.log('✅ No pending migrations');
        }
        break;
      }

      default:
        console.error(`❌ Unknown command: ${command}`);
        console.log('Available commands: migration:run, migration:revert, migration:show');
        process.exit(1);
    }

    await AppDataSource.destroy();
    console.log('✅ Database connection closed');
  } catch (error) {
    console.error('❌ Migration error:', error);
    process.exit(1);
  }
}

run();

