import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { Property } from '../models/Property.js';
import { createProperty, createUser, useTestDatabase } from './helpers.js';

useTestDatabase('estatehub_account_test');

describe('Favorite, căutări salvate și notificări de preț', () => {
  let agent;
  let visitor;
  let property;

  beforeEach(async () => {
    ({ user: agent } = await createUser({ role: 'agent' }));
    visitor = await createUser();
    property = await createProperty(agent._id);
  });

  it('cere autentificare pentru favorite (401)', async () => {
    const res = await request(app).get('/api/favorites');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('adaugă, listează și elimină favorite; duplicatul dă 409', async () => {
    const add = await request(app).post('/api/favorites').set(visitor.auth).send({ propertyId: property._id });
    expect(add.status).toBe(201);

    const dup = await request(app).post('/api/favorites').set(visitor.auth).send({ propertyId: property._id });
    expect(dup.status).toBe(409);

    const list = await request(app).get('/api/favorites').set(visitor.auth);
    expect(list.body.data).toHaveLength(1);
    expect(list.body.data[0].property.title).toBe(property.title);

    expect((await request(app).delete(`/api/favorites/${property._id}`).set(visitor.auth)).status).toBe(204);
    expect((await request(app).delete(`/api/favorites/${property._id}`).set(visitor.auth)).status).toBe(404);
  });

  it('salvează, refolosește și șterge căutări; alt utilizator primește 403', async () => {
    const created = await request(app)
      .post('/api/saved-searches')
      .set(visitor.auth)
      .send({ name: 'Cluj vânzare', filters: { city: 'Cluj-Napoca', transactionType: 'sale', minRooms: '2' } });
    expect(created.status).toBe(201);
    expect(created.body.data.filters).toEqual({ city: 'Cluj-Napoca', transactionType: 'sale', minRooms: 2 });

    const list = await request(app).get('/api/saved-searches').set(visitor.auth);
    expect(list.body.data[0].resultCount).toBe(1);

    const id = created.body.data._id;
    const used = await request(app).post(`/api/saved-searches/${id}/use`).set(visitor.auth);
    expect(used.body.data.lastUsedAt).toBeTruthy();

    const other = await createUser();
    expect((await request(app).delete(`/api/saved-searches/${id}`).set(other.auth)).status).toBe(403);
    expect((await request(app).delete(`/api/saved-searches/${id}`).set(visitor.auth)).status).toBe(204);
  });

  it('respinge numele duplicat (409) și filtrele invalide (400) la căutări salvate', async () => {
    const body = { name: 'Căutarea mea', filters: { city: 'Iași' } };
    await request(app).post('/api/saved-searches').set(visitor.auth).send(body);
    expect((await request(app).post('/api/saved-searches').set(visitor.auth).send(body)).status).toBe(409);

    const invalid = await request(app)
      .post('/api/saved-searches')
      .set(visitor.auth)
      .send({ name: 'Rău', filters: { minPrice: 900, maxPrice: 100 } });
    expect(invalid.status).toBe(400);
  });

  it('înregistrează istoricul prețului și notifică utilizatorii interesați la scădere', async () => {
    await request(app).post('/api/favorites').set(visitor.auth).send({ propertyId: property._id });
    const searcher = await createUser();
    await request(app)
      .post('/api/saved-searches')
      .set(searcher.auth)
      .send({ name: 'Sub 120k', filters: { maxPrice: 120000 } });

    // Simulăm editarea prețului din panoul agentului
    const doc = await Property.findById(property._id);
    doc.price = 90_000;
    await doc.save();

    const history = await request(app).get(`/api/properties/${property._id}/price-history`);
    expect(history.body.data.history.map((h) => h.price)).toEqual([100_000, 90_000]);

    const notif = await request(app).get('/api/notifications').set(visitor.auth);
    expect(notif.body.unread).toBe(1);
    expect(notif.body.data[0]).toMatchObject({ type: 'price_drop', data: { oldPrice: 100_000, newPrice: 90_000, dropPercent: 10 } });

    const searcherNotif = await request(app).get('/api/notifications').set(searcher.auth);
    expect(searcherNotif.body.data[0].data.reason).toBe('saved_search');

    // O creștere de preț nu generează notificări
    doc.price = 95_000;
    await doc.save();
    expect((await request(app).get('/api/notifications').set(visitor.auth)).body.data).toHaveLength(1);

    const read = await request(app).patch('/api/notifications/read-all').set(visitor.auth);
    expect(read.body.data.updated).toBe(1);
  });
});
