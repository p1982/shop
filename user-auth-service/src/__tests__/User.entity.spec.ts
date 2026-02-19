import { UserEntity } from '../repository/User.entity';

describe('UserEntity', () => {
  let user: UserEntity;

  beforeEach(() => {
    user = new UserEntity();
  });

  describe('Entity structure', () => {
    it('should be defined', () => {
      expect(user).toBeDefined();
    });

    it('should allow setting id property', () => {
      user.id = 1;
      expect(user).toHaveProperty('id');
      expect(user.id).toBe(1);
    });

    it('should allow setting email property', () => {
      user.email = 'test@example.com';
      expect(user).toHaveProperty('email');
      expect(user.email).toBe('test@example.com');
    });

    it('should allow setting password property', () => {
      user.password = 'hashedPassword';
      expect(user).toHaveProperty('password');
      expect(user.password).toBe('hashedPassword');
    });

    it('should allow setting deleted property', () => {
      user.deleted = true;
      expect(user).toHaveProperty('deleted');
      expect(user.deleted).toBe(true);
    });

    it('should allow setting createdAt property', () => {
      const date = new Date();
      user.createdAt = date;
      expect(user).toHaveProperty('createdAt');
      expect(user.createdAt).toBe(date);
    });

    it('should allow setting updatedAt property', () => {
      const date = new Date();
      user.updatedAt = date;
      expect(user).toHaveProperty('updatedAt');
      expect(user.updatedAt).toBe(date);
    });
  });

  describe('Property types', () => {
    it('should accept numeric id', () => {
      user.id = 123;
      expect(user.id).toBe(123);
    });

    it('should accept string email', () => {
      user.email = 'user@example.com';
      expect(user.email).toBe('user@example.com');
    });

    it('should accept string password', () => {
      user.password = 'password123';
      expect(user.password).toBe('password123');
    });

    it('should accept boolean deleted', () => {
      user.deleted = false;
      expect(user.deleted).toBe(false);
    });

    it('should accept Date objects for timestamps', () => {
      const now = new Date();
      user.createdAt = now;
      user.updatedAt = now;
      expect(user.createdAt).toBe(now);
      expect(user.updatedAt).toBe(now);
    });
  });

  describe('Entity instantiation', () => {
    it('should create instance with default values', () => {
      const newUser = new UserEntity();
      expect(newUser).toBeInstanceOf(UserEntity);
      // TypeORM entities don't automatically set default values in tests
      expect(newUser.deleted).toBeUndefined();
    });

    it('should allow creating instance with initial values', () => {
      const initialData = {
        id: 1,
        email: 'test@example.com',
        password: 'hashedPassword',
        deleted: false,
        createdAt: new Date('2023-01-01T00:00:00Z'),
        updatedAt: new Date('2023-01-01T00:00:00Z'),
      };

      Object.assign(user, initialData);

      expect(user.id).toBe(initialData.id);
      expect(user.email).toBe(initialData.email);
      expect(user.password).toBe(initialData.password);
      expect(user.deleted).toBe(initialData.deleted);
      expect(user.createdAt).toBe(initialData.createdAt);
      expect(user.updatedAt).toBe(initialData.updatedAt);
    });
  });

  describe('Entity validation', () => {
    it('should accept valid email formats', () => {
      const validEmails = [
        'user@example.com',
        'test.user@domain.co.uk',
        'user+tag@example.org',
        'user123@test-domain.com',
      ];

      validEmails.forEach(email => {
        user.email = email;
        expect(user.email).toBe(email);
      });
    });

    it('should accept null values for nullable fields', () => {
      user.email = null;
      user.password = null;

      expect(user.email).toBeNull();
      expect(user.password).toBeNull();
    });

    it('should accept zero as valid id', () => {
      user.id = 0;
      expect(user.id).toBe(0);
    });

    it('should accept negative numbers as IDs', () => {
      user.id = -1;
      expect(user.id).toBe(-1);
    });
  });

  describe('Date handling', () => {
    it('should handle valid Date objects', () => {
      const now = new Date();
      user.createdAt = now;
      user.updatedAt = now;

      expect(user.createdAt).toBe(now);
      expect(user.updatedAt).toBe(now);
    });

    it('should handle Date strings', () => {
      const dateString = '2023-01-01T00:00:00Z';
      const date = new Date(dateString);

      user.createdAt = date;
      user.updatedAt = date;

      expect(user.createdAt).toBe(date);
      expect(user.updatedAt).toBe(date);
    });

    it('should handle timestamp numbers', () => {
      const timestamp = Date.now();
      const date = new Date(timestamp);

      user.createdAt = date;
      user.updatedAt = date;

      expect(user.createdAt).toBe(date);
      expect(user.updatedAt).toBe(date);
    });
  });

  describe('Entity immutability', () => {
    it('should allow property modification', () => {
      user.id = 1;
      user.email = 'old@example.com';
      user.password = 'oldPassword';

      // Modify properties
      user.id = 2;
      user.email = 'new@example.com';
      user.password = 'newPassword';

      expect(user.id).toBe(2);
      expect(user.email).toBe('new@example.com');
      expect(user.password).toBe('newPassword');
    });
  });

  describe('Entity serialization', () => {
    it('should be serializable to JSON', () => {
      user.id = 1;
      user.email = 'test@example.com';
      user.password = 'hashedPassword';
      user.deleted = false;
      user.createdAt = new Date('2023-01-01T00:00:00Z');
      user.updatedAt = new Date('2023-01-01T00:00:00Z');

      const json = JSON.stringify(user);
      const parsed = JSON.parse(json);

      expect(parsed.id).toBe(1);
      expect(parsed.email).toBe('test@example.com');
      expect(parsed.password).toBe('hashedPassword');
      expect(parsed.deleted).toBe(false);
      expect(parsed.createdAt).toBe('2023-01-01T00:00:00.000Z');
      expect(parsed.updatedAt).toBe('2023-01-01T00:00:00.000Z');
    });

    it('should exclude password from serialization when undefined', () => {
      user.id = 1;
      user.email = 'test@example.com';
      user.password = null;
      user.deleted = false;

      const json = JSON.stringify(user);
      const parsed = JSON.parse(json);

      expect(parsed.id).toBe(1);
      expect(parsed.email).toBe('test@example.com');
      expect(parsed.password).toBeUndefined();
      expect(parsed.deleted).toBe(false);
    });
  });

  describe('Soft delete functionality', () => {
    it('should support soft delete pattern', () => {
      user.id = 1;
      user.email = 'test@example.com';
      user.deleted = false;

      // Soft delete
      user.deleted = true;

      expect(user.deleted).toBe(true);
      expect(user.id).toBe(1);
      expect(user.email).toBe('test@example.com');
    });

    it('should allow restoration from soft delete', () => {
      user.id = 1;
      user.email = 'test@example.com';
      user.deleted = true;

      // Restore
      user.deleted = false;

      expect(user.deleted).toBe(false);
    });
  });

  describe('Edge cases', () => {
    it('should handle empty string values', () => {
      user.email = '';
      user.password = '';

      expect(user.email).toBe('');
      expect(user.password).toBe('');
    });

    it('should handle null values', () => {
      user.email = null;
      user.password = null;

      expect(user.email).toBeNull();
      expect(user.password).toBeNull();
    });

    it('should handle very long strings', () => {
      const longString = 'a'.repeat(1000);
      user.email = longString;
      user.password = longString;

      expect(user.email).toBe(longString);
      expect(user.password).toBe(longString);
    });
  });
});
