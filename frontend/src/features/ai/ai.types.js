export const AI_NEXT_ACTIONS = {
  NONE: 'NONE',
  SHOW_PRODUCTS: 'SHOW_PRODUCTS',
  ASK_CLARIFY: 'ASK_CLARIFY',
  COLLECT_CUSTOMER_DETAILS: 'COLLECT_CUSTOMER_DETAILS'
};

export const AI_MESSAGE_META_TYPES = {
  CHECKOUT_DETAILS_FORM: 'checkout_details_form'
};

export function isCheckoutDetailsFormMeta(meta) {
  return meta?.type === AI_MESSAGE_META_TYPES.CHECKOUT_DETAILS_FORM;
}
