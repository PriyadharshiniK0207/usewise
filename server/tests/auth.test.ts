import request from 'supertest';
import { createApp } from '../src/app';
import { OutgoingEmail, setEmailSenderForTests } from '../src/utils/mailer';

const app = createApp();

describe('Auth & User API', () => {
  const capturedEmails: OutgoingEmail[] = [];

  beforeEach(() => {
    capturedEmails.length = 0;
    setEmailSenderForTests(async (email) => {
      capturedEmails.push(email);
    });
  });

  afterAll(() => {
    setEmailSenderForTests(null);
  });

  it('registers, logs in, rotates refresh token, and blocks duplicate emails', async () => {
    const registerRes = await request(app).post('/api/auth/register').send({
      name: 'Priya',
      email: 'priya@example.com',
      password: 'StrongPassword123!'
    });

    expect(registerRes.status).toBe(201);
    expect(registerRes.body.data.user.email).toBe('priya@example.com');
    expect(registerRes.body.data.user.passwordHash).toBeUndefined();
    expect(registerRes.body.data.accessToken).toBeTruthy();
    expect(registerRes.body.data.refreshToken).toBeTruthy();

    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'Priya Again',
      email: 'PRIYA@example.com',
      password: 'StrongPassword123!'
    });
    expect(dupRes.status).toBe(409);

    const oldRefresh = registerRes.body.data.refreshToken;
    const refreshRes = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: oldRefresh });
    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.data.refreshToken).not.toBe(oldRefresh);

    // Reusing old rotated refresh token must fail
    const reuseRes = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: oldRefresh });
    expect(reuseRes.status).toBe(401);

    // Fresh login succeeds
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'priya@example.com',
      password: 'StrongPassword123!'
    });
    expect(loginRes.status).toBe(200);

    // Protected route works with access token
    const meRes = await request(app)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${loginRes.body.data.accessToken}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.name).toBe('Priya');
  });

  it('supports forgot password and resets password via token', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Arun',
      email: 'arun@example.com',
      password: 'OldPassword123!'
    });

    // Unknown email still returns generic 200
    const unknownRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'nobody@example.com' });
    expect(unknownRes.status).toBe(200);
    expect(capturedEmails).toHaveLength(0);

    const forgotRes = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'arun@example.com' });
    expect(forgotRes.status).toBe(200);
    expect(capturedEmails).toHaveLength(1);

    const tokenMatch = /token=([a-f0-9]+)/.exec(capturedEmails[0].text);
    expect(tokenMatch).not.toBeNull();
    const token = tokenMatch![1];

    const resetRes = await request(app).post('/api/auth/reset-password').send({
      token,
      newPassword: 'NewPassword456!'
    });
    expect(resetRes.status).toBe(200);

    const oldLogin = await request(app).post('/api/auth/login').send({
      email: 'arun@example.com',
      password: 'OldPassword123!'
    });
    expect(oldLogin.status).toBe(401);

    const newLogin = await request(app).post('/api/auth/login').send({
      email: 'arun@example.com',
      password: 'NewPassword456!'
    });
    expect(newLogin.status).toBe(200);
  });

  it('updates preferences and deletes account with all data', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Karthik',
      email: 'karthik@example.com',
      password: 'Password123!'
    });
    const token = reg.body.data.accessToken;

    const patchRes = await request(app)
      .patch('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Karthik S',
        preferences: {
          theme: 'dark',
          notificationHour: 8,
          notificationMinute: 30,
          defaultReminderDays: [14, 7, 1, 0]
        }
      });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.user.preferences.theme).toBe('dark');
    expect(patchRes.body.data.user.preferences.defaultReminderDays).toEqual([14, 7, 1, 0]);

    await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Passport',
        category: 'Documents',
        expiryDate: '2030-05-10'
      });

    // Wrong password cannot delete account
    const wrongDel = await request(app)
      .delete('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ password: 'WrongPassword' });
    expect(wrongDel.status).toBe(401);

    const delRes = await request(app)
      .delete('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ password: 'Password123!' });
    expect(delRes.status).toBe(200);

    const meAfter = await request(app)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meAfter.status).toBe(401);
  });
});
