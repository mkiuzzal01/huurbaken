import { readFileSync } from 'fs';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import type { Request, Response } from 'express';
import helmet from 'helmet';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

interface SwaggerAssetEntry {
  fileName: string;
  filePath: string;
  contentType: string;
}

// Resolve each file explicitly so serverless tracers bundle the static Swagger UI assets.
const SWAGGER_STATIC_ASSETS: ReadonlyArray<SwaggerAssetEntry> = [
  {
    fileName: 'swagger-ui.css',
    filePath: require.resolve('swagger-ui-dist/swagger-ui.css'),
    contentType: 'text/css; charset=utf-8',
  },
  {
    fileName: 'swagger-ui-bundle.js',
    filePath: require.resolve('swagger-ui-dist/swagger-ui-bundle.js'),
    contentType: 'application/javascript; charset=utf-8',
  },
  {
    fileName: 'swagger-ui-standalone-preset.js',
    filePath: require.resolve('swagger-ui-dist/swagger-ui-standalone-preset.js'),
    contentType: 'application/javascript; charset=utf-8',
  },
  {
    fileName: 'favicon-32x32.png',
    filePath: require.resolve('swagger-ui-dist/favicon-32x32.png'),
    contentType: 'image/png',
  },
  {
    fileName: 'favicon-16x16.png',
    filePath: require.resolve('swagger-ui-dist/favicon-16x16.png'),
    contentType: 'image/png',
  },
];

function registerSwaggerStaticRoutes(app: INestApplication): void {
  const httpAdapter = app.getHttpAdapter();
  const assetCache = new Map<string, Buffer>();

  for (const asset of SWAGGER_STATIC_ASSETS) {
    const serveAsset = (_req: Request, res: Response): void => {
      let buffer = assetCache.get(asset.filePath);
      if (!buffer) {
        buffer = readFileSync(asset.filePath);
        assetCache.set(asset.filePath, buffer);
      }
      res.type(asset.contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(buffer);
    };

    httpAdapter.get(`/api/docs/${asset.fileName}`, serveAsset);
    httpAdapter.get(`/api/docs/docs/${asset.fileName}`, serveAsset);
  }
}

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
          scriptSrc: ["'self'", "'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:'],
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

  registerSwaggerStaticRoutes(app);

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'Huurbaken API Documentation',
    swaggerOptions: {
      persistAuthorization: true,
      validatorUrl: null,
    },
  });

  return configService;
}
