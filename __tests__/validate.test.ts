/// <reference types="vitest/globals" />
import type { Request, Response } from 'express';
import { validate } from '../src/middleware/validate.js';
import { z } from 'zod';
import { ValidationError } from '../src/core/errors.js';

function mockReq(overrides: Partial<Request> = {}): Request {
  return { body: {}, params: {}, query: {}, ...overrides } as unknown as Request;
}

function mockRes(): Response {
  return {} as Response;
}

describe('validate middleware', () => {
  const schema = z.object({ name: z.string().min(1) });

  it('should pass when body is valid', () => {
    const req = mockReq({ body: { name: 'Alice' } });
    const next = vi.fn();

    validate({ body: schema })(req, mockRes(), next);

    expect(next).toHaveBeenCalledOnce();
    expect(req.body).toEqual({ name: 'Alice' });
  });

  it('should throw ValidationError when body is invalid', () => {
    const req = mockReq({ body: {} });
    const next = vi.fn();

    expect(() => validate({ body: schema })(req, mockRes(), next)).toThrow(ValidationError);
    expect(next).not.toHaveBeenCalled();
  });

  it('should validate params', () => {
    const paramSchema = z.object({ id: z.string().regex(/^[a-fA-F0-9]{24}$/) });
    const req = mockReq({ params: { id: '507f1f77bcf86cd799439011' } as Record<string, string> });
    const next = vi.fn();

    validate({ params: paramSchema })(req, mockRes(), next);

    expect(next).toHaveBeenCalledOnce();
  });

  it('should throw ValidationError for invalid params', () => {
    const paramSchema = z.object({ id: z.string().regex(/^[a-fA-F0-9]{24}$/) });
    const req = mockReq({ params: { id: 'invalid' } as Record<string, string> });
    const next = vi.fn();

    expect(() => validate({ params: paramSchema })(req, mockRes(), next)).toThrow(ValidationError);
  });
});
