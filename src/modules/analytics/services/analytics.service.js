import moment from 'moment';
import mongoose from 'mongoose';

import AdminListPaginationUtils from '../../../shared/utils/admin-list-pagination.js';
import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';
import CommonUtils from '../../../shared/utils/common.utils.js';

import { ConsultationHistory, Customer, Consultant, Recharge, Rating, ReportPurchase } from '../../../shared/models/index.js';

import AnalyticsValidator from '../validators/analytics.validator.js';

const getLoginRows = (Model, filter, limit) =>
    Model.aggregate([
        { $match: filter },
        { $addFields: { activityDate: { $ifNull: ['$last_login_time', '$createdAt'] } } },
        { $sort: { activityDate: -1, _id: -1 } },
        { $limit: limit },
        { $project: { name: 1, phone_number: 1, email: 1, login_count: 1, last_login_time: 1, createdAt: 1 } }
    ]);

const AnalyticsService = {

    //! Admin
    async getAnalyticsDashboard() {
        // 📍 Customers
        const totalCustomers = await Customer.countDocuments();
        const activeCustomers = await Customer.countDocuments({ status: true });
        const inactiveCustomers = totalCustomers - activeCustomers;

        // 📍 Consultants
        const totalConsultants = await Consultant.countDocuments({ is_enquiry: false });
        const activeConsultants = await Consultant.countDocuments({ is_enquiry: false, status: true });
        const inactiveConsultants = totalConsultants - activeConsultants;

        // 📍 Consultant Enquiry (is_enquiry = true)
        const totalConsultantEnquiry = await Consultant.countDocuments({ is_enquiry: true });
        const activeConsultantEnquiry = await Consultant.countDocuments({ is_enquiry: true, status: true });

        // 📍 Recharge
        const today = moment().startOf('day');
        const yesterday = moment().subtract(1, 'day').startOf('day');
        const thisMonth = moment().startOf('month');
        const lastMonth = moment().subtract(1, 'month').startOf('month');
        const thisYear = moment().startOf('year');
        const lastYear = moment().subtract(1, 'year').startOf('year');

        // Total recharge amount
        const totalResult = await Recharge.aggregate([{ $group: { _id: null, total: { $sum: '$recharge_amount' } } }]);

        // Yesterday total
        const lastDayResult = await Recharge.aggregate([
            { $match: { createdAt: { $gte: yesterday.toDate(), $lt: today.toDate() } } },
            { $group: { _id: null, total: { $sum: '$recharge_amount' } } }
        ]);

        // Last month total
        const lastMonthResult = await Recharge.aggregate([
            { $match: { createdAt: { $gte: lastMonth.toDate(), $lt: thisMonth.toDate() } } },
            { $group: { _id: null, total: { $sum: '$recharge_amount' } } }
        ]);

        // Last year total
        const lastYearResult = await Recharge.aggregate([
            { $match: { createdAt: { $gte: lastYear.toDate(), $lt: thisYear.toDate() } } },
            { $group: { _id: null, total: { $sum: '$recharge_amount' } } }
        ]);

        // 📍 Reviews
        const totalReviews = await Rating.countDocuments();
        const activeReviews = await Rating.countDocuments({ status: true });
        const inactiveReviews = totalReviews - activeReviews;

        const sevenDaysAgo = moment().subtract(6, 'days').startOf('day');
        const today_end = moment().endOf('day');

        const data = await ConsultationHistory.aggregate([
            { $match: { start_time: { $gte: sevenDaysAgo.toDate(), $lte: today_end.toDate() } } },
            { $group: { _id: { date: { $dateToString: { format: '%Y-%m-%d', date: '$start_time' } }, type: '$consultation_type' }, count: { $sum: 1 } } },
            { $group: { _id: '$_id.date', counts: { $push: { type: '$_id.type', count: '$count' } } } },
            { $sort: { _id: 1 } }
        ]);

        const formatted = [];
        for (let i = 0; i < 7; i++) {
            const date = sevenDaysAgo.clone().add(i, 'days').format('YYYY-MM-DD');
            const dayData = data.find((d) => d._id === date);
            const dayObj = { date, chat: 0, voice_call: 0, video_call: 0 };
            if (dayData)
                dayData.counts.forEach((c) => {
                    if (c.type) dayObj[c.type] = c.count;
                });
            formatted.push(dayObj);
        }

        const user = {
            customer: { total: totalCustomers, active: activeCustomers, inactive: inactiveCustomers },
            consultant: { total: totalConsultants, active: activeConsultants, inactive: inactiveConsultants },
            consultant_enquiry: { total: totalConsultantEnquiry },
            // recharge: {
            //     total: totalResult[0]?.total || 0,
            //     increment_from_last_day: lastDayResult[0]?.total || 0,
            //     increment_from_last_month: lastMonthResult[0]?.total || 0,
            //     increment_from_last_year: lastYearResult[0]?.total || 0,
            // },
            reviews: { total: totalReviews, active: activeReviews, inactive: inactiveReviews }
        };

        return { status: true, message: 'Dashboard report fetched successfully', result: { user, weekly_consultations: formatted } };
    },

    async getRecentActivity() {
        // 📍 Customers recent
        const customers = await Customer.find().sort({ updatedAt: -1 }).limit(5).select('name email phone_number createdAt updatedAt status').lean();

        const customerActivities = customers.map((c) => {
            const customerName = CommonUtils.getDisplayName(c.name, c.phone_number, c.email, 'Customer');
            return {
                type: 'Customer',
                name: customerName,
                email: c.email,
                date: c.updatedAt,
                createdAt: c.createdAt,
                updatedAt: c.updatedAt,
                activity: 'Added',
                message: `New customer ${customerName} registered.`
            };
        });

        // 📍 Consultants recent
        const consultants = await Consultant.find().sort({ updatedAt: -1 }).limit(5).select('name email phone_number createdAt updatedAt status').lean();

        const consultantActivities = consultants.map((c) => {
            const consultantName = CommonUtils.getDisplayName(c.name, c.phone_number, c.email, 'Consultant');
            return {
                type: 'Consultant',
                name: consultantName,
                email: c.email,
                date: c.updatedAt,
                createdAt: c.createdAt,
                updatedAt: c.updatedAt,
                activity: 'Updated',
                message: `${consultantName} updated their profile.`
            };
        });

        // 📍 ConsultationHistory recent
        const consultations = await ConsultationHistory.find()
            .sort({ updatedAt: -1 })
            .limit(5)
            .populate('customerId', 'name email phone_number')
            .populate('consultantId', 'name email phone_number')
            .lean();

        const consultationActivities = consultations.map((c) => {
            const customerName = CommonUtils.getDisplayName(c.customerId?.name, c.customerId?.phone_number, c.customerId?.email, 'Customer');
            const consultantName = CommonUtils.getDisplayName(c.consultantId?.name, c.consultantId?.phone_number, c.consultantId?.email, 'Consultant');
            return {
                type: 'Consultation',
                name: customerName,
                email: c.customerId?.email || '',
                date: c.updatedAt,
                createdAt: c.createdAt,
                updatedAt: c.updatedAt,
                activity: 'Completed',
                message: `Consultation (${c.consultation_type}) between ${customerName} and ${consultantName} completed.`
            };
        });

        // 📍 Recharge recent
        const recharges = await Recharge.find().sort({ updatedAt: -1 }).limit(5).populate('customerId', 'name email phone_number').lean();

        const rechargeActivities = recharges.map((r) => {
            const customerName = CommonUtils.getDisplayName(r.customerId?.name, r.customerId?.phone_number, r.customerId?.email, 'Customer');
            return {
                type: 'Recharge',
                name: customerName,
                email: r.customerId?.email || '',
                date: r.updatedAt,
                createdAt: r.createdAt,
                updatedAt: r.updatedAt,
                activity: 'Added',
                message: `${customerName} made a recharge of ₹${r.recharge_amount}.`
            };
        });

        // Combine all and sort descending
        const result = [...customerActivities, ...consultantActivities, ...consultationActivities, ...rechargeActivities]
            .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
            .slice(0, 5); // top 10 recent activities

        return { status: true, message: 'Recent activity fetched successfully', result };
    },

    async getActivityPerson({ requestUser, filters }) {
        if (!['Admin', 'Superadmin'].includes(requestUser?.role)) throw ApiResponseUtils.createApiError('Access denied', 403);
        const { type, id } = filters;
        AnalyticsValidator.validateGetActivityPersonType(type, id);
        const Model = type === 'customer' ? Customer : Consultant;
        const result = await Model.findById(id)
            .select('name display_name phone_number dial_code email status wallet_balance wallet_currency login_count createdAt')
            .lean();
        if (!result) throw ApiResponseUtils.createApiError('Person not found', 404);
        return { status: true, result };
    },

    async getCustomerRecentActivity({ filters }) {
        const { customerId } = filters;
        const { page, limit, offset } = AnalyticsValidator.getActivityPagination(filters);
        AnalyticsValidator.validateGetCustomerRecentActivityCustomerId(customerId);

        const rechargeFilter = customerId ? { customerId } : {};
        const consultationFilter = customerId ? { customerId } : {};
        const reportFilter = customerId ? { customerId } : {};
        const customerFilter = customerId ? { _id: new mongoose.Types.ObjectId(customerId), login_count: { $gt: 0 } } : { login_count: { $gt: 0 } };

        const [recharges, consultations, reports, customers, rechargeCount, consultationCount, reportCount, loginCount] = await Promise.all([
            Recharge.find(rechargeFilter)
                .sort({ createdAt: -1, _id: -1 })
                .limit(offset + limit)
                .populate('customerId', 'name phone_number email')
                .lean(),

            ConsultationHistory.find(consultationFilter)
                .sort({ createdAt: -1, _id: -1 })
                .limit(offset + limit)
                .populate('customerId', 'name phone_number email')
                .populate('consultantId', 'name phone_number email')
                .lean(),

            ReportPurchase.find(reportFilter)
                .sort({ createdAt: -1, _id: -1 })
                .limit(offset + limit)
                .populate('customerId', 'name phone_number email')
                .populate('reportId', 'title name')
                .lean(),

            getLoginRows(Customer, customerFilter, offset + limit),
            Recharge.countDocuments(rechargeFilter),
            ConsultationHistory.countDocuments(consultationFilter),
            ReportPurchase.countDocuments(reportFilter),
            Customer.countDocuments(customerFilter)
        ]);

        // -------------------- CUSTOMER LOGIN --------------------
        const formattedLogins = customers.map((item) => {
            const customerName = CommonUtils.getDisplayName(item.name, item.phone_number, item.email, 'Customer');

            let message = '';
            if (item.login_count === 1) message = `${customerName} has logged in for the first time.`;
            else if (item.login_count === 2) message = `${customerName} has logged in for the second time.`;
            else if (item.login_count > 2) message = `${customerName} has logged in.`;

            return {
                id: item._id,
                customerId: item._id,
                customerName,
                type: 'Login',
                status: 'Success',
                message,
                createdAt: item.last_login_time || item.createdAt
            };
        });

        // -------------------- RECHARGE --------------------
        const formattedRecharges = recharges.map((item) => {
            const customerName = CommonUtils.getDisplayName(item.customerId?.name, item.customerId?.phone_number, item.customerId?.email, 'Customer');

            let message = '';
            if (item.payment_status === 'Pending') message = `${customerName} has initiated a recharge of ₹${item.recharge_amount}.`;
            else if (item.payment_status === 'Success') message = `${customerName} has successfully completed the payment of ₹${item.recharge_amount}.`;
            else if (item.payment_status === 'Failed') message = `${customerName}'s recharge of ₹${item.recharge_amount} has failed.`;
            else if (item.payment_status === 'Cancelled') message = `${customerName} has cancelled the recharge of ₹${item.recharge_amount}.`;

            return {
                id: item._id,
                customerId: item.customerId?._id,
                customerName,
                type: 'Recharge',
                status: item.payment_status,
                message,
                createdAt: item.createdAt
            };
        });

        // -------------------- CONSULTATION --------------------
        const formattedConsultations = consultations.map((item) => {
            const customerName = CommonUtils.getDisplayName(item.customerId?.name, item.customerId?.phone_number, item.customerId?.email, 'Customer');
            const consultantName = CommonUtils.getDisplayName(item.consultantId?.name, item.consultantId?.phone_number, item.consultantId?.email, 'Consultant');

            let message = '';
            if (item.status === 'Initiated') message = `${customerName} has initiated a ${item.consultation_type} session with ${consultantName}.`;
            else if (item.status === 'Ongoing') message = `${customerName}'s ${item.consultation_type} session with ${consultantName} is currently ongoing.`;
            else if (item.status === 'Completed')
                message = `${customerName} has successfully completed the ${item.consultation_type} session with ${consultantName}.`;
            else if (item.status === 'Cancelled') message = `${customerName} has cancelled the ${item.consultation_type} session with ${consultantName}.`;
            else if (item.status === 'Rejected') message = `${consultantName} has rejected the ${item.consultation_type} session request of ${customerName}.`;
            else if (item.status === 'Missed') message = `${consultantName} has missed the ${item.consultation_type} session of ${customerName}.`;

            return {
                id: item._id,
                customerId: item.customerId?._id,
                consultantId: item.consultantId?._id,
                customerName,
                consultantName,
                type: 'Consultation',
                status: item.status,
                message,
                createdAt: item.createdAt
            };
        });

        // -------------------- REPORT PURCHASE --------------------
        const formattedReports = reports.map((item) => {
            const customerName = CommonUtils.getDisplayName(item.customerId?.name, item.customerId?.phone_number, item.customerId?.email, 'Customer');
            const reportName = item.reportId?.title || item.reportId?.name || 'report';

            let message = '';
            if (item.payment_status === 'Pending') message = `${customerName} has initiated the purchase of ${reportName} report for ₹${item.amount}.`;
            else if (item.payment_status === 'Success') message = `${customerName} has successfully purchased the ${reportName} report for ₹${item.amount}.`;
            else if (item.payment_status === 'Failed') message = `${customerName}'s payment of ₹${item.amount} for ${reportName} report has failed.`;
            else if (item.payment_status === 'Cancelled') message = `${customerName} has cancelled the purchase of ${reportName} report.`;

            return {
                id: item._id,
                customerId: item.customerId?._id,
                customerName,
                type: 'Report',
                status: item.payment_status,
                message,
                createdAt: item.createdAt
            };
        });

        const result = [...formattedRecharges, ...formattedConsultations, ...formattedReports, ...formattedLogins]
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt) || String(b.id).localeCompare(String(a.id)) || a.type.localeCompare(b.type))
            .slice(offset, offset + limit);

        return {
            status: true,
            message: 'Customer recent activity fetched successfully',
            result,
            pagination: {
                page,
                limit,
                total: rechargeCount + consultationCount + reportCount + loginCount,
                totalPages: Math.ceil((rechargeCount + consultationCount + reportCount + loginCount) / limit)
            }
        };
    },

    async getConsultantRecentActivity({ filters }) {
        const { consultantId } = filters;
        const { page, limit, offset } = AnalyticsValidator.getActivityPagination(filters);
        AnalyticsValidator.validateGetConsultantRecentActivityConsultantId(consultantId);

        const consultationFilter = consultantId ? { consultantId } : {};
        const consultantFilter = consultantId ? { _id: new mongoose.Types.ObjectId(consultantId), login_count: { $gt: 0 } } : { login_count: { $gt: 0 } };

        const [consultations, consultants, consultationCount, loginCount] = await Promise.all([
            ConsultationHistory.find(consultationFilter)
                .sort({ createdAt: -1, _id: -1 })
                .limit(offset + limit)
                .populate('customerId', 'name phone_number email')
                .populate('consultantId', 'name phone_number email')
                .lean(),

            getLoginRows(Consultant, consultantFilter, offset + limit),
            ConsultationHistory.countDocuments(consultationFilter),
            Consultant.countDocuments(consultantFilter)
        ]);

        // ---------------- CONSULTATION ACTIVITY ----------------
        const formattedConsultations = consultations.map((item) => {
            const customerName = CommonUtils.getDisplayName(item.customerId?.name, item.customerId?.phone_number, item.customerId?.email, 'Customer');
            const consultantName = CommonUtils.getDisplayName(item.consultantId?.name, item.consultantId?.phone_number, item.consultantId?.email, 'Consultant');

            let message = '';
            if (item.status === 'Initiated') message = `${customerName} has initiated a ${item.consultation_type} session with ${consultantName}.`;

            if (item.status === 'Ongoing') message = `${consultantName} is currently in an ongoing ${item.consultation_type} session with ${customerName}.`;

            if (item.status === 'Completed')
                message = `${consultantName} has successfully completed the ${item.consultation_type} session with ${customerName}.`;

            if (item.status === 'Cancelled') message = `${customerName} has cancelled the ${item.consultation_type} session with ${consultantName}.`;

            if (item.status === 'Rejected') message = `${consultantName} has rejected the ${item.consultation_type} session request of ${customerName}.`;

            if (item.status === 'Missed') message = `${consultantName} has missed the ${item.consultation_type} session of ${customerName}.`;

            return {
                id: item._id,
                customerId: item.customerId?._id,
                consultantId: item.consultantId?._id,
                customerName,
                consultantName,
                type: 'Consultation',
                status: item.status,
                message,
                createdAt: item.createdAt
            };
        });

        // ---------------- LOGIN ACTIVITY ----------------
        const formattedLogins = consultants.map((item) => {
            const consultantName = CommonUtils.getDisplayName(item.name, item.phone_number, item.email, 'Consultant');

            let message = '';
            if (item.login_count === 1) message = `${consultantName} has logged in for the first time.`;

            if (item.login_count > 1) message = `${consultantName} has logged in.`;

            return {
                id: item._id,
                consultantId: item._id,
                consultantName,
                type: 'Login',
                status: 'Success',
                message,
                createdAt: item.last_login_time || item.createdAt
            };
        });

        const result = [...formattedConsultations, ...formattedLogins]
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt) || String(b.id).localeCompare(String(a.id)) || a.type.localeCompare(b.type))
            .slice(offset, offset + limit);

        return {
            status: true,
            message: 'Consultant recent activity fetched successfully',
            result,
            pagination: { page, limit, total: consultationCount + loginCount, totalPages: Math.ceil((consultationCount + loginCount) / limit) }
        };
    },

    async getRechargeAnalytics({ filters }) {
        const { range = 'weekly' } = filters; // weekly, monthly, yearly

        let start, end, dateFormat;
        const today = moment().endOf('day');

        if (range === 'weekly') {
            start = moment().subtract(6, 'days').startOf('day');
            dateFormat = '%Y-%m-%d';
        } else if (range === 'monthly') {
            start = moment().startOf('month');
            dateFormat = '%Y-%m-%d';
        } else if (range === 'yearly') {
            start = moment().startOf('year');
            dateFormat = '%Y-%m';
        } else {
            throw ApiResponseUtils.createApiError('Invalid range parameter', 400);
        }

        // Aggregate recharge per day/month
        const data = await Recharge.aggregate([
            { $match: { payment_status: 'Success', createdAt: { $gte: start.toDate(), $lte: today.toDate() } } },
            { $group: { _id: { date: { $dateToString: { format: dateFormat, date: '$createdAt' } } }, total: { $sum: '$recharge_amount' } } },
            { $sort: { '_id.date': 1 } }
        ]);

        const formatted = [];
        const rangeUnits = range === 'weekly' ? 7 : range === 'monthly' ? today.date() : today.month() + 1;

        for (let i = 0; i < rangeUnits; i++) {
            let date;
            if (range === 'weekly' || range === 'monthly') date = start.clone().add(i, 'days').format('YYYY-MM-DD');
            else date = start.clone().add(i, 'months').format('YYYY-MM');

            const dayData = data.find((d) => d._id.date === date);
            formatted.push({ date, total: dayData ? dayData.total : 0 });
        }

        // Total recharge in this range
        const totalRecharge = formatted.reduce((acc, cur) => acc + cur.total, 0);

        return {
            status: true,
            message: `${range.charAt(0).toUpperCase() + range.slice(1)} recharge report fetched successfully`,
            result: { total_recharge: totalRecharge, breakdown: AdminListPaginationUtils.paginateAdminArray(formatted, filters).result },
            ...(AdminListPaginationUtils.paginateAdminArray(formatted, filters).pagination
                ? { pagination: AdminListPaginationUtils.paginateAdminArray(formatted, filters).pagination }
                : {})
        };
    },

    async getInstantConsultationAnalytics({ filters }) {
        const { range = 'weekly' } = filters; // weekly, monthly, yearly

        let start, end, dateFormat;
        const today = moment().endOf('day');

        if (range === 'weekly') {
            start = moment().subtract(6, 'days').startOf('day');
            dateFormat = '%Y-%m-%d';
        } else if (range === 'monthly') {
            start = moment().startOf('month');
            dateFormat = '%Y-%m-%d';
        } else if (range === 'yearly') {
            start = moment().startOf('year');
            dateFormat = '%Y-%m';
        } else {
            throw ApiResponseUtils.createApiError('Invalid range parameter', 400);
        }

        const data = await ConsultationHistory.aggregate([
            { $match: { start_time: { $gte: start.toDate(), $lte: today.toDate() }, status: 'Completed' } },
            {
                $group: {
                    _id: { date: { $dateToString: { format: dateFormat, date: '$start_time' } } },
                    total_consultations: { $sum: 1 },
                    chat: { $sum: { $cond: [{ $eq: ['$consultation_type', 'chat'] }, 1, 0] } },
                    voice_call: { $sum: { $cond: [{ $eq: ['$consultation_type', 'voice-call'] }, 1, 0] } },
                    video_call: { $sum: { $cond: [{ $eq: ['$consultation_type', 'video-call'] }, 1, 0] } },
                    total_revenue: { $sum: '$total_price' },
                    admin_share: { $sum: '$admin_share' },
                    consultant_share: { $sum: '$consultant_share' }
                }
            },
            { $sort: { '_id.date': 1 } }
        ]);

        // Fill missing dates/months
        const formatted = [];
        const units = range === 'weekly' ? 7 : range === 'monthly' ? today.date() : today.month() + 1;
        for (let i = 0; i < units; i++) {
            let date = range === 'yearly' ? start.clone().add(i, 'months').format('YYYY-MM') : start.clone().add(i, 'days').format('YYYY-MM-DD');
            const dayData = data.find((d) => d._id.date === date);
            formatted.push({
                date,
                total_consultations: dayData ? dayData.total_consultations : 0,
                chat: dayData ? dayData.chat : 0,
                voice_call: dayData ? dayData.voice_call : 0,
                video_call: dayData ? dayData.video_call : 0,
                total_revenue: dayData ? dayData.total_revenue : 0,
                admin_share: dayData ? dayData.admin_share : 0,
                consultant_share: dayData ? dayData.consultant_share : 0
            });
        }

        const totals = formatted.reduce(
            (acc, cur) => {
                acc.total_consultations += cur.total_consultations;
                acc.chat += cur.chat;
                acc.voice_call += cur.voice_call;
                acc.video_call += cur.video_call;
                acc.total_revenue += cur.total_revenue;
                acc.admin_share += cur.admin_share;
                acc.consultant_share += cur.consultant_share;
                return acc;
            },
            { total_consultations: 0, chat: 0, voice_call: 0, video_call: 0, total_revenue: 0, admin_share: 0, consultant_share: 0 }
        );

        return {
            status: true,
            message: `${range.charAt(0).toUpperCase() + range.slice(1)} consultation earnings fetched successfully`,
            result: { totals, breakdown: AdminListPaginationUtils.paginateAdminArray(formatted, filters).result },
            ...(AdminListPaginationUtils.paginateAdminArray(formatted, filters).pagination
                ? { pagination: AdminListPaginationUtils.paginateAdminArray(formatted, filters).pagination }
                : {})
        };
    }
};

export default AnalyticsService;
