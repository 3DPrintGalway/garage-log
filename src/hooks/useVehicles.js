import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

export function useVehicles() {
  const { user } = useAuth()
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data } = await supabase
      .from('vehicles')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true })
    setVehicles(data || [])
    setLoading(false)
  }, [user])

  useEffect(() => { fetch() }, [fetch])

  async function addVehicle(v) {
    const { data, error } = await supabase
      .from('vehicles')
      .insert({ ...v, user_id: user.id })
      .select()
      .single()
    if (!error) setVehicles(prev => [...prev, data])
    return { data, error }
  }

  async function updateVehicle(id, updates) {
    const { data, error } = await supabase
      .from('vehicles')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (!error) setVehicles(prev => prev.map(v => v.id === id ? data : v))
    return { data, error }
  }

  async function deleteVehicle(id) {
    const { error } = await supabase.from('vehicles').delete().eq('id', id)
    if (!error) setVehicles(prev => prev.filter(v => v.id !== id))
    return { error }
  }

  return { vehicles, loading, addVehicle, updateVehicle, deleteVehicle, refresh: fetch }
}
