import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request } from 'express';

/**
 * Log mọi request vào/ra với duration.
 * Log ở level INFO cho request bình thường, WARN cho request chậm > 1s.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<Request>();
    const { method, url } = req;
    const startTime = Date.now();

    return next.handle().pipe(
      tap(() => {
        const duration = Date.now() - startTime;
        const logMsg = `${method} ${url} — ${duration}ms`;
        if (duration > 1000) {
          this.logger.warn(`[SLOW] ${logMsg}`);
        } else {
          this.logger.log(logMsg);
        }
      }),
    );
  }
}
