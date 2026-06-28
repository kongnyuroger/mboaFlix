import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcryptjs';
import request from 'supertest';
import { App } from 'supertest/types';
import configuration from '../config/configuration';
import { validationSchema } from '../config/validation.schema';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { AuthModule } from './auth.module';

interface AuthResponseBody {
  accessToken: string;
  refreshToken: string;
  user: { email: string; passwordHash?: string };
}

interface MeResponseBody {
  email: string;
  passwordHash?: string;
}

type MockedPrismaService = {
  user: {
    findUnique: jest.Mock;
    create: jest.Mock;
    update: jest.Mock;
  };
  refreshToken: {
    create: jest.Mock;
    findFirst: jest.Mock;
    delete: jest.Mock;
    deleteMany: jest.Mock;
  };
};

function buildUser(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    id: 'user-id',
    email: 'user@example.com',
    name: 'Test User',
    avatar: null,
    passwordHash: null,
    googleId: null,
    role: 'USER',
    language: 'FR',
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

describe('AuthController (integration)', () => {
  let app: INestApplication<App>;
  let prisma: MockedPrismaService;

  beforeAll(async () => {
    prisma = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      refreshToken: {
        create: jest.fn(),
        findFirst: jest.fn(),
        delete: jest.fn(),
        deleteMany: jest.fn(),
      },
    };

    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          load: [configuration],
          validationSchema,
          validationOptions: { abortEarly: false },
        }),
        PrismaModule,
        AuthModule,
      ],
    })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('POST /auth/register creates a user and returns tokens', async () => {
    const createdUser = buildUser({
      id: 'new-user-id',
      email: 'new@example.com',
      name: 'New User',
      passwordHash: 'hashed-password',
    });

    prisma.user.findUnique.mockResolvedValueOnce(null);
    prisma.user.create.mockResolvedValueOnce(createdUser);
    prisma.refreshToken.create.mockResolvedValueOnce({});

    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'New User',
        email: 'new@example.com',
        password: 'Password123!',
      })
      .expect(201);

    const body = res.body as AuthResponseBody;
    expect(body.accessToken).toBeDefined();
    expect(body.refreshToken).toBeDefined();
    expect(body.user.email).toBe('new@example.com');
    expect(body.user.passwordHash).toBeUndefined();
  });

  it('POST /auth/login with wrong password returns 401', async () => {
    const passwordHash = await bcrypt.hash('CorrectPass1!', 10);
    prisma.user.findUnique.mockResolvedValueOnce(
      buildUser({ email: 'exists@example.com', passwordHash }),
    );

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'exists@example.com', password: 'WrongPassword1!' })
      .expect(401);
  });

  it('GET /auth/me without token returns 401', async () => {
    await request(app.getHttpServer()).get('/auth/me').expect(401);
  });

  it('GET /auth/me with valid token returns user object', async () => {
    const password = 'CorrectPass1!';
    const passwordHash = await bcrypt.hash(password, 10);
    const user = buildUser({ email: 'me@example.com', passwordHash });

    prisma.user.findUnique.mockResolvedValueOnce(user);
    prisma.refreshToken.create.mockResolvedValueOnce({});

    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: user.email, password })
      .expect(200);

    prisma.user.findUnique.mockResolvedValueOnce(user);

    const loginBody = loginRes.body as AuthResponseBody;
    const meRes = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${loginBody.accessToken}`)
      .expect(200);

    const meBody = meRes.body as MeResponseBody;
    expect(meBody.email).toBe(user.email);
    expect(meBody.passwordHash).toBeUndefined();
  });
});
