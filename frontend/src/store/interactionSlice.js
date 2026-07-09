/**
 * interactionSlice - holds the current Log Interaction form state (left panel).
 * This is the single source of truth shared between the manual form and the
 * AI Chat Assistant's auto-fill output.
 */
import { createSlice } from '@reduxjs/toolkit'

const initialFormState = {
  hcp_name: '',
  interaction_type: 'Meeting',
  interaction_date: new Date().toISOString().slice(0, 10),
  interaction_time: new Date().toTimeString().slice(0, 5),
  attendees: '',
  topics: '',
  materials_shared: '',
  samples_distributed: '',
  sentiment: '',
  outcomes: '',
  followups: '',
  summary: '',
  voice_note_path: null,
}

const interactionSlice = createSlice({
  name: 'interaction',
  initialState: {
    form: initialFormState,
    lastSavedId: null,
    autoFilledFields: [],
  },
  reducers: {
    updateField: (state, action) => {
      const { field, value } = action.payload
      state.form[field] = value
    },
    autoFillForm: (state, action) => {
      const data = action.payload || {}
      const filledKeys = []
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '' && key in state.form) {
          state.form[key] = value
          filledKeys.push(key)
        }
      })
      state.autoFilledFields = filledKeys
    },
    resetForm: (state) => {
      state.form = { ...initialFormState, interaction_date: new Date().toISOString().slice(0, 10) }
      state.autoFilledFields = []
    },
    setLastSavedId: (state, action) => {
      state.lastSavedId = action.payload
    },
  },
})

export const { updateField, autoFillForm, resetForm, setLastSavedId } = interactionSlice.actions
export default interactionSlice.reducer
