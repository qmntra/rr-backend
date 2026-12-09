import Otp from '../modules/auth/models/otp.model.js';

import SchedulerService from '../infrastructure/scheduling/scheduler.service.js';

const OTP_RETENTION_MS = 24 * 60 * 60 * 1000;

const deleteExpiredOtpRecords = async () => {
    // Keep all records from the rolling last 24 hours because OTP rate limits use them.
    const cutoff = new Date(Date.now() - OTP_RETENTION_MS);
    const result = await Otp.deleteMany({ createdAt: { $lt: cutoff } });

    console.log(`OTP cleanup completed. Deleted ${result.deletedCount} records created before ${cutoff.toISOString()}.`);
};

const databaseCleanupSchedules = [
    { name: 'otp-records-cleanup', task: deleteExpiredOtpRecords, schedule: '0 0 * * *' }

    // Add future schema cleanup schedules here.
];

const startDatabaseCleanupJob = () => {
    const stops = databaseCleanupSchedules.map(({ name, task, schedule, scheduleOptions }) => {
        return SchedulerService.startScheduledJob({ name, task, schedule, scheduleOptions, runOnStart: false });
    });
    return () => Promise.all(stops.map((stop) => stop()));
};

export default { startDatabaseCleanupJob };
