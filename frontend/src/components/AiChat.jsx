import { useEffect, useMemo, useRef, useState } from 'react';
import { Bot, Loader2, Send, ShoppingCart, User } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AI_MESSAGE_META_TYPES, AI_NEXT_ACTIONS, isCheckoutDetailsFormMeta } from '@/features/ai/ai.types';
import { buildAiPayload } from '@/features/ai/aiPayloadBuilder';
import { AiCheckoutDetailsForm } from '@/features/ai/components/AiCheckoutDetailsForm';
import { buildCheckoutCommand, buildInitialCheckoutValues } from '@/features/ai/checkoutDetails';
import { useAiChatState } from '@/features/ai/useAiChatState';
import { useAuth } from '@/features/auth/useAuth';
import { runAiCommand } from '@/integrations/api/ai';
import { useCartStore } from '@/store/cartStore';

function toCartProduct(product) {
  return {
    ...product,
    price: Number(product.price)
  };
}

function normalizeAiCartResponse(cart) {
  if (!Array.isArray(cart)) return [];

  return cart
    .map((entry) => {
      const product = entry?.product;
      const qty = Number(entry?.qty);
      const price = Number(product?.price);

      if (!product || !product.id || !product.title || !Number.isFinite(price) || price < 0) {
        return null;
      }

      return {
        product: {
          ...product,
          price
        },
        qty: Number.isFinite(qty) && qty > 0 ? Math.floor(qty) : 1
      };
    })
    .filter(Boolean);
}

export function AiChat() {
  const { messages, aiState, setAiState, appendUserMessage, appendAssistantMessage } = useAiChatState();
  const { user } = useAuth();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef(null);

  const setItems = useCartStore((state) => state.setItems);
  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const latestCheckoutFormMessageIndex = useMemo(
    () =>
      messages.reduce((acc, message, index) => {
        if (message.role === 'assistant' && isCheckoutDetailsFormMeta(message.meta)) {
          return index;
        }

        return acc;
      }, -1),
    [messages]
  );

  const handleAddSuggestion = async (product) => {
    try {
      await addItem(toCartProduct(product), 1);
      toast.success(`${product.title} added to cart`);
    } catch {
      toast.error('Failed to update cart');
    }
  };

  const handleAiResponse = (response) => {
    if (response.cart && response.cart.length >= 0) {
      setItems(normalizeAiCartResponse(response.cart));
    }

    setAiState(response.aiState || null);

    const meta =
      response.nextAction === AI_NEXT_ACTIONS.COLLECT_CUSTOMER_DETAILS
        ? {
            type: AI_MESSAGE_META_TYPES.CHECKOUT_DETAILS_FORM,
            initialValues: buildInitialCheckoutValues({
              user,
              aiState: response.aiState
            })
          }
        : null;

    appendAssistantMessage({
      content: response.messages.join('\n\n'),
      products: Array.isArray(response.productSuggestions) ? response.productSuggestions : [],
      meta
    });

    if (response.orderId) {
      toast.success(`Order placed! ID: ${response.orderId.slice(0, 8)}`);
    }

    if (response.nextAction === AI_NEXT_ACTIONS.COLLECT_CUSTOMER_DETAILS) {
      toast.info('Please review your details and submit checkout.');
    }
  };

  const runCommand = async (text) => {
    const aiPayload = buildAiPayload({
      command: text,
      aiState
    });

    if (import.meta.env.DEV && import.meta.env.VITE_AI_DEBUG === 'true') {
      console.log('[AI DEBUG] Prompt payload sent to backend:', aiPayload);
    }

    const response = await runAiCommand(aiPayload);
    handleAiResponse(response);
  };

  const sendCommand = async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    setInput('');
    appendUserMessage(text);
    setIsLoading(true);

    try {
      await runCommand(text);
    } catch (err) {
      console.error('AI command error:', err);
      const errorMsg = err?.message || 'Something went wrong';
      appendAssistantMessage({
        content: `❌ Error: ${errorMsg}`,
        products: []
      });
      toast.error('AI command failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckoutFormSubmit = async (details) => {
    const command = buildCheckoutCommand(details);
    appendUserMessage(command);
    setIsLoading(true);

    try {
      await runCommand(command);
    } catch (err) {
      console.error('AI checkout submit error:', err);
      const errorMsg = err?.message || 'Something went wrong';
      appendAssistantMessage({
        content: `❌ Error: ${errorMsg}`,
        products: []
      });
      toast.error('Failed to submit checkout details');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-3.5rem)] max-w-2xl flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {messages.map((msg, i) => {
          const showCheckoutForm =
            msg.role === 'assistant' &&
            isCheckoutDetailsFormMeta(msg.meta) &&
            i === latestCheckoutFormMessageIndex &&
            aiState?.status === 'pending_clarification' &&
            aiState?.intent === 'CHECKOUT';

          return (
            <div
              key={i}
              className={`flex gap-3 animate-slide-up ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-ai-accent">
                  <Bot className="h-4 w-4 text-ai-accent-foreground" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-lg px-4 py-3 text-sm ${
                  msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'
                }`}
              >
                <ReactMarkdown
                  components={{
                    p: ({ children }) => <p className="mb-1 last:mb-0">{children}</p>,
                    ul: ({ children }) => <ul className="mb-1 list-disc pl-4">{children}</ul>,
                    li: ({ children }) => <li className="mb-0.5">{children}</li>
                  }}
                >
                  {msg.content}
                </ReactMarkdown>

                {msg.role === 'assistant' && msg.products?.length > 0 && (
                  <div className="mt-3 grid gap-2">
                    {msg.products.map((product) => (
                      <div
                        key={product.id}
                        className="rounded-md border border-border bg-background p-3 text-foreground"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs uppercase tracking-wide text-muted-foreground">
                              {product.category}
                            </p>
                            <p className="font-medium">{product.title}</p>
                            <p className="line-clamp-2 text-sm text-muted-foreground">{product.description}</p>
                            <p className="mt-1 text-sm font-semibold">₹{Number(product.price).toLocaleString()}</p>
                          </div>
                          <Button size="sm" className="gap-1.5" onClick={() => handleAddSuggestion(product)}>
                            <ShoppingCart className="h-3.5 w-3.5" />
                            Add
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {showCheckoutForm && (
                  <AiCheckoutDetailsForm
                    initialValues={msg.meta.initialValues}
                    isSubmitting={isLoading}
                    onSubmit={handleCheckoutFormSubmit}
                  />
                )}
              </div>

              {msg.role === 'user' && (
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-secondary">
                  <User className="h-4 w-4 text-secondary-foreground" />
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-ai-accent">
              <Bot className="h-4 w-4 text-ai-accent-foreground" />
            </div>
            <div className="flex items-center gap-1.5 rounded-lg bg-muted px-4 py-3">
              <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-muted-foreground" />
              <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-muted-foreground [animation-delay:0.2s]" />
              <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-muted-foreground [animation-delay:0.4s]" />
            </div>
          </div>
        )}

        <div ref={scrollRef} />
      </div>

      <div className="border-t border-border bg-background p-4">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            sendCommand();
          }}
          className="flex gap-2"
        >
          <Input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Type a command... e.g. 'List all products'"
            disabled={isLoading}
            className="flex-1"
          />
          <Button type="submit" disabled={isLoading || !input.trim()} size="icon">
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </form>
      </div>
    </div>
  );
}
