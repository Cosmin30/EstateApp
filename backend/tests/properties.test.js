import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { createProperty, createUser, useTestDatabase } from './helpers.js';

useTestDatabase('estatehub_properties_test');

describe('API public /api/properties', () => {
  let agent;

  beforeEach(async () => {
    ({ user: agent } = await createUser({ role: 'agent' }));
    await createProperty(agent._id, { title: 'Ieftin Cluj', price: 80_000, area: 40, rooms: 1 });
    await createProperty(agent._id, { title: 'Scump Cluj', price: 250_000, area: 100, rooms: 3, yearBuilt: 2022 });
    await createProperty(agent._id, {
      title: 'Chirie Iași',
      transactionType: 'rent',
      price: 450,
      area: 45,
      address: { city: 'Iași', neighborhood: 'Copou' },
    });
    await createProperty(agent._id, { title: 'Ciornă', status: 'draft' });
    await createProperty(agent._id, { title: 'Arhivat', status: 'archived' });
  });

  it('returnează doar anunțurile publicate, cu total și paginare', async () => {
    const res = await request(app).get('/api/properties?limit=2&page=1');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.pagination).toMatchObject({ page: 1, limit: 2, total: 3, totalPages: 2 });
    const titles = res.body.data.map((p) => p.title);
    expect(titles).not.toContain('Ciornă');
    expect(titles).not.toContain('Arhivat');
  });

  it('aplică filtrele pe server (tranzacție, oraș, preț, camere, an) și sortarea', async () => {
    const res = await request(app).get(
      '/api/properties?transactionType=sale&city=cluj-napoca&minPrice=50000&maxPrice=300000&minRooms=1&sort=price_desc',
    );
    expect(res.status).toBe(200);
    expect(res.body.pagination.total).toBe(2);
    expect(res.body.data.map((p) => p.title)).toEqual(['Scump Cluj', 'Ieftin Cluj']);

    const byYear = await request(app).get('/api/properties?minYear=2020');
    expect(byYear.body.data.map((p) => p.title)).toEqual(['Scump Cluj']);
  });

  it('calculează prețul pe m² pentru fiecare proprietate', async () => {
    const res = await request(app).get('/api/properties?sort=price_asc&transactionType=sale');
    const cheap = res.body.data.find((p) => p.title === 'Ieftin Cluj');
    expect(cheap.pricePerSqm).toBe(2000); // 80 000 / 40
  });

  it('respinge filtrele invalide cu 400', async () => {
    const res = await request(app).get('/api/properties?minPrice=500&maxPrice=100');
    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ success: false });

    const badRooms = await request(app).get('/api/properties?minRooms=0');
    expect(badRooms.status).toBe(400);

    const badSort = await request(app).get('/api/properties?sort=hack');
    expect(badSort.status).toBe(400);
  });

  it('GET /:id întoarce detaliile cu agentul, 404 pentru ciornă și 400 pentru id invalid', async () => {
    const list = await request(app).get('/api/properties?city=Iași');
    const id = list.body.data[0]._id;

    const ok = await request(app).get(`/api/properties/${id}`);
    expect(ok.status).toBe(200);
    expect(ok.body.data.agent).toMatchObject({ name: agent.name });
    expect(ok.body.data.agent.passwordHash).toBeUndefined();

    const draft = await createProperty(agent._id, { status: 'draft' });
    expect((await request(app).get(`/api/properties/${draft._id}`)).status).toBe(404);
    expect((await request(app).get('/api/properties/nu-este-id')).status).toBe(400);
  });

  it('compară maximum 3 proprietăți, păstrând ordinea cerută', async () => {
    const { body } = await request(app).get('/api/properties?sort=price_asc');
    const ids = body.data.map((p) => p._id);

    const res = await request(app).get(`/api/properties/compare?ids=${[ids[2], ids[0]].join(',')}`);
    expect(res.status).toBe(200);
    expect(res.body.data.map((p) => p._id)).toEqual([ids[2], ids[0]]);

    const tooMany = await request(app).get(`/api/properties/compare?ids=${[...ids, agent._id].join(',')}`);
    expect(tooMany.status).toBe(400);
  });

  it('trimite o solicitare de contact către agentul proprietății', async () => {
    const { body } = await request(app).get('/api/properties?limit=1');
    const res = await request(app)
      .post(`/api/properties/${body.data[0]._id}/contact`)
      .send({ name: 'Ion Pop', email: 'ion@test.ro', message: 'Aș dori o vizionare săptămâna viitoare.' });
    expect(res.status).toBe(201);

    const invalid = await request(app)
      .post(`/api/properties/${body.data[0]._id}/contact`)
      .send({ name: 'I', email: 'nu-e-email', message: 'scurt' });
    expect(invalid.status).toBe(400);
    expect(invalid.body.errors.length).toBeGreaterThan(0);
  });
});
