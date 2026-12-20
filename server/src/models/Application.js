import mongoose from 'mongoose';

export const STATUSES = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];
export const TYPES = ['internship', 'full-time'];

/**
 * One entry per status change. Kept as a separate sub-schema with no _id
 * because these rows are written by the model and never edited on their own.
 */
const historyEntrySchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    changedAt: { type: Date, required: true, default: Date.now },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company is required'],
      trim: true,
      maxlength: [120, 'Company must be 120 characters or fewer'],
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      trim: true,
      maxlength: [160, 'Role must be 160 characters or fewer'],
    },
    type: {
      type: String,
      required: [true, 'Type is required'],
      enum: { values: TYPES, message: `Type must be one of: ${TYPES.join(', ')}` },
    },
    source: {
      type: String,
      trim: true,
      maxlength: [80, 'Source must be 80 characters or fewer'],
      default: '',
    },
    link: {
      type: String,
      trim: true,
      maxlength: [500, 'Link must be 500 characters or fewer'],
      default: '',
    },
    appliedOn: { type: Date, required: true, default: Date.now },
    deadline: { type: Date, default: null },
    status: {
      type: String,
      enum: { values: STATUSES, message: `Status must be one of: ${STATUSES.join(', ')}` },
      default: 'Applied',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Notes must be 2000 characters or fewer'],
      default: '',
    },
    history: { type: [historyEntrySchema], default: [] },
  },
  { timestamps: true }
);

// Every status change is appended here, wherever it comes from: a dedicated
// status endpoint, a general PATCH, or a future import script.
applicationSchema.pre('save', function recordStatusHistory(next) {
  if (this.isNew) {
    if (this.history.length === 0) {
      this.history.push({ status: this.status, changedAt: this.appliedOn ?? new Date() });
    }
  } else if (this.isModified('status')) {
    this.history.push({ status: this.status, changedAt: new Date() });
  }
  next();
});

applicationSchema.index({ status: 1 });
applicationSchema.index({ deadline: 1 });
applicationSchema.index({ appliedOn: -1 });

export const Application = mongoose.model('Application', applicationSchema);
