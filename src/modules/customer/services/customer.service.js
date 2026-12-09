import path, { dirname as getDirname } from 'path';
import { fileURLToPath } from 'url';

import moment from 'moment';

import FileUtils from '../../../shared/utils/file.utils.js';
import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';
import CommonUtils from '../../../shared/utils/common.utils.js';

import { Customer, Recharge } from '../../../shared/models/index.js';

import CustomerValidator from '../validators/customer.validator.js';

const __dirname = getDirname(fileURLToPath(import.meta.url));

const CustomerService = {
    async getAdminAudience({ filters }) {
        const search = String(filters?.q || '')
            .trim()
            .slice(0, 80);
        const searchRegex = search ? new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') : null;
        const searchDigits = search.replace(/\D/g, '');
        const { login, rechargeCount, amountMode = 'total', amount, wallet, region, status } = filters || {};
        const page = filters?.page === undefined ? null : Number(filters.page);
        const limit = filters?.limit === undefined ? 20 : Number(filters.limit);
        CustomerValidator.validateGetAdminAudiencePage(page);
        CustomerValidator.validateGetAdminAudienceFilters(filters, limit);
        const loginCount = login === 'more2' ? { $gt: 2 } : ['0', '1', '2'].includes(String(login)) ? Number(login) : null;
        const rechargeCountMatch =
            rechargeCount === 'more2'
                ? { $gt: 2 }
                : rechargeCount === 'more1'
                ? { $gt: 1 }
                : ['0', '1', '2'].includes(String(rechargeCount))
                ? Number(rechargeCount)
                : null;
        const walletExpr = (path, range) => {
            if (range === 'negative') return { $lt: [path, 0] };
            if (range === 'zero') return { $eq: [path, 0] };
            if (range === 'under10') return { $and: [{ $gte: [path, 0] }, { $lt: [path, 10] }] };
            if (range === 'over1000') return { $gt: [path, 1000] };
            if (['100', '500', '1000'].includes(String(range))) return { $and: [{ $gte: [path, 0] }, { $lte: [path, Number(range)] }] };
            return null;
        };
        const amountPath =
            amountMode === 'latest'
                ? '$recharge_stats.latest'
                : amountMode === 'any'
                ? amount === 'over1000'
                    ? '$recharge_stats.maximum'
                    : '$recharge_stats.minimum'
                : '$recharge_stats.total';
        const amountMatch =
            amount === 'zero'
                ? { $eq: [amountPath, 0] }
                : amount === 'over1000'
                ? { $gt: [amountPath, 1000] }
                : ['100', '200', '500', '1000'].includes(String(amount))
                ? { $and: [{ $gte: [amountPath, 0] }, { $lte: [amountPath, Number(amount)] }] }
                : null;
        CustomerValidator.validateGetAdminAudienceLogin(login, loginCount);
        CustomerValidator.validateGetAdminAudienceRechargeCount(rechargeCount, rechargeCountMatch);
        CustomerValidator.validateGetAdminAudienceAmountMode(amountMode);
        CustomerValidator.validateGetAdminAudienceAmount(amount, amountMatch);
        CustomerValidator.validateGetAdminAudienceWallet(wallet, walletExpr);
        CustomerValidator.validateGetAdminAudienceRegion(region);
        CustomerValidator.validateGetAdminAudienceStatus(status);
        const pipeline = [
            { $sort: { createdAt: -1, _id: -1 } },
            ...(searchRegex
                ? [
                      {
                          $match: {
                              $or: [
                                  { name: searchRegex },
                                  { email: searchRegex },
                                  { dial_code: searchRegex },
                                  { $expr: { $regexMatch: { input: { $toString: { $ifNull: ['$phone_number', ''] } }, regex: searchRegex } } },
                                  ...(searchDigits
                                      ? [
                                            {
                                                $expr: {
                                                    $regexMatch: {
                                                        input: {
                                                            $concat: [{ $ifNull: ['$dial_code', ''] }, { $toString: { $ifNull: ['$phone_number', ''] } }]
                                                        },
                                                        regex: searchDigits
                                                    }
                                                }
                                            }
                                        ]
                                      : [])
                              ]
                          }
                      }
                  ]
                : []),
            ...(loginCount !== null || wallet || region || status
                ? [
                      {
                          $match: {
                              ...(loginCount !== null ? { login_count: loginCount } : {}),
                              ...(region === 'INR'
                                  ? { 'country.code': /^in$/i }
                                  : region === 'USD'
                                  ? { 'country.code': { $exists: true, $not: /^in$/i } }
                                  : {}),
                              ...(status ? { status: status === 'active' } : {}),
                              ...(wallet ? { $expr: walletExpr('$wallet_balance', wallet) } : {})
                          }
                      }
                  ]
                : []),
            {
                $project: {
                    name: 1,
                    email: 1,
                    phone_number: 1,
                    dial_code: 1,
                    country: 1,
                    image: 1,
                    wallet_balance: 1,
                    wallet_currency: 1,
                    app_fcm_token: { $ifNull: ['$app_fcm_token', null] },
                    web_fcm_token: { $ifNull: ['$web_fcm_token', null] },
                    first_login_source: { $ifNull: ['$first_login_source', null] },
                    login_count: 1,
                    last_login_time: 1,
                    status: 1,
                    createdAt: 1
                }
            },
            {
                $lookup: {
                    from: Recharge.collection.name,
                    let: { customerId: '$_id' },
                    pipeline: [
                        { $match: { payment_status: 'Success', $expr: { $eq: ['$customerId', '$$customerId'] } } },
                        { $sort: { createdAt: -1, _id: -1 } },
                        {
                            $group: {
                                _id: null,
                                count: { $sum: 1 },
                                total: { $sum: '$recharge_amount' },
                                latest: { $first: '$recharge_amount' },
                                minimum: { $min: '$recharge_amount' },
                                maximum: { $max: '$recharge_amount' }
                            }
                        },
                        { $project: { _id: 0 } }
                    ],
                    as: 'recharge_stats'
                }
            },
            {
                $set: {
                    recharge_stats: { $ifNull: [{ $arrayElemAt: ['$recharge_stats', 0] }, { count: 0, total: 0, latest: null, minimum: null, maximum: null }] }
                }
            },
            ...(rechargeCountMatch !== null || amountMatch
                ? [
                      {
                          $match: {
                              ...(rechargeCountMatch !== null ? { 'recharge_stats.count': rechargeCountMatch } : {}),
                              ...(amountMatch
                                  ? { $expr: { $and: [...(amountMode !== 'total' ? [{ $gt: ['$recharge_stats.count', 0] }] : []), amountMatch] } }
                                  : {})
                          }
                      }
                  ]
                : [])
        ];
        let result;
        let pagination;
        if (page !== null) {
            const [paginated] = await Customer.aggregate([
                ...pipeline,
                {
                    $facet: {
                        data: [{ $skip: (page - 1) * limit }, { $limit: limit }],
                        total: [{ $count: 'count' }]
                    }
                }
            ]);
            const total = paginated?.total?.[0]?.count || 0;
            result = paginated?.data || [];
            pagination = { page, limit, total, totalPages: Math.ceil(total / limit) };
        } else {
            if (filters?.limit !== undefined && rechargeCountMatch === null && !amountMatch) {
                const rechargeLookupIndex = pipeline.findIndex((stage) => stage.$lookup?.as === 'recharge_stats');
                const limitedPipeline = [...pipeline.slice(0, rechargeLookupIndex), { $limit: limit }, ...pipeline.slice(rechargeLookupIndex)];
                result = await Customer.aggregate(limitedPipeline);
            } else {
                result = await Customer.aggregate(filters?.limit !== undefined ? [...pipeline, { $limit: limit }] : pipeline);
            }
        }

        return { status: true, message: 'Customer audience fetched successfully.', result, ...(pagination ? { pagination } : {}) };
    },

    //! Admin
    async getCustomers({ requestUser }) {
        const userRole = requestUser.role;

        let result;
        if (userRole == 'Superadmin') {
            result = await Customer.find().sort({ createdAt: -1 });
        } else {
            result = await Customer.find().select('-email -phone_number').sort({ createdAt: -1 });
        }

        return { status: true, message: 'Customer fetched successfully.', result };
    },

    async getCustomerDetails({ filters }) {
        const { customerId } = filters;
        const result = await Customer.findById(customerId);
        if (!result) throw ApiResponseUtils.createApiError('Customer not found', 404);
        return { status: true, message: 'Customer fetched successfully.', result };
    },

    async toggleCustomerStatus({ filters }) {
        const { customerId } = filters;
        CustomerValidator.requireCustomerId(customerId);

        const existingCustomer = await Customer.findById(customerId);
        if (!existingCustomer) throw ApiResponseUtils.createApiError('Customer not found', 404);

        existingCustomer.status = !existingCustomer.status;
        const result = await existingCustomer.save();
        const stateMessage = existingCustomer.status ? 'Customer has been activated.' : 'Customer has been blocked.';

        return { status: true, message: stateMessage, result };
    },

    //! Customer
    async getCustomerProfile({ requestUser }) {
        const id = requestUser._id; // Get the ID from the token (added by middleware)
        console.log('Customer ID', id);

        const result = await Customer.findById(id).select('-password');
        if (!result) throw ApiResponseUtils.createApiError('Customer not found', 404);

        return { status: true, message: 'Customer details fetched successfully', result };
    },

    async updateCustomerProfile({ requestUser, uploadedFiles, payload }) {
        const customerId = requestUser._id;
        const existingCustomer = await Customer.findById(customerId);
        if (!existingCustomer) throw ApiResponseUtils.createApiError('Customer not found', 404);

        // Todo: Handle file uploads
        const getFilePath = (field) => {
            if (uploadedFiles && uploadedFiles[field] && uploadedFiles[field][0]) {
                return `uploads/customer/${uploadedFiles[field][0].filename}`; //* Only get the relative path from the `uploads` folder forward
            }
            return '';
        };

        const newImagePath = getFilePath('image');
        if (newImagePath) {
            // delete old image if exists
            if (existingCustomer.image && existingCustomer.image !== newImagePath) {
                const oldImagePath = path.join(__dirname, `../../../${existingCustomer.image}`);
                FileUtils.removeFileIfExists(oldImagePath);
            }
            existingCustomer.image = newImagePath;
        }

        const incomingPhoneNumber = CommonUtils.sanitizeDigits(payload.phone_number);
        const incomingDialCode = CommonUtils.normalizeDialCode(payload.dial_code);
        const incomingCountryName = payload.country_name;
        const incomingDialCountryCode = CommonUtils.normalizeDialCode(payload.dial_country_code);

        if (incomingPhoneNumber) {
            const finalDialCode = incomingDialCode || String(existingCustomer.dial_code || '').trim();
            if (!finalDialCode) throw ApiResponseUtils.createApiError('dial_code is required with phone number.', 400);

            const duplicatePhone = await Customer.findOne({
                _id: { $ne: existingCustomer._id },
                dial_code: finalDialCode,
                phone_number: incomingPhoneNumber
            }).select('_id');
            if (duplicatePhone) throw ApiResponseUtils.createApiError('This dial_code and phone_number combination already exists.', 409);

            existingCustomer.phone_number = incomingPhoneNumber;
            existingCustomer.dial_code = finalDialCode;
            if (!existingCustomer.country || typeof existingCustomer.country !== 'object') existingCustomer.country = {};
            if (finalDialCode) existingCustomer.country.dial_code = finalDialCode;
            if (incomingDialCountryCode) existingCustomer.country.dial_country_code = incomingDialCountryCode;
            if (incomingCountryName) existingCustomer.country.name = incomingCountryName;
        }

        for (let key in payload) {
            if (key === 'first_login_source') continue;
            if (payload[key] !== undefined && payload[key] !== '') {
                if (key === 'wallet_currency' || key === 'country' || key === 'phone_number' || key === 'dial_code') continue; //* Fixed at onboarding based on country code
                if (key === 'email') existingCustomer.email = payload.email.toLowerCase();
                if (key === 'date_of_birth') existingCustomer.date_of_birth = moment.utc(payload.date_of_birth, 'YYYY-MM-DDTHH:mm');
                else existingCustomer[key] = payload[key];
            }
        }

        const result = await existingCustomer.save();
        return { status: true, message: 'Customer updated successfully', result };
    },

    async updateFCMToken({ requestUser, payload }) {
        const customerId = requestUser._id;
        const existingCustomer = await Customer.findById(customerId);
        if (!existingCustomer) throw ApiResponseUtils.createApiError('Customer not found', 404);

        const { type, token } = payload;

        if (type === 'Web') {
            existingCustomer.web_fcm_token = token;
        } else {
            existingCustomer.app_fcm_token = token;
        }

        const result = await existingCustomer.save();
        return { status: true, message: 'FCM Token Updated successfully', result };
    }
};

export default CustomerService;
