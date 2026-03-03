import { describe, expect, it } from 'vitest';
import { buildCheckoutCommand, buildInitialCheckoutValues } from './checkoutDetails';

describe('checkoutDetails helpers', () => {
  it('prefers aiState customer values over user profile values', () => {
    const values = buildInitialCheckoutValues({
      user: { name: 'User Name', email: 'user@site.com', address: 'User Address' },
      aiState: {
        data: {
          customer: {
            name: 'AI Name',
            email: 'ai@site.com',
            address: 'AI Address'
          }
        }
      }
    });

    expect(values).toEqual({
      name: 'AI Name',
      email: 'ai@site.com',
      address: 'AI Address'
    });
  });

  it('falls back to user profile when aiState values are missing', () => {
    const values = buildInitialCheckoutValues({
      user: { name: 'User Name', email: 'user@site.com', address: 'User Address' },
      aiState: {
        data: {
          customer: {
            name: ' '
          }
        }
      }
    });

    expect(values).toEqual({
      name: 'User Name',
      email: 'user@site.com',
      address: 'User Address'
    });
  });

  it('builds normalized checkout command string', () => {
    const command = buildCheckoutCommand({
      name: '  John   Doe  ',
      email: ' john@example.com ',
      address: ' 221B   Baker   Street '
    });

    expect(command).toBe('Name John Doe Email john@example.com Address 221B Baker Street');
  });
});
