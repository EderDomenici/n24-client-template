import { useEffect, useState, useCallback } from 'react'

type Theme = 'light' | 'dark' | 'system'

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('theme') as Theme) || 'system'
    }
    return 'system'
  })

  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light')
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [targetTheme, setTargetTheme] = useState<'light' | 'dark'>('light')

  const applyTheme = useCallback((effectiveTheme: 'light' | 'dark') => {
    const root = window.document.documentElement
    root.classList.remove('light', 'dark')
    root.classList.add(effectiveTheme)
    setResolvedTheme(effectiveTheme)

    // Atualizar meta theme-color para PWA
    const metaThemeColor = document.querySelector('meta[name="theme-color"]')
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', effectiveTheme === 'dark' ? '#1c1c1e' : '#FF7043')
    }
  }, [])

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

    const updateTheme = (skipTransition = false) => {
      let effectiveTheme: 'light' | 'dark'

      if (theme === 'system') {
        effectiveTheme = mediaQuery.matches ? 'dark' : 'light'
      } else {
        effectiveTheme = theme
      }

      if (skipTransition || resolvedTheme === effectiveTheme) {
        applyTheme(effectiveTheme)
      } else {
        // Iniciar transição animada
        setTargetTheme(effectiveTheme)
        setIsTransitioning(true)
      }
    }

    updateTheme(true) // Primeira aplicação sem transição

    // Escutar mudanças no tema do sistema
    mediaQuery.addEventListener('change', () => updateTheme(false))

    return () => {
      mediaQuery.removeEventListener('change', () => updateTheme(false))
    }
  }, [theme, resolvedTheme, applyTheme])

  const setThemeValue = (newTheme: Theme) => {
    localStorage.setItem('theme', newTheme)
    setTheme(newTheme)
  }

  const completeTransition = useCallback(() => {
    applyTheme(targetTheme)
    setIsTransitioning(false)
  }, [targetTheme, applyTheme])

  return {
    theme,
    resolvedTheme,
    isTransitioning,
    targetTheme,
    setTheme: setThemeValue,
    completeTransition,
  }
}