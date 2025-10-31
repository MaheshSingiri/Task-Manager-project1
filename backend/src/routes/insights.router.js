const express = require('express');
const router = express.Router();
const db = require('../db/connection');

router.get('/', (req, res) => {
  try {
    const totalOpen = db.prepare("SELECT COUNT(*) as cnt FROM tasks WHERE status = 'Open'").get().cnt;
    const byPriority = db.prepare("SELECT priority, COUNT(*) as cnt FROM tasks GROUP BY priority").all();
    const now = new Date();
    const threeDays = new Date(now.getTime() + 3*24*60*60*1000);
    const isoThree = threeDays.toISOString().slice(0,10);
    const todayIso = now.toISOString().slice(0,10);
    const dueSoon = db.prepare("SELECT COUNT(*) as cnt FROM tasks WHERE due_date BETWEEN ? AND ?").get(todayIso, isoThree).cnt;

    const priorityDistribution = {};
    byPriority.forEach(r => priorityDistribution[r.priority] = r.cnt);

    let dominantPriority = null;
    let max = 0, total = 0;
    byPriority.forEach(r => { total += r.cnt; if (r.cnt > max) { max = r.cnt; dominantPriority = r.priority; } });
    let summary = `You have ${totalOpen} open task${totalOpen===1?'':'s'}.`;
    if (dueSoon > 0) summary += ` ${dueSoon} ${dueSoon===1?'is':'are'} due within 3 days.`;
    if (totalOpen > 0 && dominantPriority) {
      const percent = Math.round((priorityDistribution[dominantPriority]||0) / (total || 1) * 100);
      summary += ` Most tasks are ${dominantPriority} priority (${percent}% of tasks).`;
    }
    res.json({ data: { totalOpen, priorityDistribution, dueSoon }, summary });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to compute insights' });
  }
});

module.exports = router;
