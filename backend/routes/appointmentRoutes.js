const express = require('express');
const Appointment = require('../models/Appointment');
const {
  createAppointment,
  getAppointments,
  updateAppointment,
  getDashboardStats,
} = require('../controllers/appointmentController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/stats', protect, authorizeRoles('admin'), getDashboardStats);

router.get('/booked-slots', async (req, res, next) => {
  try {
    const { doctorId, date } = req.query;

    if (!doctorId || !date) {
      return res.status(400).json({
        success: false,
        message: 'doctorId and date are required',
      });
    }

    const appointments = await Appointment.find({
      doctorId,
      appointmentDate: date,
      status: { $ne: 'cancelled' },
    }).select('timeSlot -_id');

    const bookedSlots = appointments.map((item) => item.timeSlot);
    res.json({ success: true, bookedSlots });
  } catch (error) {
    next(error);
  }
});

router.route('/').get(protect, getAppointments).post(protect, createAppointment);
router.patch('/:id', protect, updateAppointment);

module.exports = router;