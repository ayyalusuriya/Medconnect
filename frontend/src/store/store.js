import { configureStore } from '@reduxjs/toolkit'
import { apiSlice } from './apiSlice'
import interactionReducer from './interactionSlice'
import chatReducer from './chatSlice'
import userReducer from './userSlice'

export const store = configureStore({
  reducer: {
    [apiSlice.reducerPath]: apiSlice.reducer,
    interaction: interactionReducer,
    chat: chatReducer,
    user: userReducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(apiSlice.middleware),
})
