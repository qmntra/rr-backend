import path, { dirname as getDirname } from 'path';
import { fileURLToPath } from 'url';

import moment from 'moment';

import FileUtils from '../../../shared/utils/file.utils.js';
import AdminListPaginationUtils from '../../../shared/utils/admin-list-pagination.js';
import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';
import DateUtils from '../../../shared/utils/date.utils.js';

import { HoroscopeRashi, HoroscopeRashiHeading, HoroscopeDurationType, HoroscopeContent, HoroscopeDaily, HoroscopeWeekly, HoroscopeMonthly, HoroscopeYearly } from '../../../shared/models/index.js';

import AstrologyInsightValidator from '../validators/astrology-insight.validator.js';

const __dirname = getDirname(fileURLToPath(import.meta.url));

const AstrologyInsightService = {

    //! Public

    //! Horoscope
    async getHoroscopeRashiList() {
        const result = await HoroscopeRashi.find().select('rashi_name rashi_image').sort({ priority: 1 }).lean();
        return { status: true, message: 'Rashi list fetched successfully', result };
    },

    async getHoroscopeRashis({ filters }) {
        const pageData = await AdminListPaginationUtils.paginateAdminQuery(HoroscopeRashi.find().sort({ priority: 1 }), filters);
        const { result } = pageData;
        return { status: true, message: 'Rashi fetched successfully', result, ...(pageData.pagination ? { pagination: pageData.pagination } : {}) };
    },

    async getHoroscopeRashiHeadings({ filters }) {
        const pageData = await AdminListPaginationUtils.paginateAdminQuery(HoroscopeRashiHeading.find().sort({ createdAt: -1 }), filters);
        const { result } = pageData;
        return { status: true, message: 'Rashi Headings fetched successfully', result, ...(pageData.pagination ? { pagination: pageData.pagination } : {}) };
    },

    async getHoroscopeDurationTypes({ filters }) {
        const pageData = await AdminListPaginationUtils.paginateAdminQuery(HoroscopeDurationType.find().sort({ createdAt: -1 }), filters);
        const { result } = pageData;
        return { status: true, message: 'Duration types fetched successfully', result, ...(pageData.pagination ? { pagination: pageData.pagination } : {}) };
    },

    async getHoroscopeContent({ filters }) {
        const { rashi_name, duration_type } = filters;

        const result = await HoroscopeContent.findOne({ rashi_name, duration_type });
        return { status: true, message: 'Horoscope content fetched successfully', result };
    },

    async getHoroscope({ filters }) {
        const { rashi_name, type, period } = filters;
        AstrologyInsightValidator.validateGetHoroscopeRashiName(rashi_name, type);

        let Model,
            filter = {};
        // const now = moment().utc();
        const now = DateUtils.getCurrentISTDateTime();

        switch (type) {
            case 'daily':
                Model = HoroscopeDaily;
                filter = { rashi_name, date: period || moment.utc(now).startOf('day').toDate() }; // UTC 00:00:00
                break;

            case 'weekly':
                Model = HoroscopeWeekly;
                const weekNumber = moment.utc(now).isoWeek(); // ISO week number
                const yearNumber = moment.utc(now).year(); // year for week
                filter = { rashi_name, week: period || `${yearNumber}-W${weekNumber}` };
                break;

            case 'monthly':
                Model = HoroscopeMonthly;
                filter = { rashi_name, month: period || moment.utc(now).format('YYYY-MM') }; // 2025-10
                break;

            case 'yearly':
                Model = HoroscopeYearly;
                filter = { rashi_name, year: period || moment.utc(now).year() }; // 2025
                break;

            default:
                throw ApiResponseUtils.createApiError('Invalid type', 400, {}, null);
        }

        const result = await Model.findOne(filter);
        if (!result) throw ApiResponseUtils.createApiError('No horoscope found for this period', 404, { filter, now }, null);

        return {
            status: true,
            message: `${type} horoscope fetched successfully`,
            result: { rashi_name: result.rashi_name, type: type, content: result.content, ...filter }
        };
    },

    //! Admin
    async createUpdateHoroscopeRashi({ payload, uploadedFiles }) {
        const { rashi_name, priority, description } = payload;
        const required_field = ['rashi_name', 'description'];
        const missing_field = required_field.filter((field) => !payload[field]);
        AstrologyInsightValidator.validateCreateUpdateHoroscopeRashiRequiredFields(missing_field);

        // Todo: Handle file uploads
        const getFilePath = (field) => {
            if (uploadedFiles && uploadedFiles[field] && uploadedFiles[field][0]) {
                return `uploads/horoscope/rashi/${uploadedFiles[field][0].filename}`; //* Only get the relative path from the `uploads` folder forward
            }
            return '';
        };

        let existing = await HoroscopeRashi.findOne({ rashi_name: rashi_name.toLowerCase() });

        if (existing) {
            const newRashiImage = getFilePath('rashi_image');

            if (newRashiImage) {
                if (existing.rashi_image && existing.rashi_image !== newRashiImage) {
                    const oldImagePath = path.join(__dirname, `../../../../${existing.rashi_image}`);
                    if (oldImagePath) FileUtils.removeFileIfExists(oldImagePath);
                }
                existing.rashi_image = newRashiImage;
            }

            existing.description = description || existing.description;
            existing.priority = priority || existing.priority;

            let result = await existing.save();
            return { created: false, data: { status: true, message: 'Rashi updated successfully', result } };
        } else {
            const rashi_image = getFilePath('rashi_image');

            const newRashi = new HoroscopeRashi({ rashi_name: rashi_name.toLowerCase(), priority, rashi_image, description });
            let result = await newRashi.save();
            return { created: true, data: { status: true, message: 'Rashi created successfully', result } };
        }
    },

    async deleteHoroscopeRashi({ filters }) {
        const { rashiId } = filters;
        AstrologyInsightValidator.requireRashiId(rashiId);

        const result = await HoroscopeRashi.findByIdAndDelete(rashiId);
        if (!result) throw ApiResponseUtils.createApiError('Rashi not found', 404);

        return { status: true, message: 'Rashi deleted successfully', result };
    },

    async createUpdateHoroscopeRashiHeading({ payload }) {
        const { heading } = payload;
        AstrologyInsightValidator.requireHeading(heading);

        let existing = await HoroscopeRashiHeading.findOne({ heading: heading.toLowerCase() });

        if (existing) {
            existing.heading = heading.toLowerCase();
            let result = await existing.save();
            return { created: false, data: { status: true, message: 'Rashi Heading updated successfully', result } };
        } else {
            const newHeading = new HoroscopeRashiHeading({ heading: heading.toLowerCase() });
            let result = await newHeading.save();
            return { created: true, data: { status: true, message: 'Rashi Heading created successfully', result } };
        }
    },

    async deleteHoroscopeRashiHeading({ filters }) {
        const { heading } = filters;
        AstrologyInsightValidator.requireHeading(heading);

        //* Delete the duration type
        const deletedType = await HoroscopeRashiHeading.findOneAndDelete({ heading });
        if (!deletedType) throw ApiResponseUtils.createApiError('Heading not found.', 404, { heading }, false);

        return { status: true, message: `${heading} heading deleted successfully` };
    },

    async createUpdateHoroscopeDurationType({ payload }) {
        const { duration_type } = payload;
        AstrologyInsightValidator.requireDurationType(duration_type);

        let existing = await HoroscopeDurationType.findOne({ duration_type: duration_type.toLowerCase() });

        if (existing) {
            existing.duration_type = duration_type.toLowerCase();
            let result = await existing.save();
            return { created: false, data: { status: true, message: 'Duration type updated successfully', result } };
        } else {
            const newType = new HoroscopeDurationType({ duration_type: duration_type.toLowerCase() });
            let result = await newType.save();
            return { created: true, data: { status: true, message: 'Duration type created successfully', result } };
        }
    },

    async deleteHoroscopeDurationType({ filters }) {
        const { duration_type } = filters;
        AstrologyInsightValidator.requireDurationType(duration_type);

        //* Delete the duration type
        const deletedType = await HoroscopeDurationType.findOneAndDelete({ duration_type: duration_type.toLowerCase() });
        if (!deletedType) throw ApiResponseUtils.createApiError('Duration type not found.', 404);

        //* Delete all linked Horscope content with this duration type
        const deletedContents = await HoroscopeContent.deleteMany({ duration_type: duration_type.toLowerCase() });

        return {
            status: true,
            message: `Duration type and its ${deletedContents.deletedCount} linked content(s) deleted successfully`,
            deletedType,
            deletedContentsCount: deletedContents.deletedCount
        };
    },

    async createUpdateHoroscopeContent({ payload }) {
        const { rashi_name, duration_type, description } = payload;

        const required_field = ['rashi_name', 'duration_type', 'description'];
        const missing_field = required_field.filter((field) => !payload[field]);
        AstrologyInsightValidator.validateCreateUpdateHoroscopeContentRequiredFields(missing_field);

        // check if content already exists for this rashi + duration
        let existing = await HoroscopeContent.findOne({ rashi_name: rashi_name.toLowerCase(), duration_type: duration_type.toLowerCase() });

        if (existing) {
            existing.description = description || existing.description;
            let result = await existing.save();
            return { created: false, data: { status: true, message: 'Horoscope content updated successfully', result } };
        } else {
            const newContent = new HoroscopeContent({ rashi_name: rashi_name.toLowerCase(), duration_type: duration_type.toLowerCase(), description });
            let result = await newContent.save();
            return { created: true, data: { status: true, message: 'Horoscope content created successfully', result } };
        }
    },

    async createHoroscope({ payload }) {
        const { rashi_name, type, data } = payload;
        AstrologyInsightValidator.validateCreateHoroscopeRashiName(rashi_name, type, data);

        let Model;
        switch (type) {
            case 'daily':
                Model = HoroscopeDaily;
                break;
            case 'weekly':
                Model = HoroscopeWeekly;
                break;
            case 'monthly':
                Model = HoroscopeMonthly;
                break;
            case 'yearly':
                Model = HoroscopeYearly;
                break;
            default:
                throw ApiResponseUtils.createApiError('Invalid type', 400, {}, null);
        }

        //* Bulk upsert
        const bulkOps = data
            .filter((item) => item.period) // ❌ skip if period missing
            .map((item) => {
                // Optional: Validate period format based on type
                let isValid = true;
                if (type === 'daily' && !/^\d{4}-\d{2}-\d{2}$/.test(item.period)) isValid = false;
                if (type === 'weekly' && !/^\d{4}-W\d{1,2}$/.test(item.period)) isValid = false;
                if (type === 'monthly' && !/^\d{4}-\d{2}$/.test(item.period)) isValid = false;
                if (type === 'yearly' && !/^\d{4}$/.test(item.period)) isValid = false;

                if (!isValid) return null; // skip invalid format

                return {
                    updateOne: {
                        filter: {
                            rashi_name,
                            ...(type === 'daily'
                                ? { date: item.period }
                                : type === 'weekly'
                                ? { week: item.period }
                                : type === 'monthly'
                                ? { month: item.period }
                                : { year: parseInt(item.period) })
                        },
                        update: { $set: { content: item.content } },
                        upsert: true
                    }
                };
            })
            .filter(Boolean); // remove nulls (invalid period)

        await Model.bulkWrite(bulkOps);
        return { status: true, message: `${type} horoscope saved/updated successfully` };
    }
};

export default AstrologyInsightService;
