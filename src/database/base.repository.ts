import {
  type Collection,
  type Db,
  type Filter,
  type OptionalUnlessRequiredId,
  type UpdateFilter,
  type WithId,
  ObjectId,
} from 'mongodb';
import type { BaseDocument, PaginatedResponse, PaginationParams } from '../core/types.js';
import { NotFoundError } from '../core/errors.js';

export abstract class BaseRepository<T extends BaseDocument> {
  protected readonly collection: Collection<T>;

  constructor(db: Db, collectionName: string) {
    this.collection = db.collection<T>(collectionName);
  }

  async findAll(filter: Filter<T> = {} as Filter<T>): Promise<WithId<T>[]> {
    return this.collection.find(filter).toArray();
  }

  async findPaginated(
    filter: Filter<T> = {} as Filter<T>,
    { page, limit }: PaginationParams,
  ): Promise<PaginatedResponse<WithId<T>>> {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.collection.find(filter).skip(skip).limit(limit).toArray(),
      this.collection.countDocuments(filter),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string): Promise<WithId<T>> {
    const doc = await this.collection.findOne({
      _id: new ObjectId(id),
    } as Filter<T>);

    if (!doc) {
      throw new NotFoundError(this.collection.collectionName, id);
    }
    return doc;
  }

  async findOne(filter: Filter<T>): Promise<WithId<T> | null> {
    return this.collection.findOne(filter);
  }

  async create(data: OptionalUnlessRequiredId<T>): Promise<WithId<T>> {
    const now = new Date();
    const doc = {
      ...data,
      createdAt: now,
      updatedAt: now,
    } as OptionalUnlessRequiredId<T>;

    const result = await this.collection.insertOne(doc);
    return { ...doc, _id: result.insertedId } as WithId<T>;
  }

  async updateById(id: string, update: UpdateFilter<T> | Partial<T>): Promise<WithId<T>> {
    const updateDoc = '$set' in update ? update : { $set: { ...update, updatedAt: new Date() } };

    const result = await this.collection.findOneAndUpdate(
      { _id: new ObjectId(id) } as Filter<T>,
      updateDoc as UpdateFilter<T>,
      { returnDocument: 'after' },
    );

    if (!result) {
      throw new NotFoundError(this.collection.collectionName, id);
    }
    return result;
  }

  async deleteById(id: string): Promise<void> {
    const result = await this.collection.deleteOne({
      _id: new ObjectId(id),
    } as Filter<T>);

    if (result.deletedCount === 0) {
      throw new NotFoundError(this.collection.collectionName, id);
    }
  }

  async count(filter: Filter<T> = {} as Filter<T>): Promise<number> {
    return this.collection.countDocuments(filter);
  }
}
