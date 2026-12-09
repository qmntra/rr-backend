import { PlatformSettings } from '../../shared/models/index.js';

let cachedPlatformSettings = null;

//* Function to load cache from DB
const loadPlatformSettingsCache = async () => {
    try {
        const result = await PlatformSettings.findOne({});

        if (!result) {
            cachedPlatformSettings = null;
        } else {
            cachedPlatformSettings = result.toObject();
            delete cachedPlatformSettings.appointment_plans;
        }

        if (!cachedPlatformSettings) console.warn('Warning: platform data not found in DB!');
        else console.log('Cached platform settings loaded successfully.');
    } catch (error) {
        console.log('Error loading platform settings cache ::: ', error.message);
    }
};

//* Export getters for API use
const getCachedPlatformSettings = () => {
    return { platformSettings: cachedPlatformSettings };
};

const PlatformSettingsCache = { loadPlatformSettingsCache, getCachedPlatformSettings };

export default PlatformSettingsCache;
