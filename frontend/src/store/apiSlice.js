/**
 * RTK Query API slice - centralizes all backend HTTP calls with caching,
 * loading/error states, and automatic refetching.
 */
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: BASE_URL }),
  tagTypes: ['Interaction'],
  endpoints: (builder) => ({
    getInteractions: builder.query({
      query: (params) => ({ url: '/interaction', params }),
      providesTags: ['Interaction'],
    }),
    getInteraction: builder.query({
      query: (id) => `/interaction/${id}`,
      providesTags: (result, error, id) => [{ type: 'Interaction', id }],
    }),
    createInteraction: builder.mutation({
      query: (body) => ({ url: '/interaction', method: 'POST', body }),
      invalidatesTags: ['Interaction'],
    }),
    updateInteraction: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/interaction/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Interaction'],
    }),
    deleteInteraction: builder.mutation({
      query: (id) => ({ url: `/interaction/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Interaction'],
    }),
    sendChatMessage: builder.mutation({
      query: (body) => ({ url: '/chat', method: 'POST', body }),
    }),
    uploadVoiceNote: builder.mutation({
      query: (formData) => ({ url: '/voice-summary', method: 'POST', body: formData }),
    }),
  }),
})

export const {
  useGetInteractionsQuery,
  useGetInteractionQuery,
  useCreateInteractionMutation,
  useUpdateInteractionMutation,
  useDeleteInteractionMutation,
  useSendChatMessageMutation,
  useUploadVoiceNoteMutation,
} = apiSlice
