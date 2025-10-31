
import React, { useEffect, useState } from 'react'
import TaskForm from './components/TaskForm'
import TaskList from './components/TaskList'
import InsightsPanel from './components/InsightsPanel'
import { API_BASE } from './config'

export default function App(){
  const [refreshTick, setRefreshTick] = useState(0);

  function triggerRefresh() {
    setRefreshTick(t => t + 1);
  }

  return (
    <div style={{ maxWidth: 900, margin: '20px auto', fontFamily: 'Arial, sans-serif' }}>
      <h1>Task Tracker</h1>
      <TaskForm onCreated={triggerRefresh} />
      <div style={{ display: 'flex', gap: 20, marginTop: 20 }}>
        <div style={{ flex: 2 }}>
          <TaskList onUpdated={triggerRefresh} />
        </div>
        <div style={{ flex: 1 }}>
          <InsightsPanel refreshFlag={refreshTick} />
        </div>
      </div>
    </div>
  )
}
