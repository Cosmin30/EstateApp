import { describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { createProperty, createUser, propertyData, useTestDatabase } from './helpers.js';

useTestDatabase('estatehub_agent_test');
describe('Anunțuri și vizionări', () => {
  it('creează și publică un anunț din panoul agentului', async () => {
    const { user, auth } = await createUser({ role: 'agent' });
    const { agent, ...body } = propertyData(user._id, { status: 'draft' });
    const created = await request(app).post('/api/agent/properties').set(auth).send(body);
    expect(created.status).toBe(201);
    const id = created.body.data._id;
    const published = await request(app).patch(`/api/agent/properties/${id}`).set(auth).send({ status: 'published', price: 90000 });
    expect(published.status).toBe(200);
    expect(published.body.data.pricePerSqm).toBe(1800);
    expect(published.body.data.priceHistory.map((p) => p.price)).toEqual([100000, 90000]);
    const list = await request(app).get('/api/agent/properties').set(auth);
    expect(list.body.data).toHaveLength(1);
    expect(list.body.data[0].status).toBe('published');
  });
  it('validează datele numerice ale anunțului', async () => {
    const { user, auth } = await createUser({ role: 'agent' });
    const res = await request(app).post('/api/agent/properties').set(auth).send(propertyData(user._id, { price: 0 }));
    expect(res.status).toBe(400);
  });
  it('filtrează anunțurile în dreptunghiul selectat', async () => {
    const { user } = await createUser({ role: 'agent' });
    await createProperty(user._id);
    await createProperty(user._id, { location: { type: 'Point', coordinates: [26.1, 44.4] } });
    const res = await request(app).get('/api/properties?west=23&south=46&east=24&north=47');
    expect(res.status).toBe(200);
    expect(res.body.pagination.total).toBe(1);
  });
  it('calculează media pe cartier pentru tranzacția selectată', async () => {
    const { user } = await createUser({ role: 'agent' });
    await createProperty(user._id);
    await createProperty(user._id, { price: 150000 });
    const res = await request(app).get('/api/market-insights?city=Cluj-Napoca');
    expect(res.body.data[0]).toMatchObject({ neighborhood: 'Gheorgheni', average: 2500, count: 2 });
  });
  it('înregistrează și confirmă o vizionare', async () => {
    const agent = await createUser({ role: 'agent' });
    const visitor = await createUser();
    const property = await createProperty(agent.user._id);
    const startsAt = new Date(Date.now() + 86400000).toISOString();
    const created = await request(app).post(`/api/viewings/${property._id}`).set(visitor.auth).send({ startsAt });
    expect(created.status).toBe(201);
    const id = created.body.data._id;
    const confirmed = await request(app).patch(`/api/viewings/${id}`).set(agent.auth).send({ status: 'confirmed' });
    expect(confirmed.body.data.status).toBe('confirmed');
    const calendar = await request(app).get('/api/viewings').set(agent.auth);
    expect(calendar.body.data[0].property.title).toBe(property.title);
  });
  it('salvează numele din profil', async () => {
    const { auth } = await createUser();
    const res = await request(app).patch('/api/profile').set(auth).send({ name: 'Cosmin Pop' });
    expect(res.body.data.name).toBe('Cosmin Pop');
  });
});
