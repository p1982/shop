import { FavoriteEntity } from './Favorite.entity';

describe('FavoriteEntity', () => {
  let favorite: FavoriteEntity;

  beforeEach(() => {
    favorite = new FavoriteEntity();
  });

  describe('Entity structure', () => {
    it('should be defined', () => {
      expect(favorite).toBeDefined();
    });

    it('should allow setting id property', () => {
      favorite.id = 1;
      expect(favorite).toHaveProperty('id');
      expect(favorite.id).toBe(1);
    });

    it('should allow setting userId property', () => {
      favorite.userId = 123;
      expect(favorite).toHaveProperty('userId');
      expect(favorite.userId).toBe(123);
    });

    it('should allow setting productId property', () => {
      favorite.productId = 456;
      expect(favorite).toHaveProperty('productId');
      expect(favorite.productId).toBe(456);
    });

    it('should allow setting createdAt property', () => {
      const date = new Date();
      favorite.createdAt = date;
      expect(favorite).toHaveProperty('createdAt');
      expect(favorite.createdAt).toBe(date);
    });

    it('should allow setting updatedAt property', () => {
      const date = new Date();
      favorite.updatedAt = date;
      expect(favorite).toHaveProperty('updatedAt');
      expect(favorite.updatedAt).toBe(date);
    });
  });

  describe('Property types', () => {
    it('should allow setting id as number', () => {
      favorite.id = 1;
      expect(favorite.id).toBe(1);
    });

    it('should allow setting userId as number', () => {
      favorite.userId = 123;
      expect(favorite.userId).toBe(123);
    });

    it('should allow setting productId as number', () => {
      favorite.productId = 456;
      expect(favorite.productId).toBe(456);
    });

    it('should allow setting createdAt as Date', () => {
      const date = new Date('2023-01-01T00:00:00Z');
      favorite.createdAt = date;
      expect(favorite.createdAt).toBe(date);
    });

    it('should allow setting updatedAt as Date', () => {
      const date = new Date('2023-01-01T00:00:00Z');
      favorite.updatedAt = date;
      expect(favorite.updatedAt).toBe(date);
    });
  });

  describe('Entity instantiation', () => {
    it('should create instance with default values', () => {
      const newFavorite = new FavoriteEntity();
      expect(newFavorite).toBeInstanceOf(FavoriteEntity);
    });

    it('should allow creating instance with initial values', () => {
      const initialData = {
        id: 1,
        userId: 123,
        productId: 456,
        createdAt: new Date('2023-01-01T00:00:00Z'),
        updatedAt: new Date('2023-01-01T00:00:00Z'),
      };

      Object.assign(favorite, initialData);

      expect(favorite.id).toBe(initialData.id);
      expect(favorite.userId).toBe(initialData.userId);
      expect(favorite.productId).toBe(initialData.productId);
      expect(favorite.createdAt).toBe(initialData.createdAt);
      expect(favorite.updatedAt).toBe(initialData.updatedAt);
    });
  });

  describe('Entity validation', () => {
    it('should accept valid numeric IDs', () => {
      favorite.id = 1;
      favorite.userId = 123;
      favorite.productId = 456;

      expect(favorite.id).toBe(1);
      expect(favorite.userId).toBe(123);
      expect(favorite.productId).toBe(456);
    });

    it('should accept zero as valid ID', () => {
      favorite.id = 0;
      favorite.userId = 0;
      favorite.productId = 0;

      expect(favorite.id).toBe(0);
      expect(favorite.userId).toBe(0);
      expect(favorite.productId).toBe(0);
    });

    it('should accept negative numbers as IDs', () => {
      favorite.id = -1;
      favorite.userId = -123;
      favorite.productId = -456;

      expect(favorite.id).toBe(-1);
      expect(favorite.userId).toBe(-123);
      expect(favorite.productId).toBe(-456);
    });
  });

  describe('Date handling', () => {
    it('should handle valid Date objects', () => {
      const now = new Date();
      favorite.createdAt = now;
      favorite.updatedAt = now;

      expect(favorite.createdAt).toBe(now);
      expect(favorite.updatedAt).toBe(now);
    });

    it('should handle Date strings', () => {
      const dateString = '2023-01-01T00:00:00Z';
      const date = new Date(dateString);

      favorite.createdAt = date;
      favorite.updatedAt = date;

      expect(favorite.createdAt).toBe(date);
      expect(favorite.updatedAt).toBe(date);
    });

    it('should handle timestamp numbers', () => {
      const timestamp = Date.now();
      const date = new Date(timestamp);

      favorite.createdAt = date;
      favorite.updatedAt = date;

      expect(favorite.createdAt).toBe(date);
      expect(favorite.updatedAt).toBe(date);
    });
  });

  describe('Entity immutability', () => {
    it('should allow property modification', () => {
      favorite.id = 1;
      favorite.userId = 123;
      favorite.productId = 456;

      // Modify properties
      favorite.id = 2;
      favorite.userId = 124;
      favorite.productId = 457;

      expect(favorite.id).toBe(2);
      expect(favorite.userId).toBe(124);
      expect(favorite.productId).toBe(457);
    });
  });

  describe('Entity serialization', () => {
    it('should be serializable to JSON', () => {
      favorite.id = 1;
      favorite.userId = 123;
      favorite.productId = 456;
      favorite.createdAt = new Date('2023-01-01T00:00:00Z');
      favorite.updatedAt = new Date('2023-01-01T00:00:00Z');

      const json = JSON.stringify(favorite);
      const parsed = JSON.parse(json);

      expect(parsed.id).toBe(1);
      expect(parsed.userId).toBe(123);
      expect(parsed.productId).toBe(456);
      expect(parsed.createdAt).toBe('2023-01-01T00:00:00.000Z');
      expect(parsed.updatedAt).toBe('2023-01-01T00:00:00.000Z');
    });
  });
});
