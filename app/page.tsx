'use client'

import { useState, useEffect } from 'react'
import { Plus, CheckCircle2, Circle, Flame, Bell, Trash2, Calendar } from 'lucide-react'

interface Habit {
  id: string
  name: string
  emoji: string
  streak: number
  bestStreak: number
  completedDates: string[]
  reminderTime?: string
}

export default function HabitTracker() {
  const [habits, setHabits] = useState<Habit[]>([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [newHabitName, setNewHabitName] = useState('')
  const [newHabitEmoji, setNewHabitEmoji] = useState('✨')
  const [reminderTime, setReminderTime] = useState('')
  const [notificationsEnabled, setNotificationsEnabled] = useState(false)

  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    const saved = localStorage.getItem('habits')
    if (saved) {
      setHabits(JSON.parse(saved))
    }

    if ('Notification' in window && Notification.permission === 'granted') {
      setNotificationsEnabled(true)
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('habits', JSON.stringify(habits))
  }, [habits])

  useEffect(() => {
    const checkReminders = () => {
      if (!notificationsEnabled) return

      const now = new Date()
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

      habits.forEach(habit => {
        if (habit.reminderTime === currentTime && !habit.completedDates.includes(today)) {
          new Notification(`Time for: ${habit.emoji} ${habit.name}`, {
            body: 'Keep your streak going!',
            icon: '/icon.png',
          })
        }
      })
    }

    const interval = setInterval(checkReminders, 60000)
    return () => clearInterval(interval)
  }, [habits, notificationsEnabled, today])

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission()
      setNotificationsEnabled(permission === 'granted')
    }
  }

  const calculateStreak = (completedDates: string[]) => {
    if (completedDates.length === 0) return 0

    const sorted = [...completedDates].sort().reverse()
    let streak = 0
    let currentDate = new Date()

    for (let i = 0; i < sorted.length; i++) {
      const checkDate = new Date(currentDate)
      checkDate.setDate(checkDate.getDate() - i)
      const checkDateStr = checkDate.toISOString().split('T')[0]

      if (sorted.includes(checkDateStr)) {
        streak++
      } else {
        break
      }
    }

    return streak
  }

  const addHabit = () => {
    if (!newHabitName.trim()) return

    const newHabit: Habit = {
      id: Date.now().toString(),
      name: newHabitName,
      emoji: newHabitEmoji,
      streak: 0,
      bestStreak: 0,
      completedDates: [],
      reminderTime: reminderTime || undefined,
    }

    setHabits([...habits, newHabit])
    setNewHabitName('')
    setNewHabitEmoji('✨')
    setReminderTime('')
    setShowAddForm(false)
  }

  const toggleHabit = (habitId: string) => {
    setHabits(habits.map(habit => {
      if (habit.id === habitId) {
        const isCompleted = habit.completedDates.includes(today)
        const newCompletedDates = isCompleted
          ? habit.completedDates.filter(d => d !== today)
          : [...habit.completedDates, today]

        const newStreak = calculateStreak(newCompletedDates)
        const newBestStreak = Math.max(newStreak, habit.bestStreak)

        return {
          ...habit,
          completedDates: newCompletedDates,
          streak: newStreak,
          bestStreak: newBestStreak,
        }
      }
      return habit
    }))
  }

  const deleteHabit = (habitId: string) => {
    setHabits(habits.filter(h => h.id !== habitId))
  }

  const emojiOptions = ['✨', '💪', '📚', '🏃', '🧘', '💧', '🥗', '😴', '🎯', '🎨', '✍️', '🎵']

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 pb-20">
      {/* Header */}
      <div className="bg-indigo-600 text-white p-6 shadow-lg">
        <div className="flex items-center justify-between max-w-2xl mx-auto">
          <div>
            <h1 className="text-2xl font-bold">Habit Tracker</h1>
            <p className="text-indigo-200 text-sm mt-1">Build better habits, one day at a time</p>
          </div>
          <button
            onClick={requestNotificationPermission}
            className={`p-2 rounded-lg ${notificationsEnabled ? 'bg-indigo-500' : 'bg-indigo-700'}`}
            title={notificationsEnabled ? 'Notifications enabled' : 'Enable notifications'}
          >
            <Bell size={24} />
          </button>
        </div>
      </div>

      {/* Today's Date */}
      <div className="max-w-2xl mx-auto px-6 py-4">
        <div className="flex items-center text-gray-600 text-sm">
          <Calendar size={16} className="mr-2" />
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {/* Habits List */}
      <div className="max-w-2xl mx-auto px-6 space-y-3">
        {habits.length === 0 && !showAddForm && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🎯</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No habits yet</h3>
            <p className="text-gray-500 mb-6">Start building better habits today!</p>
          </div>
        )}

        {habits.map(habit => {
          const isCompleted = habit.completedDates.includes(today)

          return (
            <div
              key={habit.id}
              className={`bg-white rounded-2xl p-5 shadow-sm border-2 transition-all ${
                isCompleted ? 'border-indigo-500 bg-indigo-50' : 'border-gray-100'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center flex-1">
                  <button
                    onClick={() => toggleHabit(habit.id)}
                    className="mr-4"
                  >
                    {isCompleted ? (
                      <CheckCircle2 size={40} className="text-indigo-600" />
                    ) : (
                      <Circle size={40} className="text-gray-300" />
                    )}
                  </button>

                  <div className="flex-1">
                    <div className="flex items-center">
                      <span className="text-2xl mr-2">{habit.emoji}</span>
                      <h3 className={`text-lg font-semibold ${isCompleted ? 'text-indigo-900' : 'text-gray-800'}`}>
                        {habit.name}
                      </h3>
                    </div>

                    <div className="flex items-center mt-2 space-x-4">
                      <div className="flex items-center">
                        <Flame size={16} className="text-orange-500 mr-1" />
                        <span className="text-sm font-medium text-gray-700">
                          {habit.streak} day{habit.streak !== 1 ? 's' : ''}
                        </span>
                      </div>

                      {habit.bestStreak > 0 && (
                        <div className="text-xs text-gray-500">
                          Best: {habit.bestStreak}
                        </div>
                      )}

                      {habit.reminderTime && (
                        <div className="flex items-center text-xs text-indigo-600">
                          <Bell size={12} className="mr-1" />
                          {habit.reminderTime}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => deleteHabit(habit.id)}
                  className="ml-3 p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Add Habit Form */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center z-50 p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl p-6 w-full max-w-md animate-slide-up">
            <h2 className="text-xl font-bold text-gray-800 mb-4">New Habit</h2>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Emoji</label>
              <div className="flex flex-wrap gap-2">
                {emojiOptions.map(emoji => (
                  <button
                    key={emoji}
                    onClick={() => setNewHabitEmoji(emoji)}
                    className={`text-2xl p-2 rounded-lg ${
                      newHabitEmoji === emoji ? 'bg-indigo-100 ring-2 ring-indigo-500' : 'bg-gray-100'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Habit Name</label>
              <input
                type="text"
                value={newHabitName}
                onChange={(e) => setNewHabitName(e.target.value)}
                placeholder="e.g., Morning workout"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                autoFocus
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Reminder Time (Optional)</label>
              <input
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowAddForm(false)
                  setNewHabitName('')
                  setNewHabitEmoji('✨')
                  setReminderTime('')
                }}
                className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 rounded-lg font-medium"
              >
                Cancel
              </button>
              <button
                onClick={addHabit}
                disabled={!newHabitName.trim()}
                className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-lg font-medium disabled:opacity-50"
              >
                Add Habit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Button */}
      {!showAddForm && (
        <button
          onClick={() => setShowAddForm(true)}
          className="fixed bottom-6 right-6 bg-indigo-600 text-white p-4 rounded-full shadow-lg hover:bg-indigo-700 transition-colors z-40"
        >
          <Plus size={28} />
        </button>
      )}
    </div>
  )
}
