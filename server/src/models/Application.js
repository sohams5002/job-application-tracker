import mongoose from 'mongoose';

export const STATUSES = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];
export const TYPES = ['internship', 'full-time'];

const historyEntry = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true, maxlength: 120 },
    role: { type: String, required: true, trim: true, maxlength: 160 },
    type: { type: String, enum: TYPES, required: true },
    source: { type: String, trim: true, maxlength: 80, default: '' },
    link: { type: String, trim: true, maxlength: 500, default: '' },
    appliedOn: { type: Date, default: Date.now },
    deadline: { type: Date, default: null },
    status: { type: String, enum: STATUSES, default: 'Applied' },
    notes: { type: String, trim: true, maxlength: 2000, default: '' },
    history: { type: [historyEntry], default: [] },
  },
  { timestamps: true }
);

// the timeline has to stay complete whichever route changes the status
applicationSchema.pre('save', function (next) {
  if (this.isNew) {
    if (!this.history.length) this.history.push({ status: this.status, changedAt: this.appliedOn });
  } else if (this.isModified('status')) {
    this.history.push({ status: this.status });
  }
  next();
});

applicationSchema.index({ status: 1 });
applicationSchema.index({ deadline: 1 });
applicationSchema.index({ appliedOn: -1 });

export const Application = mongoose.model('Application', applicationSchema);
