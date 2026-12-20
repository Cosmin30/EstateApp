/** Utilitare comune pentru testele platformei publice. */
import jwt from 'jsonwebtoken';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { Property } from '../models/Property.js';
import { User } from '../models/User.js';

/** Pornește o bază MongoDB în memorie pentru fișierul de test curent. */
export function useTestDatabase(dbName) {
  let mongoServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDB(mongoServer.getUri(dbName));
    await Promise.all([User.init(), Property.init()]);
  });

  afterEach(async () => {
    const collections = await mongoose.connection.db.collections();
    await Promise.all(collections.map((c) => c.deleteMany({})));
  });

  afterAll(async () => {
    await disconnectDB();
    await mongoServer.stop();
  });
}

let counter = 0;

/** Creează un utilizator și întoarce header-ul de autentificare (același JWT ca modulul auth). */
export async function createUser(overrides = {}) {
  counter += 1;
  const user = await User.create({
    name: `Utilizator ${counter}`,
    email: `user${counter}@test.ro`,
    passwordHash: 'hash-de-test',
    role: 'user',
    ...overrides,
  });
  const token = jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtSecret);
  return { user, token, auth: { Authorization: `Bearer ${token}` } };
}

export function propertyData(agentId, overrides = {}) {
  return {
    title: 'Apartament 2 camere',
    transactionType: 'sale',
    propertyType: 'apartment',
    price: 100_000,
    rooms: 2,
    area: 50,
    yearBuilt: 2010,
    address: { city: 'Cluj-Napoca', neighborhood: 'Gheorgheni', street: 'Str. Test 1' },
    location: { type: 'Point', coordinates: [23.62, 46.76] },
    images: [{ url: 'https://example.com/1.jpg' }],
    status: 'published',
    agent: agentId,
    ...overrides,
  };
}

export const createProperty = (agentId, overrides) => Property.create(propertyData(agentId, overrides));
