import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

export function useLogs(vehicleId) {
  const { user } = useAuth()
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    if (!user || !vehicleId) { setLogs([]); setLoading(false); return }
    setLoading(true)
    const { data } = await supabase
      .from('service_logs')
      .select('*')
      .eq('vehicle_id', vehicleId)
      .order('date', { ascending: false })
    setLogs(data || [])
    setLoading(false)
  }, [user, vehicleId])

  useEffect(() => { fetch() }, [fetch])

  async function addLog(entry) {
    const { data, error } = await supabase
      .from('service_logs')
      .insert({ ...entry, vehicle_id: vehicleId, user_id: user.id })
      .select()
      .single()
    if (!error) setLogs(prev => [data, ...prev])
    return { data, error }
  }

  async function updateLog(id, updates) {
    const { data, error } = await supabase
      .from('service_logs')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (!error) setLogs(prev => prev.map(l => l.id === id ? data : l))
    return { data, error }
  }

  async function deleteLog(id) {
    const { error } = await supabase.from('service_logs').delete().eq('id', id)
    if (!error) setLogs(prev => prev.filter(l => l.id !== id))
    return { error }
  }

  return { logs, loading, addLog, updateLog, deleteLog, refresh: fetch }
}
