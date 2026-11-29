const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

// @desc    Book an appointment slot
// @route   POST /api/appointments
// @access  Private (patient)
const createAppointment = async (req, res, next) => {
  try {
    const { doctorId, appointmentDate, timeSlot, symptoms } = req.body;

    if (!doctorId || !appointmentDate || !timeSlot) {
      return res.status(400).json({
        success: false,
        message: 'Doctor, appointment date, and time slot are required',
      });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isApproved) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found or unavailable',
      });
    }

    if (doctor.timeSlots.length > 0 && !doctor.timeSlots.includes(timeSlot)) {
      return res.status(400).json({
        success: false,
        message: 'Selected time slot is not available for this doctor',
      });
    }

    const existingBooking = await Appointment.findOne({
      doctorId,
      appointmentDate,
      timeSlot,
      status: { $ne: 'cancelled' },
    });

    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message: 'This time slot is already booked for the selected date',
      });
    }

    const appointment = await Appointment.create({
      patientId: req.user._id,
      doctorId,
      appointmentDate,
      timeSlot,
      symptoms: symptoms || '',
      status: 'pending',
    });

    const populated = await Appointment.findById(appointment._id)
      .populate('patientId', 'name email phone')
      .populate({
        path: 'doctorId',
        populate: { path: 'userId', select: 'name email phone' },
      });

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      appointment: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get appointments based on logged-in user role
// @route   GET /api/appointments
// @access  Private
const getAppointments = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status && status !== 'all') {
      filter.status = status;
    }

    if (req.user.role === 'patient') {
      filter.patientId = req.user._id;
    } else if (req.user.role === 'doctor') {
      const doctorProfile = await Doctor.findOne({ userId: req.user._id });
      if (!doctorProfile) {
        return res.json({ success: true, count: 0, appointments: [] });
      }
      filter.doctorId = doctorProfile._id;
    }
    // Admin sees all appointments

    const appointments = await Appointment.find(filter)
      .populate('patientId', 'name email phone')
      .populate({
        path: 'doctorId',
        populate: { path: 'userId', select: 'name email phone' },
      })
      .sort({ appointmentDate: -1, createdAt: -1 });

    res.json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update appointment status or doctor notes
// @route   PATCH /api/appointments/:id
// @access  Private (patient cancel own / doctor / admin)
const updateAppointment = async (req, res, next) => {
  try {
    const { status, doctorNotes } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    if (req.user.role === 'patient') {
      if (appointment.patientId.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to modify this appointment',
        });
      }
      if (status && status !== 'cancelled') {
        return res.status(403).json({
          success: false,
          message: 'Patients can only cancel their own appointments',
        });
      }
      if (status === 'cancelled') {
        appointment.status = 'cancelled';
      }
    } else if (req.user.role === 'doctor') {
      const doctorProfile = await Doctor.findOne({ userId: req.user._id });
      if (
        !doctorProfile ||
        appointment.doctorId.toString() !== doctorProfile._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to manage this appointment',
        });
      }
      if (status) {
        appointment.status = status;
      }
      if (typeof doctorNotes === 'string') {
        appointment.doctorNotes = doctorNotes;
      }
    } else if (req.user.role === 'admin') {
      if (status) {
        appointment.status = status;
      }
      if (typeof doctorNotes === 'string') {
        appointment.doctorNotes = doctorNotes;
      }
    }

    await appointment.save();

    const updated = await Appointment.findById(appointment._id)
      .populate('patientId', 'name email phone')
      .populate({
        path: 'doctorId',
        populate: { path: 'userId', select: 'name email phone' },
      });

    res.json({
      success: true,
      message: 'Appointment updated successfully',
      appointment: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard summary statistics
// @route   GET /api/appointments/stats
// @access  Private (admin)
const getDashboardStats = async (req, res, next) => {
  try {
    const [totalDoctors, totalPatients, totalAppointments, appointments] =
      await Promise.all([
        Doctor.countDocuments({ isApproved: true }),
        User.countDocuments({ role: 'patient' }),
        Appointment.countDocuments(),
        Appointment.find({ status: { $in: ['confirmed', 'completed'] } }).populate(
          'doctorId',
          'consultationFee'
        ),
      ]);

    const estimatedRevenue = appointments.reduce((sum, item) => {
      return sum + (item.doctorId?.consultationFee || 0);
    }, 0);

    res.json({
      success: true,
      stats: {
        totalDoctors,
        totalPatients,
        totalAppointments,
        estimatedRevenue,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAppointment,
  getAppointments,
  updateAppointment,
  getDashboardStats,
};