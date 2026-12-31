import request from 'supertest';
import { createApp } from '../src/app';

const app = createApp();

async function createUserAndGetToken(email: string, name = 'Test User') {
  const res = await request(app).post('/api/auth/register').send({
    name,
    email,
    password: 'Password123!'
  });
  return res.body.data.accessToken as string;
}

describe('Items & Dashboard API', () => {
  const TODAY = '2026-12-30';

  it('enforces per-user data isolation', async () => {
    const aliceToken = await createUserAndGetToken('alice@example.com', 'Alice');
    const bobToken = await createUserAndGetToken('bob@example.com', 'Bob');

    const created = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({
        name: 'Alice Health Insurance',
        category: 'Insurance',
        expiryDate: '2027-01-20',
        price: 250,
        repeatCycle: 'yearly'
      });

    expect(created.status).toBe(201);
    const itemId = created.body.data.item.id;

    // Bob cannot view, edit, renew, or delete Alice's item
    const getRes = await request(app)
      .get(`/api/items/${itemId}`)
      .set('Authorization', `Bearer ${bobToken}`);
    expect(getRes.status).toBe(404);

    const patchRes = await request(app)
      .patch(`/api/items/${itemId}`)
      .set('Authorization', `Bearer ${bobToken}`)
      .send({ name: 'Hacked' });
    expect(patchRes.status).toBe(404);

    const renewRes = await request(app)
      .post(`/api/items/${itemId}/renew`)
      .set('Authorization', `Bearer ${bobToken}`)
      .send({});
    expect(renewRes.status).toBe(404);

    const delRes = await request(app)
      .delete(`/api/items/${itemId}`)
      .set('Authorization', `Bearer ${bobToken}`);
    expect(delRes.status).toBe(404);
  });

  it('computes dashboard counts, search, category/status filters, and sorting', async () => {
    const token = await createUserAndGetToken('meera@example.com', 'Meera');

    await request(app).post('/api/items').set('Authorization', `Bearer ${token}`).send({
      name: 'Expired Milk',
      category: 'Food',
      expiryDate: '2026-12-28',
      today: TODAY
    });
    await request(app).post('/api/items').set('Authorization', `Bearer ${token}`).send({
      name: 'Netflix Plan',
      category: 'Subscription',
      expiryDate: '2027-01-03',
      price: 15.99,
      repeatCycle: 'monthly',
      photo: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
      today: TODAY
    });
    await request(app).post('/api/items').set('Authorization', `Bearer ${token}`).send({
      name: 'Car Warranty',
      category: 'Warranty',
      expiryDate: '2027-06-01',
      price: 500,
      today: TODAY
    });

    const dash = await request(app)
      .get(`/api/items/dashboard?today=${TODAY}`)
      .set('Authorization', `Bearer ${token}`);
    expect(dash.status).toBe(200);
    expect(dash.body.data.counts).toEqual({
      total: 3,
      expired: 1,
      expiringSoon: 1,
      safe: 1,
      used: 0
    });
    expect(dash.body.data.upcoming[0].name).toBe('Expired Milk');

    const soonOnly = await request(app)
      .get(`/api/items?status=expiring_soon&today=${TODAY}`)
      .set('Authorization', `Bearer ${token}`);
    expect(soonOnly.body.data.items).toHaveLength(1);
    expect(soonOnly.body.data.items[0].name).toBe('Netflix Plan');
    expect(soonOnly.body.data.items[0].hasPhoto).toBe(true);
    // List omits raw base64 photo to keep payloads lightweight
    expect(soonOnly.body.data.items[0].photo).toBeUndefined();

    const searchRes = await request(app)
      .get(`/api/items?search=warr&today=${TODAY}`)
      .set('Authorization', `Bearer ${token}`);
    expect(searchRes.body.data.items).toHaveLength(1);
    expect(searchRes.body.data.items[0].category).toBe('Warranty');

    const byPriceDesc = await request(app)
      .get(`/api/items?sortBy=price&sortOrder=desc&today=${TODAY}`)
      .set('Authorization', `Bearer ${token}`);
    expect(byPriceDesc.body.data.items[0].name).toBe('Car Warranty');
  });

  it('renews repeating and non-repeating items and keeps history', async () => {
    const token = await createUserAndGetToken('deepak@example.com', 'Deepak');

    const monthly = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Gym Membership',
        category: 'Subscription',
        expiryDate: '2026-01-31',
        price: 30,
        repeatCycle: 'monthly'
      });

    const renewed = await request(app)
      .post(`/api/items/${monthly.body.data.item.id}/renew`)
      .set('Authorization', `Bearer ${token}`)
      .send({ note: 'Paid via card', today: '2026-01-30' });

    expect(renewed.status).toBe(200);
    expect(renewed.body.data.item.expiryDate).toBe('2026-02-28');
    expect(renewed.body.data.item.renewalHistory).toHaveLength(1);
    expect(renewed.body.data.item.renewalHistory[0].previousExpiryDate).toBe('2026-01-31');
    expect(renewed.body.data.item.renewalHistory[0].newExpiryDate).toBe('2026-02-28');

    const oneTime = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Cough Syrup',
        category: 'Medicine',
        expiryDate: '2026-12-31',
        repeatCycle: 'none'
      });

    // Requires explicit newExpiryDate when cycle is none
    const missingDate = await request(app)
      .post(`/api/items/${oneTime.body.data.item.id}/renew`)
      .set('Authorization', `Bearer ${token}`)
      .send({});
    expect(missingDate.status).toBe(400);

    const renewedCustom = await request(app)
      .post(`/api/items/${oneTime.body.data.item.id}/renew`)
      .set('Authorization', `Bearer ${token}`)
      .send({ newExpiryDate: '2027-12-31', note: 'Bought fresh bottle' });
    expect(renewedCustom.status).toBe(200);
    expect(renewedCustom.body.data.item.expiryDate).toBe('2027-12-31');
  });

  it('marks items as used and calculates real savings', async () => {
    const token = await createUserAndGetToken('siva@example.com', 'Siva');
    const created = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Organic Milk',
        category: 'Food',
        expiryDate: '2027-01-05',
        price: 85,
        today: TODAY
      });

    const usedRes = await request(app)
      .post(`/api/items/${created.body.data.item.id}/use`)
      .set('Authorization', `Bearer ${token}`)
      .send({ today: TODAY });
    expect(usedRes.status).toBe(200);
    expect(usedRes.body.data.item.isUsed).toBe(true);

    const dash = await request(app)
      .get(`/api/items/dashboard?today=${TODAY}`)
      .set('Authorization', `Bearer ${token}`);
    expect(dash.body.data.counts.used).toBe(1);
    expect(dash.body.data.counts.total).toBe(0);
    expect(dash.body.data.savings.savedAmount).toBe(85);
  });
});
