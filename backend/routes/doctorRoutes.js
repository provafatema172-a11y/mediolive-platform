const express = require('express');
const Doctor = require('../models/Doctor');
const {
  getDoctors,
  getDoctorById,
  upsertDoctorProfile,
} = require('../controllers/doctorController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/', getDoctors);

router.get('/me', protect, authorizeRoles('doctor'), async (req, res, next) => {
  try {
    const profile = await Doctor.findOne({ userId: req.user._id }).populate(
      'userId',
      'name email phone role'
    );
    res.json({ success: true, doctor: profile || null });
  } catch (error) {
    next(error);
  }
});

router.post('/me', protect, authorizeRoles('doctor'), async (req, res, next) => {
  try {
    const {
      specialty,
      qualification,
      experienceYears,
      consultationFee,
      timeSlots,
      bio,
    } = req.body;

    const formattedSlots = Array.isArray(timeSlots)
      ? timeSlots
      : String(timeSlots || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const doctor = await Doctor.findOneAndUpdate(
      { userId: req.user._id },
      {
        userId: req.user._id,
        specialty,
        qualification,
        experienceYears: Number(experienceYears) || 0,
        consultationFee: Number(consultationFee) || 0,
        timeSlots: formattedSlots.length
          ? formattedSlots
          : ['10:00 AM', '11:30 AM', '04:00 PM', '06:00 PM'],
        bio: bio || '',
        isApproved: true,
      },
      { new: true, upsert: true, runValidators: true }
    ).populate('userId', 'name email phone role');

    res.json({
      success: true,
      message: 'Doctor profile & schedule saved successfully',
      doctor,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', getDoctorById);
router.post('/', protect, authorizeRoles('doctor', 'admin'), upsertDoctorProfile);

module.exports = router;