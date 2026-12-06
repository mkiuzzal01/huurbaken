import { ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AllExceptionsFilter } from './http-exception.filter';

describe('AllExceptionsFilter', () => {
  const createHost = () => {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const host = {
      switchToHttp: () => ({
        getResponse: () => ({ status }),
        getRequest: () => ({ method: 'GET', url: '/api/health' }),
      }),
    } as unknown as ArgumentsHost;

    return { host, status, json };
  };

  it('maps Prisma initialization errors to 503 Service Unavailable', () => {
    const filter = new AllExceptionsFilter();
    const { host, status, json } = createHost();
    const err = new Prisma.PrismaClientInitializationError('Connection failed', '6.0.0');

    filter.catch(err, host);

    expect(status).toHaveBeenCalledWith(HttpStatus.SERVICE_UNAVAILABLE);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.SERVICE_UNAVAILABLE,
        error: 'Service Unavailable',
        message: 'Database connection is unavailable',
      }),
    );
  });

  it('maps Atlas unknown request errors to 503 Service Unavailable', () => {
    const filter = new AllExceptionsFilter();
    const { host, status, json } = createHost();
    const err = new Prisma.PrismaClientUnknownRequestError(
      'Error code 8000 (AtlasError): empty database name not allowed',
      { clientVersion: '6.0.0' },
    );

    filter.catch(err, host);

    expect(status).toHaveBeenCalledWith(HttpStatus.SERVICE_UNAVAILABLE);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.SERVICE_UNAVAILABLE,
        message: 'Database connection is unavailable',
      }),
    );
  });

  it('forwards HttpException status and message', () => {
    const filter = new AllExceptionsFilter();
    const { host, status, json } = createHost();

    filter.catch(new HttpException('Forbidden resource', HttpStatus.FORBIDDEN), host);

    expect(status).toHaveBeenCalledWith(HttpStatus.FORBIDDEN);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.FORBIDDEN,
        message: 'Forbidden resource',
      }),
    );
  });

  it('maps unexpected errors to 500 Internal Server Error', () => {
    const filter = new AllExceptionsFilter();
    const { host, status, json } = createHost();

    filter.catch(new Error('Unexpected failure'), host);

    expect(status).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: 'Internal Server Error',
      }),
    );
  });
});
