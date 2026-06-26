import { ApiError } from '../utils/ApiError.js';
import { buildPagination } from '../utils/paginate.js';
import { Job } from '../models/Job.js';
import { Application } from '../models/Application.js';
import { Interview } from '../models/Interview.js';
import { Notification } from '../models/Notification.js';
import { Company } from '../models/Company.js';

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

const interviewPopulate = [
  { path: 'job', populate: jobPopulate },
  { path: 'application', populate: applicationPopulate },
  { path: 'candidate', select: 'firstName lastName email avatarUrl role' },
  { path: 'employer', select: 'firstName lastName email avatarUrl role' },
  { path: 'company' }
];

const notificationPopulate = [{ path: 'actor', select: 'firstName lastName email avatarUrl role' }];

const notificationPayload = ({ recipient, actor = null, type, title, message, link = '', metadata = {} }) => ({ recipient, actor, type, title, message, link, metadata });

export const employerService = {
  getOverview: async (userId) => {
    const [jobs, draftJobs, publishedJobs, applications, interviews, notifications, companies] = await Promise.all([
      Job.countDocuments({ employer: userId }),
      Job.countDocuments({ employer: userId, status: 'draft' }),
      Job.countDocuments({ employer: userId, status: 'published' }),
      Application.countDocuments({ employer: userId }),
      Interview.countDocuments({ employer: userId }),
      Notification.countDocuments({ recipient: userId, readAt: null }),
      Company.countDocuments({ owner: userId })
    ]);

    const recentApplications = await Application.find({ employer: userId })
      .sort('-createdAt')
      .limit(5)
      .populate(applicationPopulate);

    return {
      jobs,
      draftJobs,
      publishedJobs,
      applications,
      interviews,
      notifications,
      companies,
      recentApplications
    };
  },

  listJobs: async (userId, query) => {
    const { page, limit, skip, sort } = buildPagination(query);
    const conditions = { employer: userId };

    if (query.status) {
      conditions.status = query.status;
    }

    if (query.search?.trim()) {
      conditions.$or = [
        { title: { $regex: query.search, $options: 'i' } },
        { description: { $regex: query.search, $options: 'i' } }
      ];
    }

    const [jobs, total] = await Promise.all([
      Job.find(conditions)
        .sort(sort || '-createdAt')
        .skip(skip)
        .limit(limit)
        .populate(jobPopulate),
      Job.countDocuments(conditions)
    ]);

    return {
      items: jobs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  },

  createJob: async ({ employer, body }) => {
    let company = await Company.findOne({ owner: employer._id });
    if (!company) {
      company = await Company.create({
        owner: employer._id,
        name: employer.firstName ? `${employer.firstName}'s Company` : 'Company',
        description: ''
      });
    }

    const job = await Job.create({
      ...body,
      employer: employer._id,
      company: company._id
    });

    return job.populate(jobPopulate);
  },

  updateJob: async ({ employer, jobId, body }) => {
    const job = await Job.findOne({ _id: jobId, employer: employer._id });
    if (!job) {
      throw new ApiError(404, 'Job not found');
    }

    Object.assign(job, body);
    await job.save();

    return job.populate(jobPopulate);
  },

  publishJob: async ({ employer, jobId }) => {
    const job = await Job.findOne({ _id: jobId, employer: employer._id });
    if (!job) {
      throw new ApiError(404, 'Job not found');
    }

    if (job.status === 'published') {
      throw new ApiError(400, 'Job is already published');
    }

    job.status = 'published';
    await job.save();

    return job.populate(jobPopulate);
  },

  closeJob: async ({ employer, jobId }) => {
    const job = await Job.findOne({ _id: jobId, employer: employer._id });
    if (!job) {
      throw new ApiError(404, 'Job not found');
    }

    job.status = 'closed';
    await job.save();

    return job.populate(jobPopulate);
  },

  deleteJob: async ({ employer, jobId }) => {
    const job = await Job.findOne({ _id: jobId, employer: employer._id });
    if (!job) {
      throw new ApiError(404, 'Job not found');
    }

    if (job.applicantCount > 0) {
      throw new ApiError(400, 'Cannot delete job with existing applications');
    }

    await job.deleteOne();
    return true;
  },

  listApplications: async ({ employer, query }) => {
    const { page, limit, skip, sort } = buildPagination(query);
    const conditions = { employer: employer._id };

    if (query.status) {
      conditions.status = query.status;
    }

    if (query.job) {
      conditions.job = query.job;
    }

    if (query.search?.trim()) {
      const searchResults = await Application.find({ ...conditions }).select('candidate').exec();
      const candidates = searchResults.filter((app) => app.candidate).map((app) => app.candidate._id);
      conditions.candidate = { $in: candidates.length ? candidates : [null] };
    }

    const [applications, total] = await Promise.all([
      Application.find(conditions)
        .sort(sort || '-createdAt')
        .skip(skip)
        .limit(limit)
        .populate(applicationPopulate),
      Application.countDocuments(conditions)
    ]);

    return {
      items: applications,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  },

  getApplication: async ({ employer, applicationId }) => {
    const application = await Application.findOne({ _id: applicationId, employer: employer._id }).populate(applicationPopulate);
    if (!application) {
      throw new ApiError(404, 'Application not found');
    }

    return application;
  },

  updateApplicationStatus: async ({ employer, applicationId, status, note = '' }) => {
    const application = await Application.findOne({ _id: applicationId, employer: employer._id }).populate(applicationPopulate);
    if (!application) {
      throw new ApiError(404, 'Application not found');
    }

    const validStatuses = ['applied', 'under_review', 'shortlisted', 'interview', 'offered', 'accepted', 'rejected', 'withdrawn'];
    if (!validStatuses.includes(status)) {
      throw new ApiError(400, `Invalid status: ${status}`);
    }

    if (application.status === status) {
      return application;
    }

    application.status = status;
    application.statusHistory.push({ status, note, updatedBy: employer._id, createdAt: new Date() });

    if (note) {
      application.employerNotes = note;
    }

    await application.save();

    await Notification.create(notificationPayload({
      recipient: application.candidate._id,
      actor: employer._id,
      type: 'application_status_changed',
      title: `Application status updated to ${status.replace(/_/g, ' ')}`,
      message: `Your application for ${application.job.title} has been ${status.replace(/_/g, ' ')}. ${note ? `Note: ${note}` : ''}`,
      link: `/applications/${application._id.toString()}`,
      metadata: { applicationId: application._id.toString(), jobId: application.job._id.toString(), status }
    }));

    return application.populate(applicationPopulate);
  },

  listInterviews: async ({ employer, query }) => {
    const { page, limit, skip, sort } = buildPagination(query);
    const conditions = { employer: employer._id };

    if (query.status) {
      conditions.status = query.status;
    }

    if (query.job) {
      conditions.job = query.job;
    }

    const [interviews, total] = await Promise.all([
      Interview.find(conditions)
        .sort(sort || 'scheduledAt')
        .skip(skip)
        .limit(limit)
        .populate(interviewPopulate),
      Interview.countDocuments(conditions)
    ]);

    return {
      items: interviews,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  },

  scheduleInterview: async ({ employer, jobId, applicationId, body }) => {
    const [job, application] = await Promise.all([
      Job.findOne({ _id: jobId, employer: employer._id }),
      Application.findOne({ _id: applicationId, employer: employer._id })
    ]);

    if (!job) throw new ApiError(404, 'Job not found');
    if (!application) throw new ApiError(404, 'Application not found');

    const interview = await Interview.create({
      job: job._id,
      application: application._id,
      candidate: application.candidate,
      employer: employer._id,
      company: application.company,
      ...body
    });

    application.status = 'interview';
    application.statusHistory.push({ status: 'interview', updatedBy: employer._id, createdAt: new Date() });
    await application.save();

    await Notification.create(notificationPayload({
      recipient: application.candidate,
      actor: employer._id,
      type: 'interview_scheduled',
      title: 'Interview scheduled',
      message: `You have an interview scheduled for ${job.title} on ${new Date(body.scheduledAt).toLocaleString()}`,
      link: `/applications/${application._id.toString()}`,
      metadata: { interviewId: interview._id.toString(), applicationId: application._id.toString(), jobId: job._id.toString() }
    }));

    return interview.populate(interviewPopulate);
  },

  rescheduleInterview: async ({ employer, interviewId, body }) => {
    const interview = await Interview.findOne({ _id: interviewId, employer: employer._id });
    if (!interview) {
      throw new ApiError(404, 'Interview not found');
    }

    interview.scheduledAt = body.scheduledAt || interview.scheduledAt;
    interview.mode = body.mode || interview.mode;
    interview.meetingLink = body.meetingLink || interview.meetingLink;
    interview.location = body.location || interview.location;
    interview.status = 'rescheduled';
    await interview.save();

    await Notification.create(notificationPayload({
      recipient: interview.candidate,
      actor: employer._id,
      type: 'interview_rescheduled',
      title: 'Interview rescheduled',
      message: `Your interview has been rescheduled to ${new Date(body.scheduledAt).toLocaleString()}`,
      link: `/applications/${interview.application.toString()}`,
      metadata: { interviewId: interview._id.toString(), applicationId: interview.application.toString() }
    }));

    return interview.populate(interviewPopulate);
  },

  cancelInterview: async ({ employer, interviewId }) => {
    const interview = await Interview.findOne({ _id: interviewId, employer: employer._id });
    if (!interview) {
      throw new ApiError(404, 'Interview not found');
    }

    interview.status = 'cancelled';
    await interview.save();

    await Notification.create(notificationPayload({
      recipient: interview.candidate,
      actor: employer._id,
      type: 'interview_cancelled',
      title: 'Interview cancelled',
      message: 'Your scheduled interview has been cancelled',
      link: `/applications/${interview.application.toString()}`,
      metadata: { interviewId: interview._id.toString(), applicationId: interview.application.toString() }
    }));

    return interview;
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
  }
};
