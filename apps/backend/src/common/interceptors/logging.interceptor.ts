import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url } = request;
    const correlationId = uuidv4();
    const now = Date.now();

    request.correlationId = correlationId;

    this.logger.log(`[${correlationId}] ${method} ${url}`);

    return next.handle().pipe(
      tap({
        next: () => {
          const response = context.switchToHttp().getResponse();
          const { statusCode } = response;
          this.logger.log(
            `[${correlationId}] ${method} ${url} -> ${statusCode} ${Date.now() - now}ms`,
          );
        },
        error: (error) => {
          this.logger.error(
            `[${correlationId}] ${method} ${url} -> ${error.status || 500} ${Date.now() - now}ms - ${error.message}`,
          );
        },
      }),
    );
  }
}
