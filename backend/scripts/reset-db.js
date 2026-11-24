/**
 * MongoDB Reset Script
 * Clears all collections and creates a test user
 * Run: node scripts/reset-db.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Import models
const User = require('../src/models/User');
const Pothole = require('../src/models/Pothole');
const Ride = require('../src/models/Ride');
const Notification = require('../src/models/Notification');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/roadguardian';

async function resetDatabase() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear all collections
    console.log('\nClearing all collections...');
    await Promise.all([
      User.deleteMany({}),
      Pothole.deleteMany({}),
      Ride.deleteMany({}),
      Notification.deleteMany({}),
    ]);
    console.log('✅ All collections cleared');

    // Create test user (let User model's pre-save hook hash the password)
    console.log('\nCreating test user...');
    const testUser = await User.create({
      name: 'Test User',
      email: 'test@roadguardian.com',
      password: 'Test@1234', // Plain text - pre-save hook will hash
      stats: {
        totalDistance: 0,
        totalRides: 0,
        reportsSubmitted: 0,
      },
    });
    console.log('✅ Test user created:');
    console.log('   Email: test@roadguardian.com');
    console.log('   Password: Test@1234');
    console.log('   User ID:', testUser._id);

    // Create sample potholes
    console.log('\nCreating sample potholes...');
    const samplePotholes = [
      {
        location: { type: 'Point', coordinates: [78.9629, 20.5937] }, // India center
        severity: 'high',
        isVerified: true,
        reportCount: 3,
        description: 'Large pothole on main road',
        reportedBy: testUser._id,
        sensorData: {
          accelerometerZ: -1.2,
          gyroscopeX: 0.5,
          verticalAccelerationZ: -1.2,
          gyroscopeMagnitude: 1.5,
          speed: 45,
        },
      },
      {
        location: { type: 'Point', coordinates: [77.2090, 28.6139] }, // Delhi
        severity: 'medium',
        isVerified: true,
        reportCount: 2,
        description: 'Medium pothole near intersection',
        reportedBy: testUser._id,
        sensorData: {
          accelerometerZ: -0.6,
          gyroscopeX: 0.3,
          verticalAccelerationZ: -0.6,
          gyroscopeMagnitude: 0.9,
          speed: 30,
        },
      },
      {
        location: { type: 'Point', coordinates: [72.8777, 19.0760] }, // Mumbai
        severity: 'low',
        isVerified: false,
        reportCount: 1,
        description: 'Small pothole reported by user',
        reportedBy: testUser._id,
        sensorData: {
          accelerometerZ: -0.3,
          gyroscopeX: 0.1,
          verticalAccelerationZ: -0.3,
          gyroscopeMagnitude: 0.5,
          speed: 25,
        },
      },
    ];

    const createdPotholes = await Pothole.insertMany(samplePotholes);
    console.log(`✅ Created ${createdPotholes.length} sample potholes`);

    // Create sample ride
    console.log('\nCreating sample ride...');
    const sampleRide = await Ride.create({
      user: testUser._id,
      startTime: new Date(Date.now() - 3600000), // 1 hour ago
      endTime: new Date(),
      distance: 15.5,
      duration: 1800, // 30 minutes
      avgSpeed: 31,
      maxSpeed: 55,
      potholeCount: 2,
      route: [
        { latitude: 20.5937, longitude: 78.9629, timestamp: Date.now() - 3600000, speed: 0 },
        { latitude: 20.5940, longitude: 78.9630, timestamp: Date.now() - 3500000, speed: 25 },
        { latitude: 20.5945, longitude: 78.9635, timestamp: Date.now() - 3400000, speed: 35 },
        { latitude: 20.5950, longitude: 78.9640, timestamp: Date.now() - 3300000, speed: 40 },
      ],
    });
    console.log('✅ Sample ride created:', sampleRide._id);

    // Create sample notifications
    console.log('\nCreating sample notifications...');
    const notifications = await Notification.insertMany([
      {
        user: testUser._id,
        title: 'Welcome to RoadGuardian!',
        body: 'Start detecting potholes on your rides.',
        type: 'info',
        isRead: false,
      },
      {
        user: testUser._id,
        title: 'Pothole Verified',
        body: 'Your report on NH-48 has been verified by 3 users.',
        type: 'success',
        isRead: false,
        data: { potholeId: createdPotholes[0]._id.toString() },
      },
    ]);
    console.log(`✅ Created ${notifications.length} sample notifications`);

    console.log('\n✨ Database reset complete!');
    console.log('\n📋 Test Credentials:');
    console.log('   Email: test@roadguardian.com');
    console.log('   Password: Test@1234');

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.errors) {
      Object.keys(error.errors).forEach(key => {
        console.error(`  ${key}: ${error.errors[key].message}`);
      });
    }
  } finally {
    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
    process.exit(0);
  }
}

resetDatabase();