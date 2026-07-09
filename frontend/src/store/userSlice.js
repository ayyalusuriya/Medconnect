/**
 * userSlice - current logged-in sales rep (mocked; wire up to real auth later).
 */
import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  id: 'rep-001',
  name: 'Alex Morgan',
  role: 'Senior Sales Representative',
  territory: 'North Zone',
  avatarInitials: 'AM',
  theme: 'light',
}

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light'
    },
  },
})

export const { toggleTheme } = userSlice.actions
export default userSlice.reducer
