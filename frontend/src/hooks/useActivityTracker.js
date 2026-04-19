import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from './useAuth'

export function useActivityTracker() {
  const location = useLocation()
  const { token } = useAuth()

  // Track page views automatically
  useEffect(() => {
    if (token && location.pathname !== '/welcome' && location.pathname !== '/auth') {
      logActivity('page_view', location.pathname)
    }
  }, [location.pathname, token])

  const logActivity = async (type, item) => {
    try {
      await axios.post('/api/activity/log', { type, item })
    } catch (err) {
      console.error('Failed to log activity:', err)
    }
  }

  const logGamePlay = (gameId) => {
    logActivity('game_play', gameId)
  }

  const saveHighScore = async (gameId, score) => {
    try {
      const { data } = await axios.post('/api/activity/scores', { game_id: gameId, score })
      return data.best
    } catch (err) {
      console.error('Failed to save high score:', err)
      return null
    }
  }

  const getHighScores = async () => {
    try {
      const { data } = await axios.get('/api/activity/scores')
      return data.scores
    } catch (err) {
      console.error('Failed to get high scores:', err)
      return {}
    }
  }

  const getSuggestions = async () => {
    try {
      const { data } = await axios.get('/api/activity/suggestions')
      return data
    } catch (err) {
      console.error('Failed to get suggestions:', err)
      return { suggestions: [], last_active: null }
    }
  }

  return { logGamePlay, saveHighScore, getHighScores, getSuggestions }
}
