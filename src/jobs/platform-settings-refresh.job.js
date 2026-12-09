import PlatformSettingsCache from '../infrastructure/cache/platform-settings.cache.js';

import SchedulerService from '../infrastructure/scheduling/scheduler.service.js';

const refreshPlatformSettings = () => PlatformSettingsCache.loadPlatformSettingsCache();

const startPlatformSettingsRefreshJob = () =>
    SchedulerService.startScheduledJob({ name: 'platform-settings-refresh', task: refreshPlatformSettings, schedule: '30 2 * * *' });

export default { startPlatformSettingsRefreshJob };
