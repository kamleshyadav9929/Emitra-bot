import { createContext, useContext, useEffect, useState } from "react"

const ThemeContext = createContext({
    theme: "light",
    isDark: false,
    toggleTheme: () => {},
    setTheme: () => {},
})

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(() => {
        try {
            const saved = localStorage.getItem("emitra_theme")
            if (saved === "dark" || saved === "light") return saved
        } catch {
            // ignore storage errors
        }
        return "light"
    })

    useEffect(() => {
        const root = document.documentElement
        if (theme === "dark") {
            root.setAttribute("data-theme", "dark")
        } else {
            root.removeAttribute("data-theme")
        }
        try {
            localStorage.setItem("emitra_theme", theme)
        } catch {
            // ignore storage errors
        }
    }, [theme])

    const toggleTheme = () => setTheme((prev) => (prev === "dark" ? "light" : "dark"))

    return (
        <ThemeContext.Provider value={{ theme, isDark: theme === "dark", toggleTheme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    )
}

export function useTheme() {
    return useContext(ThemeContext)
}
