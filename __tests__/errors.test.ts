/// <reference types="vitest/globals" />
import { AppError, NotFoundError, ValidationError, UnauthorizedError } from '../src/core/errors.js';

describe('Custom Errors', () => {
  it('AppError should have correct properties', () => {
    const err = new AppError('test', 400, 'TEST');
    expect(err.message).toBe('test');
    expect(err.statusCode).toBe(400);
    expect(err.code).toBe('TEST');
    expect(err.isOperational).toBe(true);
    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(AppError);
  });

  it('NotFoundError should default to 404', () => {
    const err = new NotFoundError('User', '123');
    expect(err.statusCode).toBe(404);
    expect(err.code).toBe('NOT_FOUND');
    expect(err.message).toContain('123');
  });

  it('ValidationError should include details', () => {
    const details = { name: ['required'] };
    const err = new ValidationError('Bad input', details);
    expect(err.statusCode).toBe(400);
    expect(err.details).toEqual(details);
  });

  it('UnauthorizedError should default to 401', () => {
    const err = new UnauthorizedError();
    expect(err.statusCode).toBe(401);
    expect(err.code).toBe('UNAUTHORIZED');
  });
});
