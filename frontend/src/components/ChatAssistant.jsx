import { useState, useRef, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { Send, Mic, Sparkles, Bot, User, Loader2 } from 'lucide-react'
import { addUserMessage, addAssistantMessage, setTyping } from '../store/chatSlice'
import { autoFillForm } from '../store/interactionSlice'
import { useSendChatMessageMutation } from '../store/apiSlice'

const SUGGESTIONS = [
  'Met Dr. Smith today. Discussed Product X. Doctor liked efficacy. Shared brochure. Follow-up after two weeks.',
  'Show me past interactions with Dr. Chen',
  'Suggest a follow-up plan for Dr. Kumar',
]

export default function ChatAssistant() {
  const dispatch = useDispatch()
  const { sessionId, messages, isTyping } = useSelector((state) => state.chat)
  const [input, setInput] = useState('')
  const [sendChatMessage] = useSendChatMessageMutation()
  const [isRecording, setIsRecording] = useState(false)
  const scrollRef = useRef(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, isTyping])

  const handleSend = async (textOverride) => {
    const text = (textOverride ?? input).trim()
    if (!text) return

    dispatch(addUserMessage(text))
    setInput('')
    dispatch(setTyping(true))

    try {
      const res = await sendChatMessage({ session_id: sessionId, message: text }).unwrap()
      dispatch(addAssistantMessage(res.reply))
      if (res.form_autofill) {
        dispatch(autoFillForm(res.form_autofill))
        toast.success('Form auto-filled from your message.')
      }
    } catch (err) {
      dispatch(addAssistantMessage("Sorry, I couldn't process that. Please check the backend connection and try again."))
      toast.error(err?.data?.detail || 'AI assistant request failed.')
    } finally {
      dispatch(setTyping(false))
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleMicClick = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast('Voice input is not supported in this browser.', { icon: '🎙️' })
      return
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    recognition.lang = 'en-US'
    recognition.onstart = () => setIsRecording(true)
    recognition.onend = () => setIsRecording(false)
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      setInput((prev) => (prev ? `${prev} ${transcript}` : transcript))
    }
    recognition.start()
  }

  return (
    <div className="card flex h-full flex-col">
      <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white">
          <Sparkles size={16} />
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Aria — AI Assistant</h2>
          <p className="text-xs text-slate-400">Describe the visit — I'll fill the form for you</p>
        </div>
        <span className="ml-auto flex items-center gap-1.5 text-xs font-medium text-emerald-600">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Online
        </span>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''} animate-fadeIn`}>
            <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
              msg.role === 'user' ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
            }`}>
              {msg.role === 'user' ? <User size={13} /> : <Bot size={13} />}
            </div>
            <div className={`max-w-[80%] rounded-xl2 px-3.5 py-2.5 text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'bg-brand-600 text-white rounded-tr-sm'
                : 'bg-slate-100 text-slate-700 rounded-tl-sm dark:bg-slate-800 dark:text-slate-200'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800">
              <Bot size={13} />
            </div>
            <div className="flex items-center gap-1 rounded-xl2 rounded-tl-sm bg-slate-100 px-4 py-3 dark:bg-slate-800">
              <span className="h-1.5 w-1.5 animate-pulseSoft rounded-full bg-slate-400" style={{ animationDelay: '0ms' }} />
              <span className="h-1.5 w-1.5 animate-pulseSoft rounded-full bg-slate-400" style={{ animationDelay: '150ms' }} />
              <span className="h-1.5 w-1.5 animate-pulseSoft rounded-full bg-slate-400" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}

        {messages.length <= 1 && (
          <div className="space-y-2 pt-2">
            <p className="text-xs font-semibold text-slate-400">Try one of these:</p>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => handleSend(s)}
                className="block w-full rounded-lg border border-slate-200 px-3 py-2 text-left text-xs text-slate-600 transition hover:border-brand-300 hover:bg-brand-50/50 dark:border-slate-700 dark:text-slate-300"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-slate-100 p-4 dark:border-slate-800">
        <div className="flex items-end gap-2 rounded-xl2 border border-slate-200 bg-slate-50 p-2 focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-500/20 dark:bg-slate-900 dark:border-slate-700">
          <textarea
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your visit notes..."
            className="max-h-28 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none dark:text-slate-200"
          />
          <button
            onClick={handleMicClick}
            className={`btn-ghost !px-2.5 ${isRecording ? 'text-rose-500 animate-pulseSoft' : ''}`}
            title="Voice input"
          >
            <Mic size={18} />
          </button>
          <button onClick={() => handleSend()} disabled={isTyping || !input.trim()} className="btn-primary !px-3 !py-2">
            {isTyping ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          </button>
        </div>
      </div>
    </div>
  )
}
