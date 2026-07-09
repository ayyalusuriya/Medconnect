/**
 * chatSlice - holds AI Chat Assistant conversation state (right panel).
 */
import { createSlice } from '@reduxjs/toolkit'
import { nanoid } from '@reduxjs/toolkit'

const initialState = {
  sessionId: `session-${Date.now()}`,
  messages: [
    {
      id: 'welcome',
      role: 'assistant',
      content:
        "Hi, I'm Aria \u2014 your AI assistant. Tell me about your visit and I'll log it for you " +
        'automatically. For example: "Met Dr. Smith today. Discussed Product X. Doctor liked ' +
        'efficacy. Shared brochure. Follow-up after two weeks."',
    },
  ],
  isTyping: false,
}

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    addUserMessage: (state, action) => {
      state.messages.push({ id: nanoid(), role: 'user', content: action.payload })
    },
    addAssistantMessage: (state, action) => {
      state.messages.push({ id: nanoid(), role: 'assistant', content: action.payload })
    },
    setTyping: (state, action) => {
      state.isTyping = action.payload
    },
    clearChat: (state) => {
      state.messages = initialState.messages
    },
  },
})

export const { addUserMessage, addAssistantMessage, setTyping, clearChat } = chatSlice.actions
export default chatSlice.reducer
