import { LoggerService, LogLevel } from '@nestjs/common';

export class AppLogger implements LoggerService {
  private context?: string;

  constructor(context?: string) {
    this.context = context;
  }

  log(message: any, context?: string) {
    this.printMessage('log', message, context);
  }

  error(message: any, trace?: string, context?: string) {
    this.printMessage('error', message, context, trace);
  }

  warn(message: any, context?: string) {
    this.printMessage('warn', message, context);
  }

  debug?(message: any, context?: string) {
    this.printMessage('debug', message, context);
  }

  verbose?(message: any, context?: string) {
    this.printMessage('verbose', message, context);
  }

  setLogLevels?(levels: LogLevel[]) {
    // noop
  }

  private printMessage(
    level: string,
    message: any,
    context?: string,
    trace?: string,
  ) {
    const timestamp = new Date().toISOString();
    const ctx = context || this.context || 'App';
    const prefix = `[${timestamp}] [${level.toUpperCase()}] [${ctx}]`;

    if (typeof message === 'object') {
      process.stdout.write(`${prefix} ${JSON.stringify(message)}\n`);
    } else {
      process.stdout.write(`${prefix} ${message}\n`);
    }

    if (trace) {
      process.stdout.write(`${prefix} ${trace}\n`);
    }
  }
}
