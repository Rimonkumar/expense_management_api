import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    
    const status = 
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse: any = exception instanceof HttpException 
      ? exception.getResponse() 
      : { message: 'Internal server error' };

    const requestId = uuidv4();
    const errorCode = exception.code || exceptionResponse.errorCode || 'INTERNAL_ERROR';

    const errorBody = {
      success: false,
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      requestId,
      errorCode,
      message: exceptionResponse.message || exception.message,
    };

    // Advanced Error Code Mapping
    if (exception.code === 11000) {
      errorBody.errorCode = 'DUPLICATE_RECORD';
      errorBody.message = 'A record with this unique identifier already exists.';
    }

    this.logger.error(
      `[${requestId}] ${request.method} ${request.url} - Status: ${status} - ErrorCode: ${errorBody.errorCode} - Message: ${errorBody.message}`,
      exception.stack,
    );

    response.status(status).json(errorBody);
  }
}
