import { Router } from 'express';
import PharmacySettings from '../models/PharmacySettings';
import { protect, authorize } from '../middleware/auth.middleware';

const router = Router();

// @desc    Get all public pharmacy settings
// @route   GET /v1/settings/public
// @access  Public
router.get('/public', async (req, res) => {
  try {
    const settings = await PharmacySettings.find().lean();
    const map: Record<string, string> = {};
    settings.forEach(s => {
      map[s.key] = s.value;
    });
    
    res.json({
      success: true,
      data: map
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: 'Failed to load settings'
    });
  }
});

// @desc    Update a pharmacy setting
// @route   PATCH /v1/settings/:key
// @access  Private/Admin
router.patch('/:key', protect, authorize('admin'), async (req, res) => {
  try {
    const { key } = req.params;
    const { value } = req.body;

    if (value === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Value is required'
      });
    }

    const setting = await PharmacySettings.findOneAndUpdate(
      { key },
      { value },
      { new: true, upsert: true }
    );

    res.json({
      success: true,
      data: setting
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: 'Failed to update setting'
    });
  }
});

export default router;
