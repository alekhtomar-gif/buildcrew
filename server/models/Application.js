const mongoose = require('mongoose');

const APPLICATION_STATUSES = ['Pending', 'Accepted', 'Rejected'];

const applicationSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project reference is required'],
    },
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Applicant reference is required'],
    },
    roleApplied: {
      type: String,
      required: [true, 'Role applied for is required'],
      trim: true,
      maxlength: [100, 'Role cannot exceed 100 characters'],
    },
    pitchMessage: {
      type: String,
      required: [true, 'Pitch message is required'],
      trim: true,
      maxlength: [1500, 'Pitch message cannot exceed 1500 characters'],
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: `Status must be one of: ${APPLICATION_STATUSES.join(', ')}`,
      },
      default: 'Pending',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Prevent duplicate applications from the same user to the same project
applicationSchema.index({ project: 1, applicant: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
module.exports.APPLICATION_STATUSES = APPLICATION_STATUSES;
