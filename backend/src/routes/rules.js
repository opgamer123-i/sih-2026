const express = require('express');
const router = Router = express.Router();
const prisma = require('../prisma');
const authMiddleware = require('../middleware/auth');

// Get all rules
router.get('/', authMiddleware, async (req, res) => {
  try {
    const rules = await prisma.filterRule.findMany({
      where: { userId: req.user.id }
    });
    return res.json(rules);
  } catch (error) {
    console.error('Fetch rules error:', error);
    return res.status(500).json({ error: 'Server error fetching rules' });
  }
});

// Add a rule
router.post('/', authMiddleware, async (req, res) => {
  const { domain, action } = req.body;

  if (!domain || !action) {
    return res.status(400).json({ error: 'Domain and action (ALLOW/BLOCK) are required' });
  }

  const normalizedDomain = domain.trim().toLowerCase();

  try {
    // Check if rule already exists for this domain
    const existingRule = await prisma.filterRule.findFirst({
      where: { userId: req.user.id, domain: normalizedDomain }
    });

    if (existingRule) {
      // Update action if it's different
      if (existingRule.action !== action) {
        const updated = await prisma.filterRule.update({
          where: { id: existingRule.id },
          data: { action }
        });
        return res.json(updated);
      }
      return res.json(existingRule);
    }

    const newRule = await prisma.filterRule.create({
      data: {
        userId: req.user.id,
        domain: normalizedDomain,
        action
      }
    });

    return res.status(201).json(newRule);
  } catch (error) {
    console.error('Create rule error:', error);
    return res.status(500).json({ error: 'Server error creating rule' });
  }
});

// Delete a rule
router.delete('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;

  try {
    const rule = await prisma.filterRule.findUnique({
      where: { id }
    });

    if (!rule) {
      return res.status(404).json({ error: 'Rule not found' });
    }

    if (rule.userId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to delete this rule' });
    }

    await prisma.filterRule.delete({
      where: { id }
    });

    return res.json({ message: 'Rule deleted successfully' });
  } catch (error) {
    console.error('Delete rule error:', error);
    return res.status(500).json({ error: 'Server error deleting rule' });
  }
});

module.exports = router;
