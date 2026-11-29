const Doctor = require('../models/Doctor');
const User = require('../models/User');

// @desc    Get all approved doctors with search, specialty filter & pagination
// @route   GET /api/doctors
// @access  Public
const getDoctors = async (req, res, next) => {
  try {
    const { specialty, search, page = 1, limit = 6 } = req.query;

    const filter = { isApproved: true };

    if (specialty && specialty !== 'All') {
      filter.specialty = { $regex: specialty, $options: 'i' };
    }

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.max(parseInt(limit, 10) || 6, 1);
    const skip = (pageNum - 1) * limitNum;

    let doctors = await Doctor.find(filter)
      .populate('userId', 'name email phone role')
      .sort({ createdAt: -1 });

    if (search && search.trim() !== '') {
      const term = search.trim().toLowerCase();
      doctors = doctors.filter((doc) => {
        const docName = doc.userId?.name?.toLowerCase() || '';
        const docSpec = doc.specialty?.toLowerCase() || '';
        const docQual = doc.qualification?.toLowerCase() || '';
        return (
          docName.includes(term) ||
          docSpec.includes(term) ||
          docQual.includes(term)
        );
      });
    }

    const total = doctors.length;
    const paginatedDoctors = doctors.slice(skip, skip + limitNum);

    res.json({
      success: true,
      count: paginatedDoctors.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      doctors: paginatedDoctors,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single doctor by ID
// @route   GET /api/doctors/:id
// @access  Public
const getDoctorById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate(
      'userId',
      'name email phone role'
    );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile not found',
      });
    }

    res.json({
      success: true,
      doctor,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create or update doctor profile (for logged-in doctor or admin)
// @route   POST /api/doctors
// @access  Private (doctor, admin)
const upsertDoctorProfile = async (req, res, next) => {
  try {
    const {
      userId,
      specialty,
      qualification,
      experienceYears,
      consultationFee,
      availableDays,
      timeSlots,
      bio,
      isApproved,
    } = req.body;

    const targetUserId = req.user.role === 'admin' && userId ? userId : req.user._id;

    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'Target user not found',
      });
    }

    if (targetUser.role !== 'doctor' && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only doctor accounts can create a doctor profile',
      });
    }

    const doctorData = {
      userId: targetUserId,
      specialty,
      qualification,
      experienceYears: Number(experienceYears),
      consultationFee: Number(consultationFee),
      availableDays: availableDays || ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'],
      timeSlots: timeSlots || ['10:00 AM', '11:30 AM', '04:00 PM', '06:00 PM'],
      bio: bio || '',
    };

    if (req.user.role === 'admin' && typeof isApproved === 'boolean') {
      doctorData.isApproved = isApproved;
    }

    const doctor = await Doctor.findOneAndUpdate(
      { userId: targetUserId },
      { $set: doctorData },
      { new: true, upsert: true, runValidators: true }
    ).populate('userId', 'name email phone role');

    res.status(201).json({
      success: true,
      message: 'Doctor profile saved successfully',
      doctor,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDoctors,
  getDoctorById,
  upsertDoctorProfile,
};