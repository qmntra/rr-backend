import bcrypt from 'bcrypt';

import { REFRESH_SECRET, OTP_DEBUG_ALLOWED, MSG91_SMS_ENABLED, MSG91_WHATSAPP_ENABLED, BREVO_EMAIL_ENABLED, TEST_PHONE_NUMBER } from '../../../config/env.config.js';

import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';
import CommonUtils from '../../../shared/utils/common.utils.js';
import DateUtils from '../../../shared/utils/date.utils.js';

import { Admin, Customer, Otp, Consultant, CustomerWallet } from '../../../shared/models/index.js';

import FirebaseNotificationService from '../../../infrastructure/firebase/firebase-notification.service.js';
import JwtService from '../../../shared/services/jwt.service.js';
import OTPService from './otp.service.js';

import AuthValidator from '../validators/auth.validator.js';

import PlatformSettingsCache from '../../../infrastructure/cache/platform-settings.cache.js';

function deriveCustomerCurrency(country = {}) {
    const code = String(country.code || '').toLowerCase();
    const dialCode = String(country.dial_code || '').replace(/\s+/g, '');
    const isIndianDialCode = dialCode === '91' || dialCode === '+91';
    const isIndianCountry = code === 'in';

    if (isIndianDialCode && isIndianCountry) return 'INR';
    return 'USD';
}

function deriveCustomerCurrencyFromEmail(country = {}) {
    const code = String(country.code || '').toLowerCase();
    return code === 'in' ? 'INR' : 'USD';
}

async function recordFirstLoginSource(model, user, source) {
    if (!source || user.first_login_source) return;

    // A conditional write lets only one login claim a previously unrecorded source.
    // Do not set it on the loaded document: a later save must not overwrite a winning write.
    await model.updateOne(
        { _id: user._id, first_login_source: { $in: [null, ''] } },
        { $set: { first_login_source: source } }
    );
}

const AuthService = {

    //! Admin
    async createSuperadmin({ payload }) {
        const { email, password } = payload;
        const required_field = ['email', 'password'];
        const missing_field = required_field.filter((field) => !payload[field]);
        AuthValidator.validateCreateSuperadminRequiredFields(missing_field);

        const existingAdmin = await Admin.findOne({ is_super_admin: true });
        if (existingAdmin) throw ApiResponseUtils.createApiError('Superadmin already exists.', 409);

        const hashedPassword = await bcrypt.hash(password, 10); //? Hashing password
        const newAdmin = new Admin({ email, password: hashedPassword, is_super_admin: true, name: 'Superadmin', role: 'Superadmin', permissions: null });
        const result = await newAdmin.save();
        return { status: true, message: 'Superadmin created successfully.', result };
    },

    async oneLogin({ payload }) {
        const { email, password } = payload;
        AuthValidator.validateOneLoginEmail(email, password);

        const oneUser = await Admin.findOne({ email: email.toLowerCase() });
        if (!oneUser) throw ApiResponseUtils.createApiError('Invalid email.', 401);

        if (oneUser.is_super_admin) {
            const isMatch = await bcrypt.compare(password, oneUser.password); //? Validating the password
            if (!isMatch) throw ApiResponseUtils.createApiError('Invalid password.', 401);
        } else {
            if (password !== oneUser.password) throw ApiResponseUtils.createApiError('Invalid password.', 401);
        }

        if (oneUser.is_blocked) throw ApiResponseUtils.createApiError('Your account is blocked. Please contact you immediate admin.', 403); //* Check - if blocked

        //* Generating JWT token for authentication
        let access_token = JwtService.sign({ _id: oneUser._id, role: oneUser.role, permissions: oneUser.permissions });
        let refresh_token = JwtService.sign({ _id: oneUser._id, role: oneUser.role }, '1y', REFRESH_SECRET);

        return {
            status: true,
            message: 'You are logged in successfully.',
            result: { access_token, refresh_token, role: oneUser.role, permissions: oneUser.permissions, name: oneUser.name }
        };
    },

    //! Customer
    async sendOTPToCustomer({ payload, geolocation }) {
        const { phone_number, country } = payload;
        const { app_fcm_token, web_fcm_token } = AuthValidator.extractFcmTokens(payload);
        const required_field = ['phone_number'];
        const missing_field = required_field.filter((field) => !payload[field]);
        AuthValidator.validateSendOTPToCustomerRequiredFields(missing_field);

        const geoCountry = AuthValidator.normalizeCountryFromGeo(geolocation);
        const normalizedCountry = AuthValidator.mergeCountryWithGeo({ geoCountry, fallbackCountry: AuthValidator.normalizeCountry(country) });
        const derivedCurrency = deriveCustomerCurrency(normalizedCountry);
        const dial_code = normalizedCountry?.dial_code;
        const dial_country_code = normalizedCountry?.dial_country_code;
        const country_code = normalizedCountry?.code;

        let customer = await Customer.findOne({ phone_number, dial_code });
        if (customer && customer.status === false)
            throw ApiResponseUtils.createApiError('This account has been deleted. Please try with another phone number.', 403);

        if (!customer) {
            customer = new Customer({ phone_number, dial_code, country: normalizedCountry, wallet_currency: derivedCurrency });
            await customer.save();
        }

        //* Backfill for older customer records where currency/country was not stored earlier.
        if (!customer.wallet_currency) {
            customer.wallet_currency = derivedCurrency;
            if (country_code) customer.country = normalizedCountry;
            await customer.save();
        } else if (country_code && !customer?.country?.code) {
            customer.country = normalizedCountry;
            await customer.save();
        } else if (dial_code && !customer.dial_code) {
            customer.dial_code = dial_code;
            await customer.save();
        } else if (dial_country_code && !customer.country.dial_country_code) {
            customer.country.dial_country_code = dial_country_code;
            customer.country.name = normalizedCountry?.name;
            await customer.save();
        }

        //* Optional token capture at OTP send time (non-mandatory)
        let tokenUpdated = false;
        if (app_fcm_token && app_fcm_token !== customer.app_fcm_token) {
            customer.app_fcm_token = app_fcm_token;
            tokenUpdated = true;
        }
        if (web_fcm_token && web_fcm_token !== customer.web_fcm_token) {
            customer.web_fcm_token = web_fcm_token;
            tokenUpdated = true;
        }
        if (tokenUpdated) await customer.save();

        //* LIMIT OTP: max 5 OTP in last 24 hours
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const otpCount = await Otp.countDocuments({ phone_number, dial_code, createdAt: { $gte: twentyFourHoursAgo } });

        const useWhatsapp = customer.wallet_currency === 'USD';
        const deliveryEnabled = useWhatsapp ? MSG91_WHATSAPP_ENABLED : MSG91_SMS_ENABLED;
        if (deliveryEnabled && CommonUtils.attachDialCodeToPhone({ phone_number, dial_code }) !== TEST_PHONE_NUMBER) {
            if (otpCount >= 5) throw ApiResponseUtils.createApiError('OTP limit exceeded. Try again after 24 hours.', 429);
        }

        //* Generate OTP with expiry
        const { otp, expiry } = OTPService.generateOtpWithExpiry({ phone_number, dial_code, length: 4, expiry_second: 600 });
        const otpRecord = new Otp({ phone_number, dial_code, otp, expiry });
        await otpRecord.save();

        if (!deliveryEnabled) {
            if (!OTP_DEBUG_ALLOWED) throw ApiResponseUtils.createApiError(`${useWhatsapp ? 'WhatsApp' : 'SMS'} OTP delivery is disabled.`, 503);
            return {
                status: true,
                message: `OTP(${otp}) has been sent to your number successfully`,
                result: { phone_number, dial_code, otp, expiry, currentTime: DateUtils.getCurrentISTDateTimeWithSecond() }
            };
        } else {
            if (useWhatsapp) {
                const sendWhatsappOTP = await OTPService.sendWhatsaapOTP({ phone_number, otp, dial_code });
                if (sendWhatsappOTP.status) return { status: true, message: `OTP has been sent to your WhatsApp successfully` };
                throw ApiResponseUtils.createApiError('Failed to send OTP on WhatsApp', 400, { result: sendWhatsappOTP.message }, false);
            }

            //* Send OTP to the phone number
            const sendOTP = await OTPService.sendOTP({ phone_number, otp, dial_code });
            if (sendOTP.status) return { status: true, message: `OTP has been sent to your number successfully` };
            else throw ApiResponseUtils.createApiError('Failed to sent OTP', 400);
        }
    },

    async verifyCustomerOtp({ payload, geolocation }) {
        const { phone_number, otp, country } = payload;
        const { app_fcm_token, web_fcm_token } = AuthValidator.extractFcmTokens(payload);
        const required_field = ['phone_number', 'otp', 'country'];
        const missing_field = required_field.filter((field) => !payload[field]);
        AuthValidator.validateVerifyCustomerOtpRequiredFields(missing_field);
        AuthValidator.validateLoginSource(payload.source);

        const geoCountry = AuthValidator.normalizeCountryFromGeo(geolocation);
        const normalizedCountry = AuthValidator.mergeCountryWithGeo({ geoCountry, fallbackCountry: AuthValidator.normalizeCountry(country) });
        const derivedCurrency = deriveCustomerCurrency(normalizedCountry);
        const dial_code = normalizedCountry?.dial_code;

        // const otpRecord = await Otp.findOne({ phone_number, otp });
        const otpRecord = await Otp.findOne({ phone_number, dial_code, otp }).sort({ createdAt: -1 });
        if (!otpRecord) throw ApiResponseUtils.createApiError('Invalid OTP', 400);

        //* Check if OTP is expired
        const currentTime = DateUtils.getCurrentISTDateTimeWithSecond();
        if (currentTime > otpRecord.expiry) throw ApiResponseUtils.createApiError('OTP has expired', 400);
        // await otpRecord.remove(); //! Remove the OTP record after successful verification

        const customer = await Customer.findOne({ phone_number, dial_code });
        if (!customer) throw ApiResponseUtils.createApiError('Customer not found', 404);

        //* Optional token capture at OTP verify time as safe fallback.
        if (app_fcm_token) customer.app_fcm_token = app_fcm_token;
        if (web_fcm_token) customer.web_fcm_token = web_fcm_token;

        //* Welcome bonus logic (credit only after OTP verification on first successful login)
        let welcomeBonusCreditDetails = null;
        const isFirstSuccessfulLogin = !customer.login_count || Number(customer.login_count) === 0;
        if (isFirstSuccessfulLogin) {
            const existingWelcomeBonusEntry = await CustomerWallet.findOne({ customerId: customer._id, source: 'welcome-bonus' });
            if (!existingWelcomeBonusEntry) {
                const { platformSettings } = PlatformSettingsCache.getCachedPlatformSettings();
                const customerCurrency = String(customer.wallet_currency || 'INR').toUpperCase();
                const configuredBonus =
                    customerCurrency === 'USD' ? Number(platformSettings?.welcome_bonus_amount_usd || 0) : Number(platformSettings?.welcome_bonus_amount || 0);

                if (platformSettings?.welcome_bonus_applicable === true && configuredBonus > 0) {
                    customer.wallet_balance = parseFloat(((Number(customer.wallet_balance) || 0) + configuredBonus).toFixed(2));
                    welcomeBonusCreditDetails = { amount: configuredBonus, currency: customerCurrency };
                }
            }
        }

        // customer.last_login_time = currentTime;
        customer.last_login_time = new Date();
        customer.login_count = (customer.login_count || 0) + 1;
        await customer.save();
        await recordFirstLoginSource(Customer, customer, payload.source);

        if (isFirstSuccessfulLogin && customer.email) {
            await OTPService.sendWelcomeEmail({ email: customer.email });
        }

        if (welcomeBonusCreditDetails) {
            const { amount, currency } = welcomeBonusCreditDetails;
            await CustomerWallet.create({
                customerId: customer._id,
                currency,
                source: 'welcome-bonus',
                transaction_type: 'credit',
                amount,
                wallet_balance: customer.wallet_balance,
                remarks: `Welcome bonus credited after OTP verification (${currency})`
            });

            const currencySymbol = currency === 'USD' ? '$' : '?';
            const notificationTitle = '? Welcome Bonus Credited ?';
            const notificationMessage = `${currencySymbol}${amount} has been added to your wallet as a welcome bonus.`;
            await FirebaseNotificationService.sendPushNotificationToUser(customer, { data: { title: notificationTitle, message: notificationMessage } });
        }

        //* Generate a JWT token for authentication
        const currency = customer.wallet_currency || 'INR';
        const access_token = JwtService.sign({ _id: customer._id, role: 'Customer', currency });
        const refresh_token = JwtService.sign({ _id: customer._id, role: 'Customer', currency }, '1y', REFRESH_SECRET);
        const verificationMessage = welcomeBonusCreditDetails ? 'OTP verified successfully. Welcome bonus credited.' : 'OTP verified successfully';

        return {
            status: true,
            message: verificationMessage,
            result: {
                access_token,
                refresh_token,
                role: 'Customer',
                name: customer.name,
                welcome_bonus: welcomeBonusCreditDetails,
                is_new_user: isFirstSuccessfulLogin
            }
        };
    },

    async sendEmailOTPToCustomer({ payload, geolocation }) {
        const { email, country } = payload;
        const { app_fcm_token, web_fcm_token } = AuthValidator.extractFcmTokens(payload);
        const normalizedEmail = String(email || '')
            .trim()
            .toLowerCase();

        AuthValidator.requireNormalizedEmail(normalizedEmail);

        const geoCountry = AuthValidator.normalizeCountryFromGeo(geolocation);
        const normalizedCountry = AuthValidator.mergeCountryWithGeo({ geoCountry, fallbackCountry: AuthValidator.normalizeCountry(country) });
        const derivedCurrency = deriveCustomerCurrencyFromEmail(normalizedCountry);

        let customer = await Customer.findOne({ email: normalizedEmail });
        if (customer && customer.status === false) throw ApiResponseUtils.createApiError('This account has been deleted. Please try with another email.', 403);

        if (!customer) {
            customer = new Customer({ email: normalizedEmail, country: normalizedCountry, wallet_currency: derivedCurrency });
            await customer.save();
        }

        //* Backfill for older customer records where currency/country was not stored earlier.
        if (!customer.wallet_currency) {
            customer.wallet_currency = derivedCurrency;
            if (normalizedCountry?.code) customer.country = normalizedCountry;
            await customer.save();
        } else if (normalizedCountry?.code && !customer?.country?.code) {
            customer.country = normalizedCountry;
            await customer.save();
        }

        //* Optional token capture at OTP send time (non-mandatory)
        let tokenUpdated = false;
        if (app_fcm_token && app_fcm_token !== customer.app_fcm_token) {
            customer.app_fcm_token = app_fcm_token;
            tokenUpdated = true;
        }
        if (web_fcm_token && web_fcm_token !== customer.web_fcm_token) {
            customer.web_fcm_token = web_fcm_token;
            tokenUpdated = true;
        }
        if (tokenUpdated) await customer.save();

        //* LIMIT OTP: max 5 OTP in last 24 hours
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const otpCount = await Otp.countDocuments({ email: normalizedEmail, createdAt: { $gte: twentyFourHoursAgo } });
        if (otpCount >= 5) throw ApiResponseUtils.createApiError('OTP limit exceeded. Try again after 24 hours.', 429);

        const { otp, expiry } = OTPService.generateOtpWithExpiry({ length: 4, expiry_second: 600 });
        const otpRecord = new Otp({ email: normalizedEmail, otp, expiry });
        await otpRecord.save();

        if (!BREVO_EMAIL_ENABLED) {
            if (!OTP_DEBUG_ALLOWED) throw ApiResponseUtils.createApiError('Email OTP delivery is disabled.', 503);
            return {
                status: true,
                message: `OTP(${otp}) has been sent to your email successfully`,
                result: { email: normalizedEmail, otp, expiry, currentTime: DateUtils.getCurrentISTDateTimeWithSecond() }
            };
        }

        const sendEmailOTP = await OTPService.sendEmailOTP({ email: normalizedEmail, otp });
        if (sendEmailOTP.status) return { status: true, message: 'OTP has been sent to your email successfully.' };

        throw ApiResponseUtils.createApiError('Failed to send OTP on email.', 400, { result: sendEmailOTP.message }, false);
    },

    async verifyCustomerEmailOtp({ payload, geolocation }) {
        const { email, otp, country } = payload;
        const { app_fcm_token, web_fcm_token } = AuthValidator.extractFcmTokens(payload);
        const normalizedEmail = String(email || '')
            .trim()
            .toLowerCase();

        AuthValidator.validateVerifyCustomerEmailOtpNormalizedEmail(normalizedEmail, otp);
        AuthValidator.validateLoginSource(payload.source);

        const geoCountry = AuthValidator.normalizeCountryFromGeo(geolocation);
        const normalizedCountry = AuthValidator.mergeCountryWithGeo({ geoCountry, fallbackCountry: AuthValidator.normalizeCountry(country) });
        const derivedCurrency = deriveCustomerCurrencyFromEmail(normalizedCountry);

        const otpRecord = await Otp.findOne({ email: normalizedEmail, otp }).sort({ createdAt: -1 });
        if (!otpRecord) throw ApiResponseUtils.createApiError('Invalid OTP', 400);

        const currentTime = DateUtils.getCurrentISTDateTimeWithSecond();
        if (currentTime > otpRecord.expiry) throw ApiResponseUtils.createApiError('OTP has expired', 400);

        const customer = await Customer.findOne({ email: normalizedEmail });
        if (!customer) throw ApiResponseUtils.createApiError('Customer not found', 404);

        if (!customer.wallet_currency) customer.wallet_currency = derivedCurrency;
        if (normalizedCountry?.code && !customer?.country?.code) customer.country = normalizedCountry;
        if (app_fcm_token) customer.app_fcm_token = app_fcm_token;
        if (web_fcm_token) customer.web_fcm_token = web_fcm_token;

        let welcomeBonusCreditDetails = null;
        const isFirstSuccessfulLogin = !customer.login_count || Number(customer.login_count) === 0;
        if (isFirstSuccessfulLogin) {
            const existingWelcomeBonusEntry = await CustomerWallet.findOne({ customerId: customer._id, source: 'welcome-bonus' });
            if (!existingWelcomeBonusEntry) {
                const { platformSettings } = PlatformSettingsCache.getCachedPlatformSettings();
                const customerCurrency = String(customer.wallet_currency || 'INR').toUpperCase();
                const configuredBonus =
                    customerCurrency === 'USD' ? Number(platformSettings?.welcome_bonus_amount_usd || 0) : Number(platformSettings?.welcome_bonus_amount || 0);

                if (platformSettings?.welcome_bonus_applicable === true && configuredBonus > 0) {
                    customer.wallet_balance = parseFloat(((Number(customer.wallet_balance) || 0) + configuredBonus).toFixed(2));
                    welcomeBonusCreditDetails = { amount: configuredBonus, currency: customerCurrency };
                }
            }
        }

        customer.last_login_time = new Date();
        customer.login_count = (customer.login_count || 0) + 1;
        await customer.save();
        await recordFirstLoginSource(Customer, customer, payload.source);

        if (isFirstSuccessfulLogin && customer.email) {
            await OTPService.sendWelcomeEmail({ email: customer.email });
        }

        if (welcomeBonusCreditDetails) {
            const { amount, currency } = welcomeBonusCreditDetails;
            await CustomerWallet.create({
                customerId: customer._id,
                currency,
                source: 'welcome-bonus',
                transaction_type: 'credit',
                amount,
                wallet_balance: customer.wallet_balance,
                remarks: `Welcome bonus credited after OTP verification (${currency})`
            });

            const currencySymbol = currency === 'USD' ? '$' : '?';
            const notificationTitle = '? Welcome Bonus Credited ?';
            const notificationMessage = `${currencySymbol}${amount} has been added to your wallet as a welcome bonus.`;
            await FirebaseNotificationService.sendPushNotificationToUser(customer, { data: { title: notificationTitle, message: notificationMessage } });
        }

        const currency = customer.wallet_currency || 'INR';
        const access_token = JwtService.sign({ _id: customer._id, role: 'Customer', currency });
        const refresh_token = JwtService.sign({ _id: customer._id, role: 'Customer', currency }, '1y', REFRESH_SECRET);
        const verificationMessage = welcomeBonusCreditDetails ? 'OTP verified successfully. Welcome bonus credited.' : 'OTP verified successfully';

        return {
            status: true,
            message: verificationMessage,
            result: {
                access_token,
                refresh_token,
                role: 'Customer',
                name: customer.name,
                welcome_bonus: welcomeBonusCreditDetails,
                is_new_user: isFirstSuccessfulLogin
            }
        };
    },

    //! Consultant
    async consultantLogin({ payload }) {
        const { email, password, type } = payload;
        AuthValidator.validateLoginSource(payload.source);
        // if (!type) return res.status(400).json({ status: false, message: 'Please provide type as web or app' });
        const required_field = ['email', 'password'];
        const missing_field = required_field.filter((field) => !payload[field]);
        AuthValidator.validateSendOTPToCustomerRequiredFields(missing_field);

        const consultant = await Consultant.findOne({ email: email.toLowerCase(), password });
        if (!consultant) throw ApiResponseUtils.createApiError('Invalid email or password', 401);

        //* Extra check for enquiry status
        if (consultant.is_enquiry === true)
            throw ApiResponseUtils.createApiError('Your profile is still under review. You will be able to login once approved.', 403);

        if (consultant.status === false)
            throw ApiResponseUtils.createApiError('Your account has been suspended. Please contact support to resolve this issue.', 403);

        //* Login Track
        const isFirstSuccessfulLogin = !consultant.login_count || Number(consultant.login_count) === 0;
        consultant.last_login_time = new Date();
        consultant.login_count = (consultant.login_count || 0) + 1;
        await consultant.save();
        await recordFirstLoginSource(Consultant, consultant, payload.source);

        // if (isFirstSuccessfulLogin && consultant.email) {
        //     await OTPService.sendWelcomeEmail({ email: consultant.email });
        // }

        // Generate a JWT token for authentication
        const currency = consultant.wallet_currency || 'INR';
        let access_token = JwtService.sign({ _id: consultant._id, role: 'Consultant', currency });
        let refresh_token = JwtService.sign({ _id: consultant._id, role: 'Consultant', currency }, '1y', REFRESH_SECRET);

        return {
            status: true,
            message: 'Login successfully',
            result: { access_token, refresh_token, role: 'Consultant', name: consultant?.name, userId: consultant?._id }
        };
    },

    //! Admin
    async oneMe({ requestUser }) {
        const { _id, role } = requestUser; // Getting id and role from the token (added by middleware).

        const oneUser = await Admin.findById(_id).select('-password');
        if (!oneUser) throw ApiResponseUtils.createApiError(`${role} not found.`, 404);

        return { status: true, message: `${role} details fetched successfully.`, result: { ...oneUser.toObject() } };
    },

    async changePassword({ requestUser, payload }) {
        const id = requestUser._id;
        const role = requestUser.role;

        const { password, confirm_password } = payload;
        AuthValidator.validateChangePasswordPassword(password, confirm_password);

        let UserModel;
        switch (role) {
            case 'Superadmin':
                UserModel = Admin;
                break;
            case 'Admin':
                UserModel = Admin;
                break;
            default:
                throw ApiResponseUtils.createApiError('Invalid role.', 400);
        }

        const user = await UserModel.findById(id);
        if (!user) throw ApiResponseUtils.createApiError(`${role} not found.`, 401);

        const hashedPassword = await bcrypt.hash(password, 10); //? Hashing password

        if (role == 'Superadmin') {
            user.password = hashedPassword;
        } else {
            user.password = password;
        }
        const result = await user.save();

        return { status: true, message: 'Password change successfully.', result };
    },

    //! Customer
    async getCustomerDetails({ requestUser }) {
        const { _id: customerId, role } = requestUser;

        const result = await Customer.findById(customerId).select('-password -__v');
        if (!result) throw ApiResponseUtils.createApiError('Customer not found', 404);

        return { status: true, message: 'Customer details fetched successfully', result };
    },

    //! Consultant
    async getConsultantDetails({ requestUser }) {
        const { _id: consultantId, role } = requestUser;

        const result = await Consultant.findById(consultantId).populate('skill').populate('language').populate('remedies').populate('expertise');
        if (!result) throw ApiResponseUtils.createApiError('Consultant not found', 404);

        return { status: true, message: 'Consultant details fetched successfully', result };
    }
};

export default AuthService;
