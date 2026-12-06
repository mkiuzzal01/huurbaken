import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

const SWAGGER_CDN_BASE =
  'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.34.1';

/**
 * Applies shared HTTP middleware, CORS, validation, exception filters, and Swagger setup
 * for both long-running Node servers and serverless adapters.
 */
export function configureApp(app: INestApplication): ConfigService {
  const configService = app.get(ConfigService);

  app.setGlobalPrefix('api');

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'", SWAGGER_CDN_BASE],
          styleSrc: ["'self'", "'unsafe-inline'", SWAGGER_CDN_BASE],
          imgSrc: ["'self'", 'data:', SWAGGER_CDN_BASE],
          connectSrc: ["'self'"],
        },
      },
    }),
  );
  app.use(cookieParser());

  const corsOrigins = configService.get<string[]>('corsOrigins') ?? [
    'http://localhost:3000',
    'http://localhost:5173',
  ];

  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new LoggingInterceptor());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Huurbaken API')
    .setDescription(
      'REST API for the Huurbaken real estate acquisition platform and internal admin system.',
    )
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
      'access-token',
    )
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  const isServerless = process.env.VERCEL === '1';

  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'Huurbaken API Documentation',
    ...(isServerless
      ? {
          customCssUrl: `${SWAGGER_CDN_BASE}/swagger-ui.css`,
          customJs: [
            `${SWAGGER_CDN_BASE}/swagger-ui-bundle.js`,
            `${SWAGGER_CDN_BASE}/swagger-ui-standalone-preset.js`,
          ],
        }
      : {}),
  });

  return configService;
}
