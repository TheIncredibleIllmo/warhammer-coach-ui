import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { usePreferences } from '@/app/preferences'
import { useTexts } from '.'

/** Tells the browser which language the page is in, and fetches the texts of the API again when it changes. */
export function LanguageSync() {
  const language = usePreferences((state) => state.language)
  const { name } = useTexts().app
  const queryClient = useQueryClient()
  const loaded = useRef(language)

  useEffect(() => {
    document.documentElement.lang = language
    document.title = name
    if (loaded.current === language) return
    loaded.current = language
    queryClient.removeQueries({ type: 'inactive' })
    queryClient.invalidateQueries()
  }, [language, name, queryClient])

  return null
}
