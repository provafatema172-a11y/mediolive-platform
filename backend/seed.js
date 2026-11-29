require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');

const seedData = async () => {
  try {
    await connectDB();

    await User.deleteMany({});
    await Doctor.deleteMany({});

    await User.create({
      name: 'System Admin',
      email: 'admin@medolive.com',
      password: 'password123',
      role: 'admin',
      phone: '+8801700000000',
    });

    const sampleDoctors = [
      {
        name: 'Dr. Mahmudul Hasan',
        email: 'mahmud@medolive.com',
        specialty: 'Cardiology',
        qualification: 'MBBS, MD (Cardiology)',
        experienceYears: 12,
        consultationFee: 60,
        bio: 'Senior interventional cardiologist specializing in preventive heart care and hypertension management.',
      },
      {
        name: 'Dr. Nusrat Jahan',
        email: 'nusrat@medolive.com',
        specialty: 'Dermatology',
        qualification: 'MBBS, DDV (Dermatology)',
        experienceYears: 8,
        consultationFee: 45,
        bio: 'Clinical and cosmetic dermatologist focusing on chronic skin conditions and laser therapy.',
      },
      {
        name: 'Dr. Tanvir Ahmed',
        email: 'tanvir@medolive.com',
        specialty: 'Neurology',
        qualification: 'MBBS, FCPS (Neurology)',
        experienceYears: 10,
        consultationFee: 70,
        bio: 'Consultant neurologist experienced in migraine, stroke recovery, and nerve disorders.',
      },
      {
        name: 'Dr. Farhana Yasmin',
        email: 'farhana@medolive.com',
        specialty: 'Pediatrics',
        qualification: 'MBBS, DCH (Child Health)',
        experienceYears: 7,
        consultationFee: 40,
        bio: 'Dedicated pediatrician providing newborn care, immunization guidance, and child nutrition plans.',
      },
    ];

    for (const item of sampleDoctors) {
      const docUser = await User.create({
        name: item.name,
        email: item.email,
        password: 'password123',
        role: 'doctor',
        phone: '+8801800000000',
      });

      await Doctor.create({
        userId: docUser._id,
        specialty: item.specialty,
        qualification: item.qualification,
        experienceYears: item.experienceYears,
        consultationFee: item.consultationFee,
        bio: item.bio,
        isApproved: true,
      });
    }

    console.log('Seed completed! Admin login: admin@medolive.com / password123');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();