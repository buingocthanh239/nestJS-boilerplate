import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ErrorResponse } from 'src/common/base/response';
import {
  CannotCreateEntityIdMapError,
  EntityNotFoundError,
  QueryFailedError,
} from 'typeorm';
import { ContextService } from '../context/context.service';
import { AppLogger } from '../logger/app-logger.service';

@Catch(
  HttpException,
  QueryFailedError,
  EntityNotFoundError,
  CannotCreateEntityIdMapError,
)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger: ReturnType<AppLogger['forContext']>;
  private readonly errorStatusMap: Record<string, HttpStatus> = {
    QueryFailedError: HttpStatus.INTERNAL_SERVER_ERROR,
    EntityNotFoundError: HttpStatus.INTERNAL_SERVER_ERROR,
    CannotCreateEntityIdMapError: HttpStatus.INTERNAL_SERVER_ERROR,
  };

  constructor(private contextService: ContextService, appLogger: AppLogger) {
    this.logger = appLogger.forContext(HttpExceptionFilter.name);
  }

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const requestId = this.contextService.getRequestId();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const { status, messages } = this.handleException(exception);
    const errorResponse: ErrorResponse = {
      success: false,
      status_code: status,
      request_id: requestId,
      path: request.originalUrl,
      messages,
    };

    const err =
      exception instanceof Error
        ? { message: exception.message, stack: exception.stack }
        : { message: String(exception) };
    this.logger.error('exception caught', err);

    request['responseBody'] = errorResponse;

    response.status(status).json(errorResponse);
  }

  private handleException(exception: unknown): {
    status: number;
    messages: string[];
  } {
    if (exception instanceof HttpException) {
      return {
        status: exception.getStatus(),
        messages: this.extractHttpExceptionMessage(exception),
      };
    }

    const exceptionName = (exception as any)?.constructor?.name;
    const status =
      this.errorStatusMap[exceptionName] || HttpStatus.INTERNAL_SERVER_ERROR;
    const messages = (exception as any)?.message || 'Internal server error';

    return {
      status,
      messages: Array.isArray(messages) ? messages : [messages],
    };
  }

  private extractHttpExceptionMessage(exception: HttpException): string[] {
    const response = exception.getResponse();
    const message =
      typeof response === 'object' && 'message' in response
        ? response.message
        : exception.message;

    // Ensure the message is always a string array
    return Array.isArray(message) ? message : [message as string];
  }
}
