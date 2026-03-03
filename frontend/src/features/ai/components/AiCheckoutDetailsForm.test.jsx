import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AiCheckoutDetailsForm } from './AiCheckoutDetailsForm';

describe('AiCheckoutDetailsForm', () => {
  it('renders prefilled values', () => {
    render(
      <AiCheckoutDetailsForm
        initialValues={{ name: 'John', email: 'john@example.com', address: 'Main St' }}
        isSubmitting={false}
        onSubmit={vi.fn()}
      />
    );

    expect(screen.getByLabelText('Name')).toHaveValue('John');
    expect(screen.getByLabelText('Email')).toHaveValue('john@example.com');
    expect(screen.getByLabelText('Address')).toHaveValue('Main St');
  });

  it('shows validation errors and does not submit invalid form', async () => {
    const onSubmit = vi.fn();

    render(
      <AiCheckoutDetailsForm
        initialValues={{ name: '', email: '', address: '' }}
        isSubmitting={false}
        onSubmit={onSubmit}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Submit checkout details' }));

    expect(await screen.findByText('Name is required')).toBeInTheDocument();
    expect(await screen.findByText('Invalid email address')).toBeInTheDocument();
    expect(await screen.findByText('Address is required')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits normalized valid form', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <AiCheckoutDetailsForm
        initialValues={{ name: 'John', email: 'john@example.com', address: 'Main St' }}
        isSubmitting={false}
        onSubmit={onSubmit}
      />
    );

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: '  John Doe  ' } });
    fireEvent.change(screen.getByLabelText('Address'), { target: { value: '  123 Main Street  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit checkout details' }));

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'John Doe',
      email: 'john@example.com',
      address: '123 Main Street'
    });
  });
});
