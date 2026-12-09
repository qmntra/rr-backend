import cron from 'node-cron';

const DEFAULT_DAILY_SCHEDULE = '0 0 * * *';
const DEFAULT_SCHEDULE_OPTIONS = { timezone: 'Asia/Kolkata' };

function startScheduledJob({ name, task, schedule = DEFAULT_DAILY_SCHEDULE, runOnStart = true, initialTask = task, scheduleOptions }) {
    let running = null;
    let stopped = false;

    const run = (operation = task) => {
        if (stopped) return Promise.resolve();
        if (!running) {
            running = Promise.resolve()
                .then(operation)
                .then(() => console.log(`[Job:${name}] Completed successfully.`))
                .catch((error) => console.error(`[Job:${name}] Failed:`, error.message))
                .finally(() => {
                    running = null;
                });
        }
        return running;
    };

    const scheduledTask = cron.schedule(
        schedule,
        () => {
            console.log(`[Job:${name}] Starting scheduled run.`);
            void run();
        },
        { ...DEFAULT_SCHEDULE_OPTIONS, ...scheduleOptions }
    );

    if (runOnStart) {
        console.log(`[Job:${name}] Starting initial run.`);
        void run(initialTask);
    }

    return async () => {
        stopped = true;
        scheduledTask.stop();
        await running;
        scheduledTask.destroy?.();
    };
}

export default { startScheduledJob };
