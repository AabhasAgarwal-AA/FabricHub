'use client'
import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bot, X, Send, Sparkles, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/stores/uiStore'
import { useAuthStore } from '@/stores/authStore'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

const SUGGESTION_CHIPS = [
  'What fabrics do you recommend for summer dresses?',
  'Find affordable cotton fabrics',
  'What\'s the MOQ for silk products?',
  'Compare linen vs cotton',
]

export default function AIChatAssistant() {
  const { isChatOpen, toggleChat } = useUIStore()
  const token = useAuthStore((s) => s.token)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        "Hi there! I'm your FabricHub AI assistant. I can help you find fabrics, compare products, and answer questions about our marketplace. What are you looking for today?",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const scrollViewportRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      if (scrollViewportRef.current) {
        scrollViewportRef.current.scrollTop = scrollViewportRef.current.scrollHeight
      }
    })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, isLoading, scrollToBottom])

  useEffect(() => {
    if (isChatOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300)
    }
  }, [isChatOpen])

  const sendMessage = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || isLoading) return

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, token }),
      })

      const data = await res.json()

      if (!res.ok) throw new Error(data.error || 'Failed to get response')

      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, assistantMessage])
    } catch {
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content:
          'Sorry, I encountered an error processing your request. Please try again in a moment.',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage(input)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  const handleSuggestionClick = (suggestion: string) => {
    sendMessage(suggestion)
  }

  return (
    <>
      {/* Floating Toggle Button */}
      <AnimatePresence>
        {!isChatOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            onClick={toggleChat}
            className={cn(
              'fixed bottom-6 right-6 z-50',
              'flex items-center justify-center',
              'h-14 w-14',
              'bg-primary text-primary-foreground',
              'hover:bg-fh-hover-strong',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
              'transition-colors duration-200',
              'cursor-pointer'
            )}
            aria-label="Open AI chat assistant"
          >
            <Bot className="h-6 w-6 relative z-10" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Panel */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 350, damping: 30 }}
            className={cn(
              'fixed bottom-6 right-6 z-50',
              'flex flex-col overflow-hidden',
              'border-l border-fh-border bg-fh-surface',
              'w-[calc(100vw-2rem)] sm:w-[380px] h-[500px]'
            )}
          >
            {/* Header - flex-shrink-0 prevents it from being squeezed */}
            <div className="flex-shrink-0 flex items-center justify-between px-4 py-3 border-b border-fh-border bg-fh-surface">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center justify-center h-8 w-8 bg-fh-elevated">
                  <Sparkles className="h-4 w-4 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-fh-text leading-tight">
                    FabricHub AI
                  </h3>
                  <p className="text-[11px] text-fh-text-secondary leading-tight">
                    Marketplace Assistant
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleChat}
                className="h-8 w-8 text-fh-text-secondary hover:text-fh-text hover:bg-fh-hover"
                aria-label="Close chat"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Messages Area - min-h-0 is the key fix for flex overflow */}
            <div
              ref={scrollViewportRef}
              className={cn(
                'flex-1 min-h-0 overflow-y-auto',
                'px-4 py-3'
              )}
              style={{ scrollbarWidth: 'thin', scrollbarColor: 'var(--fh-text-tertiary) transparent' }}
            >
              <div className="space-y-4">
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={cn(
                      'flex gap-2.5',
                      msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                    )}
                  >
                    {/* Avatar */}
                    <div
                      className={cn(
                        'flex-shrink-0 flex items-center justify-center h-7 w-7 text-xs font-medium mt-0.5',
                        msg.role === 'assistant'
                          ? 'bg-fh-elevated text-fh-text-secondary'
                          : 'bg-fh-elevated text-fh-text-secondary'
                      )}
                    >
                      {msg.role === 'assistant' ? (
                        <Bot className="h-4 w-4" />
                      ) : (
                        'You'
                      )}
                    </div>

                    {/* Bubble */}
                    <div
                      className={cn(
                        'max-w-[80%] px-3.5 py-2.5 text-sm leading-relaxed',
                        msg.role === 'assistant'
                          ? 'bg-fh-elevated text-fh-text'
                          : 'bg-primary text-primary-foreground'
                      )}
                    >
                      <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                      <p
                        className={cn(
                          'text-[10px] mt-1',
                          msg.role === 'assistant'
                            ? 'text-fh-text-muted'
                            : 'text-fh-text-secondary'
                        )}
                      >
                        {msg.timestamp.toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </motion.div>
                ))}

                {/* Typing Indicator */}
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-2.5"
                  >
                    <div className="flex-shrink-0 flex items-center justify-center h-7 w-7 bg-fh-elevated text-fh-text-secondary">
                      <Bot className="h-4 w-4" />
                    </div>
                    <div className="bg-fh-elevated px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <Loader2 className="h-3.5 w-3.5 text-fh-text-muted animate-spin" />
                        <span className="text-xs text-fh-text-muted">
                          Thinking...
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Suggestion Chips - flex-shrink-0 keeps it pinned */}
            {messages.length <= 1 && !isLoading && (
              <div className="flex-shrink-0 px-4 py-2 border-t border-fh-border bg-fh-surface">
                <p className="text-[11px] text-fh-text-muted mb-2 font-medium">
                  Quick suggestions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTION_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      onClick={() => handleSuggestionClick(chip)}
                      className={cn(
                        'text-[11px] leading-tight px-2.5 py-1.5',
                        'border border-fh-input-border text-fh-text-secondary',
                        'hover:bg-fh-hover',
                        'transition-colors duration-150 cursor-pointer',
                        'text-left'
                      )}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Area - flex-shrink-0 keeps it always visible */}
            <form
              onSubmit={handleSubmit}
              className="flex-shrink-0 flex items-end gap-2 border-t border-fh-border bg-fh-surface px-3 py-2.5"
            >
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about fabrics..."
                rows={1}
                className={cn(
                  'flex-1 resize-none border border-fh-input-border bg-fh-elevated px-3 py-2 text-sm text-fh-text',
                  'placeholder:text-fh-text-muted',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:border-ring',
                  'transition-all duration-150',
                  'min-h-[36px] max-h-[100px]'
                )}
                style={{
                  height: 'auto',
                  overflow: 'hidden',
                }}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement
                  target.style.height = 'auto'
                  target.style.height = `${Math.min(target.scrollHeight, 100)}px`
                }}
                disabled={isLoading}
              />
              <Button
                type="submit"
                size="icon"
                disabled={!input.trim() || isLoading}
                className={cn(
                  'h-9 w-9 flex-shrink-0',
                  'bg-primary text-primary-foreground hover:opacity-90',
                  'disabled:opacity-40 disabled:cursor-not-allowed',
                  'transition-all duration-150'
                )}
                aria-label="Send message"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}