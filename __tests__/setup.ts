/// <reference types="vitest/globals" />
import { MongoMemoryServer } from 'mongodb-memory-server';
import { MongoClient, type Db } from 'mongodb';
import { beforeAll, afterAll, beforeEach } from 'vitest';

let mongod: MongoMemoryServer;
let client: MongoClient;
let db: Db;

export function getTestDb(): Db {
  return db;
}

export function getTestClient(): MongoClient {
  return client;
}

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  client = new MongoClient(uri);
  await client.connect();
  db = client.db('test');
});

beforeEach(async () => {
  const collections = await db.listCollections().toArray();
  for (const col of collections) {
    await db.collection(col.name).deleteMany({});
  }
});

afterAll(async () => {
  await client.close();
  await mongod.stop();
});
