import { useMutation } from '@tanstack/react-query';
import { createOrder } from '@/integrations/api/orders';
export function useCreateOrder() {
  return useMutation({
    mutationFn: createOrder
  });
}
