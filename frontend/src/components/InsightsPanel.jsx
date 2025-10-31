
import React, { useEffect, useState } from 'react';
import { API_BASE } from '../config';

export default function InsightsPanel({ refreshFlag }) {
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(true);

  async function fetchInsights() {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/insights`);
      const data = await res.json();
      setInsight(data);
    } catch (err) {
      console.error('Insights fetch failed', err);
      setInsight(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchInsights();
    
  }, [refreshFlag]);

  if (loading) return <div className="card"><h3>Smart Insights</h3><p>Loading...</p></div>;
  if (!insight) return <div className="card"><h3>Smart Insights</h3><p>Failed to load insights.</p></div>;

  
  const { data, summary } = insight;
  const byPriority = data.priorityDistribution || {};
  const totalOpen = data.totalOpen ?? 0;
  const dueSoon = data.dueSoon ?? 0;

  
  const highCount = byPriority.High || 0;
  const totalTasks = Object.values(byPriority).reduce((a, b) => a + b, 0) || 0;
  let urgencyAdvice = '';
  if (totalOpen === 0) urgencyAdvice = "You're all caught up — no open tasks.";
  else if (dueSoon >= 3 && highCount / (totalTasks || 1) >= 0.3) urgencyAdvice = "High priority tasks are due soon — consider re-prioritising or focusing on deadlines.";
  else if (dueSoon > 0) urgencyAdvice = "A few tasks are due soon — schedule time to finish them.";
  else if (highCount / (totalTasks || 1) >= 0.5) urgencyAdvice = "More than half of tasks are High priority — workload is heavy.";

  return (
    <div className="card">
      <h3>Smart Insights</h3>
      <p style={{ marginBottom: 8 }}><strong>Summary:</strong> {summary}</p>

      <div style={{ fontSize: 13, marginBottom: 8 }}>
        <div><strong>Total open:</strong> {totalOpen}</div>
        <div><strong>Due within 3 days:</strong> {dueSoon}</div>
        <div style={{ marginTop: 6 }}><strong>By priority:</strong></div>
        <ul style={{ marginTop: 6 }}>
          <li>High: {byPriority.High || 0}</li>
          <li>Medium: {byPriority.Medium || 0}</li>
          <li>Low: {byPriority.Low || 0}</li>
        </ul>
      </div>

      {urgencyAdvice && <div style={{ background: '#fff3cd', padding: 8, borderRadius: 6 }}>{urgencyAdvice}</div>}

      <div style={{ marginTop: 10 }}>
        <button onClick={fetchInsights}>Refresh Insights</button>
      </div>
    </div>
  );
}
