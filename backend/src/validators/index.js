const Joi = require('joi');

// Auth validation schemas
exports.registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(50).required().messages({
    'string.empty': 'Name is required',
    'string.min': 'Name must be at least 2 characters',
    'string.max': 'Name cannot exceed 50 characters',
  }),
  email: Joi.string().email().lowercase().trim().required().messages({
    'string.empty': 'Email is required',
    'string.email': 'Please provide a valid email address',
  }),
  password: Joi.string().min(8).max(128).pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]')).required().messages({
    'string.empty': 'Password is required',
    'string.min': 'Password must be at least 8 characters',
    'string.max': 'Password cannot exceed 128 characters',
    'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)',
  }),
});

exports.loginSchema = Joi.object({
  email: Joi.string().email().lowercase().trim().required().messages({
    'string.empty': 'Email is required',
    'string.email': 'Please provide a valid email address',
  }),
  password: Joi.string().required().messages({
    'string.empty': 'Password is required',
  }),
});

// Pothole validation schemas
exports.createPotholeSchema = Joi.object({
  latitude: Joi.number().min(-90).max(90).required().messages({
    'number.base': 'Latitude must be a number',
    'number.min': 'Latitude must be between -90 and 90',
    'number.max': 'Latitude must be between -90 and 90',
    'any.required': 'Latitude is required',
  }),
  longitude: Joi.number().min(-180).max(180).required().messages({
    'number.base': 'Longitude must be a number',
    'number.min': 'Longitude must be between -180 and 180',
    'number.max': 'Longitude must be between -180 and 180',
    'any.required': 'Longitude is required',
  }),
  severity: Joi.string().valid('low', 'medium', 'high').default('medium').messages({
    'any.only': 'Severity must be low, medium, or high',
  }),
  description: Joi.string().trim().max(500).allow('').optional().messages({
    'string.max': 'Description cannot exceed 500 characters',
  }),
  image: Joi.string().uri().allow('').optional().messages({
    'string.uri': 'Image must be a valid URL or data URI',
  }),
  sensorData: Joi.object({
    accelerometerZ: Joi.number().optional(),
    gyroscopeX: Joi.number().optional(),
    verticalAccelerationZ: Joi.number().optional(),
    gyroscopeMagnitude: Joi.number().optional(),
    speed: Joi.number().optional(),
  }).optional(),
  rideId: Joi.string().hex().length(24).optional().messages({
    'string.hex': 'Invalid ride ID format',
    'string.length': 'Invalid ride ID format',
  }),
});

exports.verifyPotholeSchema = Joi.object({
  id: Joi.string().hex().length(24).required().messages({
    'string.hex': 'Invalid pothole ID format',
    'string.length': 'Invalid pothole ID format',
    'any.required': 'Pothole ID is required',
  }),
});

exports.getNearbySchema = Joi.object({
  lat: Joi.number().min(-90).max(90).required().messages({
    'number.base': 'Latitude must be a number',
    'number.min': 'Latitude must be between -90 and 90',
    'number.max': 'Latitude must be between -90 and 90',
    'any.required': 'Latitude is required',
  }),
  lng: Joi.number().min(-180).max(180).required().messages({
    'number.base': 'Longitude must be a number',
    'number.min': 'Longitude must be between -180 and 180',
    'number.max': 'Longitude must be between -180 and 180',
    'any.required': 'Longitude is required',
  }),
  radius: Joi.number().min(0.1).max(50).default(2).messages({
    'number.base': 'Radius must be a number',
    'number.min': 'Radius must be at least 0.1 km',
    'number.max': 'Radius cannot exceed 50 km',
  }),
});

// Ride validation schemas
exports.createRideSchema = Joi.object({
  startTime: Joi.date().iso().required().messages({
    'date.base': 'Start time must be a valid date',
    'date.format': 'Start time must be in ISO format',
    'any.required': 'Start time is required',
  }),
  endTime: Joi.date().iso().required().messages({
    'date.base': 'End time must be a valid date',
    'date.format': 'End time must be in ISO format',
    'any.required': 'End time is required',
  }),
  distance: Joi.number().min(0).max(10000).default(0).messages({
    'number.base': 'Distance must be a number',
    'number.min': 'Distance cannot be negative',
    'number.max': 'Distance cannot exceed 10000 km',
  }),
  duration: Joi.number().min(0).optional(),
  avgSpeed: Joi.number().min(0).max(300).default(0).messages({
    'number.base': 'Average speed must be a number',
    'number.min': 'Speed cannot be negative',
    'number.max': 'Speed cannot exceed 300 km/h',
  }),
  maxSpeed: Joi.number().min(0).max(300).default(0).messages({
    'number.base': 'Max speed must be a number',
    'number.min': 'Speed cannot be negative',
    'number.max': 'Speed cannot exceed 300 km/h',
  }),
  potholeCount: Joi.number().min(0).default(0).messages({
    'number.base': 'Pothole count must be a number',
    'number.min': 'Pothole count cannot be negative',
  }),
  route: Joi.array().items(
    Joi.object({
      latitude: Joi.number().min(-90).max(90).required(),
      longitude: Joi.number().min(-180).max(180).required(),
      timestamp: Joi.number().optional(),
      speed: Joi.number().min(0).max(300).optional(),
    })
  ).max(10000).default([]).messages({
    'array.max': 'Route cannot exceed 10000 points',
  }),
});

exports.getRideByIdSchema = Joi.object({
  id: Joi.string().hex().length(24).required().messages({
    'string.hex': 'Invalid ride ID format',
    'string.length': 'Invalid ride ID format',
    'any.required': 'Ride ID is required',
  }),
});

// Notification validation schemas
exports.markAsReadSchema = Joi.object({
  id: Joi.string().hex().length(24).required().messages({
    'string.hex': 'Invalid notification ID format',
    'string.length': 'Invalid notification ID format',
    'any.required': 'Notification ID is required',
  }),
});

// Generic ID param validator
exports.idParamSchema = Joi.object({
  id: Joi.string().hex().length(24).required().messages({
    'string.hex': 'Invalid ID format',
    'string.length': 'Invalid ID format',
    'any.required': 'ID is required',
  }),
});

// Validation middleware factory
exports.validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true, // Remove unknown fields
    });

    if (error) {
      const errors = error.details.map(detail => detail.message);
      return res.status(400).json({
        success: false,
        message: 'Validation Error',
        errors,
      });
    }

    // Replace request property with validated/sanitized value
    req[property] = value;
    next();
  };
};