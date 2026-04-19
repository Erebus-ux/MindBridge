import React from 'react'
import { useTheme } from '../../hooks/useTheme'

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()

  return (
    <label className="theme-switch">

        <input 
          type="checkbox" 
          className="theme-switch__checkbox" 
          checked={theme === 'dark'}
          onChange={toggleTheme}
        />
        <div className="theme-switch__container">
          <div className="theme-switch__circle-container">
            <div className="theme-switch__sun-moon-container">
              <div className="theme-switch__moon">
                <div className="theme-switch__spot"></div>
                <div className="theme-switch__spot"></div>
                <div className="theme-switch__spot"></div>
              </div>
            </div>
          </div>
          <div className="theme-switch__stars-container">
            {/* SVG Stars */}
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" style={{ width: '100%', height: '100%' }}>
              <circle cx="20" cy="30" r="1.5" fill="currentColor" />
              <circle cx="50" cy="20" r="1" fill="currentColor" />
              <circle cx="80" cy="40" r="1.5" fill="currentColor" />
              <circle cx="30" cy="70" r="1" fill="currentColor" />
              <circle cx="70" cy="80" r="1.5" fill="currentColor" />
              <circle cx="90" cy="10" r="1" fill="currentColor" />
            </svg>
          </div>
          <div className="theme-switch__clouds"></div>
        </div>
    </label>
  )
}

