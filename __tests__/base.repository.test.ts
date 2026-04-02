/// <reference types="vitest/globals" />
import { BaseRepository } from '../src/database/base.repository.js';
import type { BaseDocument } from '../src/core/types.js';
import { NotFoundError } from '../src/core/errors.js';
import { getTestDb } from './setup.js';
import { ObjectId } from 'mongodb';

interface TestDoc extends BaseDocument {
  name: string;
  value: number;
}

class TestRepository extends BaseRepository<TestDoc> {
  constructor() {
    super(getTestDb(), 'test_items');
  }
}

describe('BaseRepository', () => {
  let repo: TestRepository;

  beforeEach(() => {
    repo = new TestRepository();
  });

  describe('create', () => {
    it('should insert a document and return it with _id and timestamps', async () => {
      const doc = await repo.create({ name: 'item1', value: 42 });

      expect(doc._id).toBeInstanceOf(ObjectId);
      expect(doc.name).toBe('item1');
      expect(doc.value).toBe(42);
      expect(doc.createdAt).toBeInstanceOf(Date);
      expect(doc.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('findById', () => {
    it('should find a document by id', async () => {
      const created = await repo.create({ name: 'item1', value: 10 });
      const found = await repo.findById(created._id.toHexString());

      expect(found.name).toBe('item1');
    });

    it('should throw NotFoundError for non-existent id', async () => {
      const fakeId = new ObjectId().toHexString();
      await expect(repo.findById(fakeId)).rejects.toThrow(NotFoundError);
    });
  });

  describe('findAll', () => {
    it('should return all documents', async () => {
      await repo.create({ name: 'a', value: 1 });
      await repo.create({ name: 'b', value: 2 });

      const docs = await repo.findAll();
      expect(docs).toHaveLength(2);
    });

    it('should return empty array when no documents exist', async () => {
      const docs = await repo.findAll();
      expect(docs).toEqual([]);
    });
  });

  describe('findPaginated', () => {
    it('should return paginated results', async () => {
      for (let i = 0; i < 5; i++) {
        await repo.create({ name: `item${i}`, value: i });
      }

      const page1 = await repo.findPaginated({}, { page: 1, limit: 2 });

      expect(page1.items).toHaveLength(2);
      expect(page1.total).toBe(5);
      expect(page1.page).toBe(1);
      expect(page1.limit).toBe(2);
      expect(page1.totalPages).toBe(3);
    });
  });

  describe('updateById', () => {
    it('should update and return the updated document', async () => {
      const created = await repo.create({ name: 'old', value: 1 });
      const updated = await repo.updateById(created._id.toHexString(), { name: 'new' });

      expect(updated.name).toBe('new');
      expect(updated.value).toBe(1);
    });

    it('should throw NotFoundError for non-existent id', async () => {
      const fakeId = new ObjectId().toHexString();
      await expect(repo.updateById(fakeId, { name: 'x' })).rejects.toThrow(NotFoundError);
    });
  });

  describe('deleteById', () => {
    it('should delete the document', async () => {
      const created = await repo.create({ name: 'del', value: 0 });
      await repo.deleteById(created._id.toHexString());

      const count = await repo.count();
      expect(count).toBe(0);
    });

    it('should throw NotFoundError for non-existent id', async () => {
      const fakeId = new ObjectId().toHexString();
      await expect(repo.deleteById(fakeId)).rejects.toThrow(NotFoundError);
    });
  });

  describe('count', () => {
    it('should return the number of documents', async () => {
      await repo.create({ name: 'a', value: 1 });
      await repo.create({ name: 'b', value: 2 });

      expect(await repo.count()).toBe(2);
    });
  });
});
