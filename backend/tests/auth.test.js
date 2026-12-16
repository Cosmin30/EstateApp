import bcrypt from 'bcrypt';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import app from '../app.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/User.js';

const validUser = {
  name: 'Cosmin Popescu',
  email: 'cosmin@example.com',
  password: 'Parola123',
  role: 'agent',
};

describe('Auth API', () => {
  let mongoServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDB(mongoServer.getUri('estatehub_test'));
    await User.init();
  });

  afterAll(async () => {
    await disconnectDB();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    await User.deleteMany({});
  });

  it('înregistrează un utilizator și salvează parola hash-uită', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send(validUser)
      .expect(201);

    expect(response.body.success).toBe(true);
    expect(response.body.data.token).toEqual(expect.any(String));
    expect(response.body.data.user).toMatchObject({
      name: validUser.name,
      email: validUser.email,
      role: 'agent',
    });
    expect(response.body.data.user).not.toHaveProperty('passwordHash');

    const storedUser = await User.findOne({ email: validUser.email }).select(
      '+passwordHash',
    );
    expect(storedUser).not.toBeNull();
    expect(storedUser.passwordHash).not.toBe(validUser.password);
    expect(await bcrypt.compare(validUser.password, storedUser.passwordHash)).toBe(
      true,
    );
  });

  it('respinge înregistrarea cu date invalide', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'A',
        email: 'nu-este-email',
        password: 'slaba',
        role: 'admin',
      })
      .expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.errors.map((error) => error.field)).toEqual(
      expect.arrayContaining(['name', 'email', 'password', 'role']),
    );
  });

  it('respinge înregistrarea cu un email deja folosit (409)', async () => {
    await request(app).post('/api/auth/register').send(validUser).expect(201);

    const response = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, name: 'Alt utilizator' })
      .expect(409);

    expect(response.body.success).toBe(false);
    expect(response.body.message).toMatch(/există deja/i);
  });

  it('autentifică utilizatorul cu datele corecte', async () => {
    await request(app).post('/api/auth/register').send(validUser).expect(201);

    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: validUser.email, password: validUser.password })
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.token).toEqual(expect.any(String));
    expect(response.body.data.user.email).toBe(validUser.email);
  });

  it('respinge autentificarea cu parolă greșită (401)', async () => {
    await request(app).post('/api/auth/register').send(validUser).expect(201);

    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: validUser.email, password: 'ParolaGresita1' })
      .expect(401);

    expect(response.body.success).toBe(false);
  });

  it('returnează utilizatorul curent pentru un token valid', async () => {
    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send(validUser)
      .expect(201);

    const token = registerResponse.body.data.token;

    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.user.email).toBe(validUser.email);
  });

  it('respinge cererile fără token sau cu token invalid (401)', async () => {
    await request(app).get('/api/auth/me').expect(401);
    await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer token-invalid')
      .expect(401);
  });
});
