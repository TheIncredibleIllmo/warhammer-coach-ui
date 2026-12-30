import { configureStore } from '@reduxjs/toolkit'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createRouter, type RouterHistory, RouterProvider } from '@tanstack/react-router'
import { MotionConfig } from 'motion/react'
import { Provider, useDispatch, useSelector } from 'react-redux'
import { drillReducer } from '@/features/training/drillSlice'
import { LanguageSync } from '@/i18n/LanguageSync'
import { routeTree } from '@/routeTree.gen'

const createStore = () => configureStore({ reducer: { drill: drillReducer } })
type Store = ReturnType<typeof createStore>

export const useAppDispatch = useDispatch.withTypes<Store['dispatch']>()
export const useAppSelector = useSelector.withTypes<ReturnType<Store['getState']>>()

const createAppRouter = (history?: RouterHistory) => createRouter({ routeTree, history })

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>
  }
}

/** The whole app with its own state. Tests and stories pass a memory history. */
export function createApp(history?: RouterHistory) {
  const store = createStore()
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const router = createAppRouter(history)

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <LanguageSync />
        <MotionConfig reducedMotion="user">
          <RouterProvider router={router} />
        </MotionConfig>
      </QueryClientProvider>
    </Provider>
  )
}
