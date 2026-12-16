export class AppError extends Error {
  constructor(statusCode, message, errors) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;

    if (errors) {
      this.errors = errors;
    }
  }
}
