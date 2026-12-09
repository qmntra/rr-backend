import moment from 'moment';
import mongoose from 'mongoose';

import AdminListPaginationUtils from '../../../shared/utils/admin-list-pagination.js';

import { Consultant, ConsultantWallet } from '../../../shared/models/index.js';

import SalaryValidator from '../validators/salary.validator.js';

const SalaryService = {

    //! Admin
    async getPendingSalaryconsultants({ filters }) {
        const current_month_start = moment().startOf('month').toDate();
        const current_month_end = moment().endOf('month').toDate();
        const previous_month_start = moment().subtract(1, 'month').startOf('month').toDate();
        const previous_month_end = moment().subtract(1, 'month').endOf('month').toDate();

        const pageData = await AdminListPaginationUtils.paginateAdminAggregate(
            Consultant,
            [
                { $lookup: { from: 'consultantwallets', localField: '_id', foreignField: 'consultantId', as: 'wallet' } },

                {
                    $addFields: {

                        //* Current month salary txns
                        currentMonthSalary: {
                            $filter: {
                                input: '$wallet',
                                as: 'w',
                                cond: {
                                    $and: [
                                        { $eq: ['$$w.source', 'salary'] },
                                        { $gte: ['$$w.createdAt', current_month_start] },
                                        { $lte: ['$$w.createdAt', current_month_end] }
                                    ]
                                }
                            }
                        },

                        //* Current month earnings (credit)
                        currentMonthEarnings: {
                            $filter: {
                                input: '$wallet',
                                as: 'w',
                                cond: {
                                    $and: [
                                        { $in: ['$$w.source', ['instant-consultation', 'scheduled-consultation']] },
                                        { $eq: ['$$w.transaction_type', 'credit'] },
                                        { $gte: ['$$w.createdAt', current_month_start] },
                                        { $lte: ['$$w.createdAt', current_month_end] }
                                    ]
                                }
                            }
                        },

                        //* Last month's non-salary transactions
                        lastMonthNonSalaryTxns: {
                            $filter: {
                                input: '$wallet',
                                as: 'w',
                                cond: {
                                    $and: [
                                        { $ne: ['$$w.source', 'salary'] },
                                        { $gte: ['$$w.createdAt', previous_month_start] },
                                        { $lte: ['$$w.createdAt', previous_month_end] }
                                    ]
                                }
                            }
                        }
                    }
                },

                //* Calculate sums and extract last txn of last month (non-salary)
                {
                    $addFields: {
                        current_month_earning: { $sum: '$currentMonthEarnings.amount' },
                        last_month_salary: {
                            $arrayElemAt: [
                                {
                                    $reverseArray: {
                                        $sortArray: {
                                            input: '$lastMonthNonSalaryTxns',
                                            sortBy: { createdAt: 1 }
                                        }
                                    }
                                },
                                0
                            ]
                        }
                    }
                },

                //* Filter consultants whose salary not yet paid this month
                { $match: { 'currentMonthSalary.0': { $exists: false } } },
                {
                    $project: {
                        _id: 1,
                        name: 1,
                        email: 1,
                        wallet_balance: 1,
                        phone_number: 1,
                        bank_name: 1,
                        bank_account: 1,
                        account_type: 1,
                        ifsc_code: 1,
                        aadhar_card_number: 1,
                        pan_card_number: 1,
                        id_proof: 1,
                        current_month_earning: 1,
                        last_month_salary: '$last_month_salary.wallet_balance'
                    }
                }
            ],
            filters
        );
        const { result } = pageData;

        return {
            status: true,
            message: 'Pending salary consultants fetched successfully',
            result,
            ...(pageData.pagination ? { pagination: pageData.pagination } : {})
        };
    },

    async getSettledSalaryconsultants({ filters }) {
        const current_month_start = moment().startOf('month').toDate();
        const current_month_end = moment().endOf('month').toDate();

        const pageData = await AdminListPaginationUtils.paginateAdminAggregate(
            Consultant,
            [
                {
                    $lookup: { from: 'consultantwallets', localField: '_id', foreignField: 'consultantId', as: 'wallet' }
                },
                {
                    $addFields: {
                        currentMonthSalary: {
                            $filter: {
                                input: '$wallet',
                                as: 'w',
                                cond: {
                                    $and: [
                                        { $eq: ['$$w.source', 'salary'] },
                                        { $gte: ['$$w.createdAt', current_month_start] },
                                        { $lte: ['$$w.createdAt', current_month_end] }
                                    ]
                                }
                            }
                        }
                    }
                },
                {
                    $addFields: {
                        salary_paid: { $sum: '$currentMonthSalary.amount' }
                    }
                },
                {
                    $match: { 'currentMonthSalary.0': { $exists: true } } // Salary already paid this month
                },
                {
                    $project: {
                        _id: 1,
                        name: 1,
                        wallet_balance: 1,
                        salary_paid: 1,
                        bank_name: 1,
                        bank_account: 1,
                        account_type: 1,
                        ifsc_code: 1,
                        aadhar_card_number: 1,
                        pan_card_number: 1,
                        id_proof: 1
                    }
                }
            ],
            filters
        );
        const { result } = pageData;

        return {
            status: true,
            message: 'Settled salary consultants fetched successfully',
            result,
            ...(pageData.pagination ? { pagination: pageData.pagination } : {})
        };
    },

    async processLastMonthSalary({ payload }) {
        const { consultantIds = [], min_wallet_balance = 5 } = payload;
        SalaryValidator.validateProcessLastMonthSalaryConsultantIds(consultantIds);

        const last_month_start = moment().subtract(1, 'month').startOf('month').toDate();
        const last_month_end = moment().subtract(1, 'month').endOf('month').toDate();

        const current_month_start = moment().subtract(0, 'month').startOf('month').toDate();
        const current_month_end = moment().subtract(0, 'month').endOf('month').toDate();

        const result = [];
        for (const cid of consultantIds) {
            const consultantId = mongoose.Types.ObjectId.isValid(cid) ? mongoose.Types.ObjectId(cid) : null;
            if (!consultantId) {
                result.push({ consultantId: cid, status: 'skipped', reason: 'Invalid consultant ID' });
                continue;
            }

            //* Already deducted for last month
            const alreadyDone = await ConsultantWallet.findOne({
                consultantId,
                source: 'salary',
                createdAt: { $gte: current_month_start, $lte: current_month_end }
            }).lean();
            if (alreadyDone) {
                result.push({ consultantId: cid, status: 'skipped', reason: 'Salary already deducted' });
                continue;
            }

            //* Last transaction of last month
            const lastTxn = await ConsultantWallet.findOne({ consultantId, createdAt: { $gte: last_month_start, $lte: last_month_end } })
                .sort({ createdAt: -1 })
                .lean();
            if (!lastTxn) {
                result.push({ consultantId: cid, status: 'skipped', reason: 'No transactions found for last month' });
                continue;
            }

            const salaryAmount = lastTxn.wallet_balance || 0;
            if (salaryAmount <= 0) {
                result.push({ consultantId: cid, status: 'skipped', reason: 'Zero wallet balance last month' });
                continue;
            }

            const consultant = await Consultant.findById(consultantId).lean();
            if (!consultant) {
                result.push({ consultantId: cid, status: 'skipped', reason: 'Consultant not found' });
                continue;
            }

            if (consultant.wallet_balance < min_wallet_balance) {
                result.push({ consultantId: cid, status: 'skipped', reason: 'Wallet balance below minimum threshold', currentBalance: consultant.wallet_balance });
                continue;
            }
            if (consultant.wallet_balance < salaryAmount) {
                result.push({ consultantId: cid, status: 'skipped', reason: 'Insufficient wallet balance', currentBalance: consultant.wallet_balance, salaryAmount });
                continue;
            }

            // //! Deduct salary transactionally
            const session = await mongoose.startSession();
            try {
                session.startTransaction();

                const updated = await Consultant.findOneAndUpdate(
                    { _id: consultantId, wallet_balance: { $gte: salaryAmount } },
                    { $inc: { wallet_balance: -salaryAmount } },
                    { new: true, session }
                ).lean();

                if (!updated) {
                    await session.abortTransaction();
                    session.endSession();
                    result.push({ consultantId: cid, status: 'skipped', reason: 'Balance changed during process' });
                    continue;
                }

                await ConsultantWallet.create(
                    [
                        {
                            consultantId,
                            currency: consultant.wallet_currency || 'INR',
                            source: 'salary',
                            transaction_type: 'debit',
                            amount: salaryAmount,
                            wallet_balance: updated.wallet_balance,
                            wallet_reference: {}
                        }
                    ],
                    { session }
                );

                await session.commitTransaction();
                session.endSession();

                result.push({
                    consultantId: cid,
                    status: 'salary_deducted',
                    reason: 'Salary deducted successfully',
                    amount: salaryAmount,
                    newBalance: updated.wallet_balance
                });
            } catch (errTx) {
                await session.abortTransaction();
                session.endSession();
                result.push({ consultantId: cid, status: 'error', reason: errTx.message });
            }
        }

        return { status: true, message: 'Salary deduction process completed.', result };
    },

    async getSalaryDeductionReport({ filters }) {
        const { month, year, consultantId, page = 1, limit = 20 } = filters;

        const safePage = Math.max(parseInt(page, 10) || 1, 1);
        const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
        const skip = (safePage - 1) * safeLimit;

        const matchQuery = { source: 'salary', transaction_type: 'debit' };

        if (consultantId) {
            SalaryValidator.validateGetSalaryDeductionReportConsultantId(consultantId);
            matchQuery.consultantId = mongoose.Types.ObjectId(consultantId);
        }

        if (month || year) {
            const parsedYear = parseInt(year, 10);
            const parsedMonth = parseInt(month, 10);

            SalaryValidator.validateGetSalaryDeductionReportParsedYear(parsedYear);
            SalaryValidator.validateGetSalaryDeductionReportParsedMonth(parsedMonth);

            const from = moment({ year: parsedYear, month: parsedMonth - 1, day: 1 })
                .startOf('day')
                .toDate();
            const to = moment(from).endOf('month').toDate();
            matchQuery.createdAt = { $gte: from, $lte: to };
        }

        const report = await ConsultantWallet.aggregate([
            { $match: matchQuery },
            { $lookup: { from: 'consultants', localField: 'consultantId', foreignField: '_id', as: 'consultant' } },
            { $unwind: { path: '$consultant', preserveNullAndEmptyArrays: true } },
            {
                $addFields: {
                    salary_month: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }
                }
            },
            {
                $group: {
                    _id: { consultantId: '$consultantId', month: '$salary_month' },
                    consultant_name: { $first: '$consultant.name' },
                    consultant_email: { $first: '$consultant.email' },
                    consultant_phone: { $first: '$consultant.phone_number' },
                    total_salary_deducted: { $sum: '$amount' },
                    deduction_count: { $sum: 1 },
                    first_deduction_at: { $min: '$createdAt' },
                    last_deduction_at: { $max: '$createdAt' }
                }
            },
            {
                $project: {
                    _id: 0,
                    consultantId: '$_id.consultantId',
                    month: '$_id.month',
                    consultant_name: { $ifNull: ['$consultant_name', 'N/A'] },
                    consultant_email: { $ifNull: ['$consultant_email', null] },
                    consultant_phone: { $ifNull: ['$consultant_phone', null] },
                    total_salary_deducted: 1,
                    deduction_count: 1
                    // first_deduction_at: 1,
                    // last_deduction_at: 1
                }
            },
            ...(AdminListPaginationUtils.adminSearch(filters.search, ['consultant_name', 'consultant_email', 'consultant_phone', 'month'])
                ? [{ $match: AdminListPaginationUtils.adminSearch(filters.search, ['consultant_name', 'consultant_email', 'consultant_phone', 'month']) }]
                : []),
            { $sort: { month: -1, total_salary_deducted: -1, consultantId: -1 } },
            {
                $facet: {
                    rows: [{ $skip: skip }, { $limit: safeLimit }],
                    totalRows: [{ $count: 'count' }],
                    summary: [
                        {
                            $group: {
                                _id: null,
                                grand_total_salary_deducted: { $sum: '$total_salary_deducted' },
                                total_consultant_month_records: { $sum: 1 },
                                total_deductions: { $sum: '$deduction_count' }
                            }
                        }
                    ]
                }
            }
        ]);

        const result = report[0] || {};
        const rows = result.rows || [];
        const totalRecords = result.totalRows?.[0]?.count || 0;
        const summary = result.summary?.[0] || { grand_total_salary_deducted: 0, total_consultant_month_records: 0, total_deductions: 0 };

        return {
            status: true,
            message: 'Salary deduction report fetched successfully',
            filters: { month: month || null, year: year || null, consultantId: consultantId || null },
            pagination: { page: safePage, limit: safeLimit, totalRecords, totalPages: Math.ceil(totalRecords / safeLimit) || 1 },
            summary,
            result: rows
        };
    }
};

export default SalaryService;
