import request from 'supertest';
import { createApp } from '../src/app';
import { OutgoingEmail, setEmailSenderForTests } from '../src/utils/mailer';

const app = createApp();

describe('Health & Public Web Pages', () => {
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

  it('serves /health, /privacy, /terms, and /delete-account pages', async () => {
    const health = await request(app).get('/health');
    expect(health.status).toBe(200);
    expect(health.body.data.database).toBe('connected');

    const privacy = await request(app).get('/privacy');
    expect(privacy.status).toBe(200);
    expect(privacy.text).toContain('Privacy Policy');

    const terms = await request(app).get('/terms');
    expect(terms.status).toBe(200);
    expect(terms.text).toContain('Terms of Service');

    const deletePage = await request(app).get('/delete-account');
    expect(deletePage.status).toBe(200);
    expect(deletePage.text).toContain('Delete Your UseWise Account');
  });

  it('completes web account deletion flow via GET confirm page + POST submit', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Nisha',
      email: 'nisha@example.com',
      password: 'Password123!'
    });
    const accessToken = reg.body.data.accessToken;

    const formRes = await request(app)
      .post('/delete-account/request')
      .type('form')
      .send({ email: 'nisha@example.com' });
    expect(formRes.status).toBe(200);
    expect(capturedEmails).toHaveLength(1);

    const tokenMatch = /token=([a-f0-9]+)/.exec(capturedEmails[0].text);
    expect(tokenMatch).not.toBeNull();
    const token = tokenMatch![1];

    // GET confirm page must NOT delete the account yet
    const confirmPage = await request(app).get(`/delete-account/confirm?token=${token}`);
    expect(confirmPage.status).toBe(200);
    const stillAlive = await request(app)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(stillAlive.status).toBe(200);

    // POST confirm permanently deletes account
    const confirmSubmit = await request(app)
      .post('/delete-account/confirm')
      .type('form')
      .send({ token });
    expect(confirmSubmit.status).toBe(200);
    expect(confirmSubmit.text).toContain('Account Deleted');

    const afterDelete = await request(app)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(afterDelete.status).toBe(401);
  });
});
