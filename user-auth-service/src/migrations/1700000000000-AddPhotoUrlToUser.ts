import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

/**
 * Migration: Add photoUrl column to users table
 * 
 * This migration adds a photoUrl field to the users table to store
 * user profile photo URLs. The field is nullable and can store URLs
 * up to 500 characters.
 */
export class AddPhotoUrlToUser1700000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if column already exists
    // TypeORM uses entity class name by default, but table name might be different
    // Check both possible table names
    const tableNames = ['user_entity', 'UserEntity'];
    let table = null;
    let tableName = 'user_entity';

    for (const name of tableNames) {
      const t = await queryRunner.getTable(name);
      if (t) {
        table = t;
        tableName = name;
        break;
      }
    }

    if (!table) {
      // If table doesn't exist, this migration will be skipped
      // (table will be created by synchronize or another migration)
      console.warn('User table not found, skipping photoUrl column addition');
      return;
    }

    const photoUrlColumn = table.findColumnByName('photoUrl');

    if (!photoUrlColumn) {
      await queryRunner.addColumn(
        tableName,
        new TableColumn({
          name: 'photoUrl',
          type: 'varchar',
          length: '500',
          isNullable: true,
          comment: 'User profile photo URL',
        }),
      );
      console.log(`Added photoUrl column to ${tableName} table`);
    } else {
      console.log('photoUrl column already exists, skipping');
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remove photoUrl column
    const tableNames = ['user_entity', 'UserEntity'];
    let table = null;
    let tableName = 'user_entity';

    for (const name of tableNames) {
      const t = await queryRunner.getTable(name);
      if (t) {
        table = t;
        tableName = name;
        break;
      }
    }

    if (!table) {
      console.warn('User table not found, skipping photoUrl column removal');
      return;
    }

    const photoUrlColumn = table.findColumnByName('photoUrl');

    if (photoUrlColumn) {
      await queryRunner.dropColumn(tableName, 'photoUrl');
      console.log(`Removed photoUrl column from ${tableName} table`);
    }
  }
}

