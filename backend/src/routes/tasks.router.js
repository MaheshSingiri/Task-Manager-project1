const express = require('express');
const router = express.Router();
const { createTask, getTasks, updateTask, getTaskById } = require('../services/task.service');


router.post('/', (req, res) => {
  const { title, description, priority, due_date } = req.body;
  if (!title || !due_date || !priority) {
    return res.status(400).json({ error: 'title, due_date and priority are required' });
  }
  try {
    const task = createTask({ title, description, priority, due_date });
    res.status(201).json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create task' });
  }
});


router.get('/', (req, res) => {
  const { status, priority, sort } = req.query;
  try {
    const tasks = getTasks({ status, priority, sort });
    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});


router.patch('/:id', (req, res) => {
  const id = Number(req.params.id);
  const { status, priority } = req.body;
  if (!status && !priority) {
    return res.status(400).json({ error: 'Provide status or priority to update' });
  }
  try {
    const updated = updateTask(id, { status, priority });
    if (!updated) return res.status(404).json({ error: 'Task not found' });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

module.exports = router;
