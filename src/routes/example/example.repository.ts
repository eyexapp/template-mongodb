import type { Db } from 'mongodb';
import { BaseRepository } from '../../database/base.repository.js';
import type { UserDocument } from './example.schema.js';

export class UserRepository extends BaseRepository<UserDocument> {
  constructor(db: Db) {
    super(db, 'users');
  }
}
