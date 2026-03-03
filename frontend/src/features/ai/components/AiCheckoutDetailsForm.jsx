import { useEffect, useState } from 'react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const checkoutDetailsSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: z.string().trim().email('Invalid email address').max(255),
  address: z.string().trim().min(1, 'Address is required').max(500)
});

function toFormState(initialValues) {
  return {
    name: initialValues?.name ?? '',
    email: initialValues?.email ?? '',
    address: initialValues?.address ?? ''
  };
}

export function AiCheckoutDetailsForm({ initialValues, isSubmitting, onSubmit }) {
  const [form, setForm] = useState(() => toFormState(initialValues));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm(toFormState(initialValues));
    setErrors({});
  }, [initialValues]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const result = checkoutDetailsSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors = {};
      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    await onSubmit(result.data);
  };

  return (
    <form onSubmit={handleSubmit} className="mt-3 grid gap-3 rounded-md border border-border bg-background p-3 text-foreground">
      <div className="grid gap-1.5">
        <Label htmlFor="ai-checkout-name">Name</Label>
        <Input
          id="ai-checkout-name"
          value={form.name}
          onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
          placeholder="John Doe"
          disabled={isSubmitting}
        />
        {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="ai-checkout-email">Email</Label>
        <Input
          id="ai-checkout-email"
          type="email"
          value={form.email}
          onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
          placeholder="john@example.com"
          disabled={isSubmitting}
        />
        {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="ai-checkout-address">Address</Label>
        <Input
          id="ai-checkout-address"
          value={form.address}
          onChange={(event) => setForm((prev) => ({ ...prev, address: event.target.value }))}
          placeholder="123 Main St"
          disabled={isSubmitting}
        />
        {errors.address && <p className="text-xs text-destructive">{errors.address}</p>}
      </div>

      <Button type="submit" size="sm" className="justify-self-end" disabled={isSubmitting}>
        {isSubmitting ? 'Submitting...' : 'Submit checkout details'}
      </Button>
    </form>
  );
}
