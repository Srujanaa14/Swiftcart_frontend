"use client"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import { useState } from "react"

export default function Providers({ children }: { children: React.ReactNode }) {

  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime:            60 * 1000,  // 1 minute — data stays fresh 
        refetchOnWindowFocus: true,       // refetch when user comes back to tab
        retry:                1,          // retry once if request fails
      }
    }
  }))

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {/* DevTools — only shows in development, hidden in production */}
      <ReactQueryDevtools initialIsOpen={true} /> // 
    </QueryClientProvider>
  )
}

