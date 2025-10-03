import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url } = request;
    const now = Date.now();

    // Log simplificado para reduzir uso de memória
    console.log(`📨 ${method} ${url}`);

    return next.handle().pipe(
      tap((data) => {
        const responseTime = Date.now() - now;
        console.log(`✅ ${method} ${url} - ${responseTime}ms`);

        // Log apenas se houver erro ou se for uma rota importante
        if (url.includes('/auth') || url.includes('/health')) {
          console.log('📤 Response status: OK');
        }
      }),
    );
  }
}
