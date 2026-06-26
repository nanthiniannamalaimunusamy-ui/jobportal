import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ApiError } from '../utils/ApiError.js';
import { buildPagination } from '../utils/paginate.js';
import { Job } from '../models/Job.js';
import { SavedJob } from '../models/SavedJob.js';
import { Application } from '../models/Application.js';
import { Resume } from '../models/Resume.js';
import { Notification } from '../models/Notification.js';
import { EmployerProfile } from '../models/EmployerProfile.js';
import { Company } from '../models/Company.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));

const jobPopulate = [
  { path: 'company', populate: { path: 'owner', select: 'firstName lastName email role avatarUrl' } },
  { path: 'employer', select: 'firstName lastName email role avatarUrl' },
  { path: 'category' },
  { path: 'skills' }
];

const applicationPopulate = [
  { path: 'job', populate: jobPopulate },
  { path: 'candidate', select: 'firstName lastName email avatarUrl role' },
  { path: 'employer', select: 'firstName lastName email avatarUrl role' },
  { path: 'company' },
  { path: 'resume' }
];

const bookmarkPopulate = [{ path: 'job', populate: jobPopulate }];
const resumePopulate = [{ path: 'candidate', select: 'firstName lastName email avatarUrl role' }];
const notificationPopulate = [{ path: 'actor', select: 'firstName lastName email avatarUrl role' }];

const matchesQuery = (query = {}) => {
  const conditions = {};
  const search = query.search?.trim();

  if (search) {
    conditions.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { experienceLevel: { $regex: search, $options: 'i' } },
      { employmentType: { $regex: search, $options: 'i' } },
      { remoteType: { $regex: search, $options: 'i' } }
    ];
  }

  const mapping = {
    status: query.status,
    company: query.company,
    category: query.category,
    employmentType: query.employmentType,
    remoteType: query.remoteType,
    featured: query.featured
  };

  for (const [field, value] of Object.entries(mapping)) {
    if (value !== undefined && value !== '') {
      if (field === 'featured') {
        conditions[field] = value === 'true';
      } else if (typeof value === 'string' && value.includes(',')) {
        conditions[field] = { $in: value.split(',').map((item) => item.trim()) };
      } else {
        conditions[field] = value;
      }
    }
  }

  if (query.skills) {
    const skillValues = query.skills.split(',').map((item) => item.trim()).filter(Boolean);
    if (skillValues.length) {
      conditions.skills = { $in: skillValues };
    }
  }

  if (query.city) {
    conditions['location.city'] = { $regex: query.city, $options: 'i' };
  }

  if (query.country) {
    conditions['location.country'] = { $regex: query.country, $options: 'i' };
  }

  return conditions;
};

const ensureJobExists = async (jobId) => {
  const job = await Job.findById(jobId).populate(jobPopulate);
  if (!job || job.status !== 'published') {
    throw new ApiError(404, 'Job not found');
  }

  return job;
};

const notificationPayload = ({ recipient, actor = null, type, title, message, link = '', metadata = {} }) => ({ recipient, actor, type, title, message, link, metadata });

const toLocalUploadUrl = (filePath) => {
  const normalizedPath = filePath.split(path.sep).join('/');
  const uploadsIndex = normalizedPath.lastIndexOf('/uploads/');
  return uploadsIndex >= 0 ? normalizedPath.slice(uploadsIndex) : normalizedPath;
};

export const candidateService = {
  getOverview: async (userId) => {
    const [savedJobs, applications, notifications, resumes, recentJobs] = await Promise.all([
      SavedJob.countDocuments({ candidate: userId }),
      Application.countDocuments({ candidate: userId }),
      Notification.countDocuments({ recipient: userId, readAt: null }),
      Resume.countDocuments({ candidate: userId }),
      Job.find({ status: 'published' }).sort('-featured -createdAt').limit(6).populate(jobPopulate)
    ]);

    return {
      savedJobs,
      applications,
      notifications,
      resumes,
      recentJobs
    };
  },

  listJobs: async (userId, query) => {
    const { page, limit, skip, sort } = buildPagination(query);
    const conditions = {
      status: 'published',
      ...matchesQuery(query)
    };

    const [jobs, total, savedIds, appliedIds] = await Promise.all([
      Job.find(conditions).sort(sort || '-createdAt').skip(skip).limit(limit).populate(jobPopulate),
      Job.countDocuments(conditions),
      SavedJob.find({ candidate: userId }).distinct('job'),
      Application.find({ candidate: userId }).distinct('job')
    ]);

    const savedSet = new Set(savedIds.map((value) => value.toString()));
    const appliedSet = new Set(appliedIds.map((value) => value.toString()));

    return {
      items: jobs.map((job) => ({
        ...job.toObject(),
        isSaved: savedSet.has(job._id.toString()),
        hasApplied: appliedSet.has(job._id.toString())
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  },

  listBookmarks: async (userId) => {
    return SavedJob.find({ candidate: userId }).sort('-createdAt').populate(bookmarkPopulate);
  },

  toggleBookmark: async (userId, jobId) => {
    await ensureJobExists(jobId);
    const existing = await SavedJob.findOne({ candidate: userId, job: jobId });

    if (existing) {
      await existing.deleteOne();
      return { bookmarked: false };
    }

    await SavedJob.create({ candidate: userId, job: jobId });
    return { bookmarked: true };
  },

  listApplications: async (userId) => {
    return Application.find({ candidate: userId }).sort('-createdAt').populate(applicationPopulate);
  },

  applyToJob: async ({ user, jobId, resumeId = null, coverLetter = '' }) => {
    const job = await ensureJobExists(jobId);
    const existing = await Application.findOne({ candidate: user._id, job: job._id });

    if (existing && existing.status !== 'withdrawn') {
      throw new ApiError(409, 'You have already applied for this job');
    }

    const resume = resumeId ? await Resume.findOne({ _id: resumeId, candidate: user._id }) : await Resume.findOne({ candidate: user._id, isPrimary: true });

    const application = await Application.create({
      job: job._id,
      candidate: user._id,
      employer: job.employer,
      company: job.company,
      resume: resume?._id || null,
      coverLetter,
      status: 'applied',
      statusHistory: [{ status: 'applied', updatedBy: user._id, createdAt: new Date() }]
    });

    await Job.updateOne({ _id: job._id }, { $inc: { applicantCount: 1 } });
    await Notification.create([
      notificationPayload({
        recipient: job.employer,
        actor: user._id,
        type: 'application_submitted',
        title: 'New application received',
        message: `${user.firstName} ${user.lastName} applied for ${job.title}`,
        link: `/jobs/${job.slug}`,
        metadata: { applicationId: application._id.toString(), jobId: job._id.toString() }
      }),
      notificationPayload({
        recipient: user._id,
        actor: job.employer,
        type: 'application_submitted',
        title: 'Application submitted',
        message: `Your application for ${job.title} was submitted successfully`,
        link: `/applications/${application._id.toString()}`,
        metadata: { applicationId: application._id.toString(), jobId: job._id.toString() }
      })
    ]);

    return Application.findById(application._id).populate(applicationPopulate);
  },

  withdrawApplication: async ({ userId, applicationId }) => {
    const application = await Application.findOne({ _id: applicationId, candidate: userId }).populate('job');
    if (!application) {
      throw new ApiError(404, 'Application not found');
    }

    if (application.status === 'withdrawn') {
      return application;
    }

    application.status = 'withdrawn';
    application.withdrawnAt = new Date();
    application.statusHistory.push({ status: 'withdrawn', createdAt: new Date() });
    await application.save();

    await Job.updateOne({ _id: application.job._id }, { $inc: { applicantCount: -1 } });
    await Notification.create(notificationPayload({
      recipient: userId,
      actor: application.employer,
      type: 'application_withdrawn',
      title: 'Application withdrawn',
      message: `You withdrew your application for ${application.job.title}`,
      link: `/applications/${application._id.toString()}`,
      metadata: { applicationId: application._id.toString(), jobId: application.job._id.toString() }
    }));

    return application.populate(applicationPopulate);
  },

  listResumes: async (userId) => {
    return Resume.find({ candidate: userId }).sort('-isPrimary -createdAt').populate(resumePopulate);
  },

  uploadResume: async ({ userId, file, body }) => {
    if (!file) {
      throw new ApiError(400, 'Resume file is required');
    }

    const fileUrl = toLocalUploadUrl(file.path);

    if (body.isPrimary === 'true') {
      await Resume.updateMany({ candidate: userId }, { isPrimary: false });
    }

    const resume = await Resume.create({
      candidate: userId,
      fileUrl,
      fileKey: path.basename(file.path),
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      isPrimary: body.isPrimary === 'true'
    });

    return resume;
  },

  setPrimaryResume: async ({ userId, resumeId }) => {
    const resume = await Resume.findOne({ _id: resumeId, candidate: userId });
    if (!resume) {
      throw new ApiError(404, 'Resume not found');
    }

    await Resume.updateMany({ candidate: userId }, { isPrimary: false });
    resume.isPrimary = true;
    await resume.save();

    return resume;
  },

  deleteResume: async ({ userId, resumeId }) => {
    const resume = await Resume.findOne({ _id: resumeId, candidate: userId });
    if (!resume) {
      throw new ApiError(404, 'Resume not found');
    }

    const absolutePath = path.resolve(currentDir, '../../../', resume.fileUrl.replace(/^\//, ''));
    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
    }

    await resume.deleteOne();
    return true;
  },

  listNotifications: async (userId) => {
    return Notification.find({ recipient: userId }).sort('-createdAt').populate(notificationPopulate);
  },

  markNotificationRead: async ({ userId, notificationId }) => {
    const notification = await Notification.findOne({ _id: notificationId, recipient: userId });
    if (!notification) {
      throw new ApiError(404, 'Notification not found');
    }

    if (!notification.readAt) {
      notification.readAt = new Date();
      await notification.save();
    }

    return notification;
  },

  getEmployerProfile: async (userId) => {
    const employerProfile = await EmployerProfile.findOne({ user: userId }).populate('user company');
    if (employerProfile) {
      return employerProfile;
    }

    const company = await Company.findOne({ owner: userId }).populate('owner');
    if (!company) {
      throw new ApiError(404, 'Employer profile not found');
    }

    return { company };
  }
};
