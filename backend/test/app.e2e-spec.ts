import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { LeadStatus, OccupancyStatus, PropertyType } from '@prisma/client';
import request from 'supertest';
import { configureApp } from '../src/app.setup';
import { SecurityService } from '../src/common/services/security.service';
import { PrismaService } from '../src/prisma/prisma.service';

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'mongodb://localhost:27017/huurbaken_test';
process.env.JWT_ACCESS_SECRET = 'e2e-test-access-secret-key-123456';
process.env.JWT_REFRESH_SECRET = 'e2e-test-refresh-secret-key-123456';

import { AppModule } from '../src/app.module';

describe('Huurbaken API (e2e)', () => {
  let app: INestApplication;
  let adminPasswordHash: string;

  const storedTokens: Array<{
    id: string;
    adminId: string;
    tokenHash: string;
    expiresAt: Date;
    revokedAt: Date | null;
  }> = [];

  const storedLeads: Array<{
    id: string;
    fullName: string;
    email: string;
    phone: string;
    propertyAddress: string;
    postalCode: string;
    city: string;
    propertyType: PropertyType;
    numberOfUnits: number;
    occupancyStatus: OccupancyStatus;
    estimatedValue: number | null;
    message: string | null;
    status: LeadStatus;
    privacyConsent: boolean;
    createdAt: Date;
    updatedAt: Date;
  }> = [];

  const adminRecord = {
    id: '507f1f77bcf86cd799439001',
    name: 'Huurbaken Admin',
    email: 'admin@huurbaken-demo.de',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const prismaMock = {
    $runCommandRaw: jest.fn().mockResolvedValue({ ok: 1 }),
    $transaction: jest.fn(async (arg: unknown) => {
      if (Array.isArray(arg)) {
        return Promise.all(arg);
      }
      return arg;
    }),
    admin: {
      findUnique: jest.fn(
        async ({
          where,
          select,
        }: {
          where: { id?: string; email?: string };
          select?: Record<string, boolean>;
        }) => {
          if (where.email === adminRecord.email || where.id === adminRecord.id) {
            const full = { ...adminRecord, password: adminPasswordHash };
            if (!select) return full;
            const projected: Record<string, unknown> = {};
            for (const key of Object.keys(select)) {
              if (select[key]) {
                projected[key] = full[key as keyof typeof full];
              }
            }
            return projected;
          }
          return null;
        },
      ),
      update: jest.fn(async ({ data }: { data: Record<string, unknown> }) => ({
        ...adminRecord,
        ...data,
      })),
    },
    refreshToken: {
      create: jest.fn(
        async ({
          data,
        }: {
          data: { adminId: string; tokenHash: string; expiresAt: Date };
        }) => {
          const entry = {
            id: `rt-${storedTokens.length + 1}`,
            adminId: data.adminId,
            tokenHash: data.tokenHash,
            expiresAt: data.expiresAt,
            revokedAt: null,
          };
          storedTokens.push(entry);
          return entry;
        },
      ),
      findUnique: jest.fn(async ({ where }: { where: { tokenHash: string } }) => {
        const match = storedTokens.find((t) => t.tokenHash === where.tokenHash);
        if (!match) return null;
        return { ...match, admin: adminRecord };
      }),
      update: jest.fn(
        async ({
          where,
          data,
        }: {
          where: { id: string };
          data: { revokedAt?: Date };
        }) => {
          const match = storedTokens.find((t) => t.id === where.id);
          if (match && data.revokedAt) {
            match.revokedAt = data.revokedAt;
          }
          return match;
        },
      ),
      updateMany: jest.fn(
        async ({
          where,
          data,
        }: {
          where: { tokenHash?: string; adminId?: string };
          data: { revokedAt: Date };
        }) => {
          let count = 0;
          for (const token of storedTokens) {
            if (
              (where.tokenHash && token.tokenHash === where.tokenHash) ||
              (where.adminId && token.adminId === where.adminId)
            ) {
              token.revokedAt = data.revokedAt;
              count += 1;
            }
          }
          return { count };
        },
      ),
    },
    lead: {
      create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
        const hexSuffix = String(storedLeads.length + 1).padStart(24, '0');
        const lead = {
          id: hexSuffix,
          fullName: String(data.fullName),
          email: String(data.email),
          phone: String(data.phone),
          propertyAddress: String(data.propertyAddress),
          postalCode: String(data.postalCode),
          city: String(data.city),
          propertyType: data.propertyType as PropertyType,
          numberOfUnits: Number(data.numberOfUnits),
          occupancyStatus: data.occupancyStatus as OccupancyStatus,
          estimatedValue: (data.estimatedValue as number | null) ?? null,
          message: (data.message as string | null) ?? null,
          status: LeadStatus.NEW,
          privacyConsent: Boolean(data.privacyConsent),
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        storedLeads.push(lead);
        return lead;
      }),
      findMany: jest.fn(async () => storedLeads),
      count: jest.fn(async () => storedLeads.length),
      groupBy: jest.fn(async () => [
        { status: LeadStatus.NEW, _count: { _all: storedLeads.length } },
      ]),
      findUnique: jest.fn(async ({ where }: { where: { id: string } }) => {
        const found = storedLeads.find((l) => l.id === where.id);
        if (!found) return null;
        return { ...found, notes: [], activities: [] };
      }),
      update: jest.fn(
        async ({
          where,
          data,
        }: {
          where: { id: string };
          data: Record<string, unknown>;
        }) => {
          const found = storedLeads.find((l) => l.id === where.id);
          if (!found) return null;
          Object.assign(found, data, { updatedAt: new Date() });
          return found;
        },
      ),
    },
    leadNote: {
      create: jest.fn(async ({ data }: { data: { leadId: string; adminId: string; content: string } }) => ({
        id: 'note-1',
        leadId: data.leadId,
        adminId: data.adminId,
        content: data.content,
        createdAt: new Date(),
        admin: {
          id: adminRecord.id,
          name: adminRecord.name,
          email: adminRecord.email,
        },
      })),
    },
    leadActivity: {
      create: jest.fn(async () => ({ id: 'act-1' })),
      findMany: jest.fn(async () => []),
    },
    contactMessage: {
      create: jest.fn(async () => ({
        id: 'contact-1',
        createdAt: new Date(),
      })),
    },
  };

  beforeAll(async () => {
    const security = new SecurityService();
    adminPasswordHash = await security.hashPassword('StrongAdmin123!');

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api returns service metadata', async () => {
    const res = await request(app.getHttpServer()).get('/api').expect(200);
    expect(res.body.status).toBe('running');
    expect(res.body.health).toBe('/api/health');
  });

  it('GET /api/docs and self-hosted Swagger assets return 200', async () => {
    await request(app.getHttpServer()).get('/api/docs').expect(200);
    await request(app.getHttpServer()).get('/api/docs/swagger-ui.css').expect(200);
    await request(app.getHttpServer()).get('/api/docs/swagger-ui-bundle.js').expect(200);
    await request(app.getHttpServer())
      .get('/api/docs/swagger-ui-standalone-preset.js')
      .expect(200);
    await request(app.getHttpServer()).get('/api/docs/swagger-ui-init.js').expect(200);
    const jsonRes = await request(app.getHttpServer()).get('/api/docs-json').expect(200);
    expect(jsonRes.body.openapi).toBe('3.0.0');
  });

  it('GET /api/health returns connected status', async () => {
    const res = await request(app.getHttpServer()).get('/api/health').expect(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.database).toBe('connected');
  });

  it('POST /api/leads validates payload and creates lead', async () => {
    await request(app.getHttpServer())
      .post('/api/leads')
      .send({ fullName: 'Incomplete' })
      .expect(400);

    const res = await request(app.getHttpServer())
      .post('/api/leads')
      .send({
        fullName: 'Jan van der Berg',
        email: 'jan@example-huurbaken.de',
        phone: '+49 30 5550100',
        propertyAddress: 'Kastanienallee 10',
        postalCode: '10435',
        city: 'Berlin',
        propertyType: PropertyType.MULTI_FAMILY_BUILDING,
        numberOfUnits: 4,
        occupancyStatus: OccupancyStatus.FULLY_RENTED,
        estimatedValue: 950000,
        message: 'Sample rented property',
        privacyConsent: true,
      })
      .expect(201);

    expect(res.body.status).toBe(LeadStatus.NEW);
    expect(res.body.id).toBeTruthy();
  });

  it('POST /api/contact creates a contact message', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/contact')
      .send({
        name: 'Anna Meyer',
        email: 'anna@example-huurbaken.de',
        subject: 'Acquisition question',
        message: 'We would like to discuss a property valuation next week.',
      })
      .expect(201);

    expect(res.body.id).toBe('contact-1');
  });

  it('protects admin routes and supports login, refresh rotation, lead workflow, and logout', async () => {
    await request(app.getHttpServer()).get('/api/admin/leads').expect(401);

    await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'admin@huurbaken-demo.de', password: 'WrongPassword1' })
      .expect(401);

    const loginRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'admin@huurbaken-demo.de', password: 'StrongAdmin123!' })
      .expect(200);

    const accessToken = loginRes.body.accessToken as string;
    const cookies = loginRes.headers['set-cookie'];
    expect(accessToken).toBeTruthy();
    expect(cookies).toBeDefined();

    const meRes = await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
    expect(meRes.body.email).toBe('admin@huurbaken-demo.de');
    expect(meRes.body.password).toBeUndefined();

    const refreshRes = await request(app.getHttpServer())
      .post('/api/auth/refresh')
      .set('Cookie', cookies)
      .send({})
      .expect(200);
    const rotatedAccessToken = refreshRes.body.accessToken as string;
    const rotatedCookies = refreshRes.headers['set-cookie'];
    expect(rotatedAccessToken).toBeTruthy();

    const dashRes = await request(app.getHttpServer())
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${rotatedAccessToken}`)
      .expect(200);
    expect(dashRes.body.summary.totalLeads).toBe(1);

    const leadsRes = await request(app.getHttpServer())
      .get('/api/admin/leads?sortBy=createdAt&sortOrder=desc&page=1&limit=10')
      .set('Authorization', `Bearer ${rotatedAccessToken}`)
      .expect(200);
    expect(leadsRes.body.items).toHaveLength(1);
    const leadId = leadsRes.body.items[0].id as string;

    const statusRes = await request(app.getHttpServer())
      .patch(`/api/admin/leads/${leadId}/status`)
      .set('Authorization', `Bearer ${rotatedAccessToken}`)
      .send({ status: LeadStatus.QUALIFIED })
      .expect(200);
    expect(statusRes.body.status).toBe(LeadStatus.QUALIFIED);

    const noteRes = await request(app.getHttpServer())
      .post(`/api/admin/leads/${leadId}/notes`)
      .set('Authorization', `Bearer ${rotatedAccessToken}`)
      .send({ content: 'Initial owner call completed.' })
      .expect(201);
    expect(noteRes.body.content).toBe('Initial owner call completed.');

    await request(app.getHttpServer())
      .post('/api/auth/logout')
      .set('Cookie', rotatedCookies)
      .send({})
      .expect(200);
  });
});
