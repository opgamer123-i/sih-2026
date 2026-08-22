const express = require('express');
const router = express.Router();
const prisma = require('../prisma');
const authMiddleware = require('../middleware/auth');

// Get all devices
router.get('/', authMiddleware, async (req, res) => {
  try {
    const devices = await prisma.device.findMany({
      where: { userId: req.user.id }
    });
    return res.json(devices);
  } catch (error) {
    console.error('Fetch devices error:', error);
    return res.status(500).json({ error: 'Server error fetching devices' });
  }
});

// Add new device
router.post('/', authMiddleware, async (req, res) => {
  const { name, identifier } = req.body;

  if (!name || !identifier) {
    return res.status(400).json({ error: 'Device name and identifier (IP) are required' });
  }

  try {
    const newDevice = await prisma.device.create({
      data: {
        userId: req.user.id,
        name,
        identifier
      }
    });

    // Also check if there is an active DNS connection for this IP.
    // If not, we can automatically create one as an active endpoint.
    const existingConn = await prisma.dnsConnection.findFirst({
      where: { userId: req.user.id, dnsEndpoint: identifier }
    });

    if (!existingConn) {
      await prisma.dnsConnection.create({
        data: {
          userId: req.user.id,
          dnsEndpoint: identifier,
          status: 'active'
        }
      });
    }

    return res.status(201).json(newDevice);
  } catch (error) {
    console.error('Create device error:', error);
    return res.status(500).json({ error: 'Server error creating device' });
  }
});

// Delete device
router.delete('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;

  try {
    const device = await prisma.device.findUnique({
      where: { id }
    });

    if (!device) {
      return res.status(404).json({ error: 'Device not found' });
    }

    if (device.userId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to delete this device' });
    }

    await prisma.device.delete({
      where: { id }
    });

    return res.json({ message: 'Device deleted successfully' });
  } catch (error) {
    console.error('Delete device error:', error);
    return res.status(500).json({ error: 'Server error deleting device' });
  }
});

module.exports = router;
