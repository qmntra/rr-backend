import mongoose from 'mongoose';

import { ANONYMOUS_CUSTOMER_NAME } from '../../../shared/constants/customer.constants.js';

const Schema = mongoose.Schema;

const customerSchema = new Schema(
    {
        role: { type: String, default: 'Customer', trim: true, lowercase: true },
        name: { type: String, trim: true, lowercase: true, default: ANONYMOUS_CUSTOMER_NAME },
        image: { type: String, trim: true },
        email: { type: String, trim: true, lowercase: true },
        phone_number: { type: String, trim: true },
        dial_code: { type: String, trim: true },
        about: { type: String, trim: true },
        gender: { type: String, trim: true, lowercase: true },
        date_of_birth: { type: Date },
        time_of_birth: { type: String, trim: true },
        place_of_birth: { type: String, trim: true, lowercase: true },
        latitude: { type: String, trim: true },
        longitude: { type: String, trim: true },
        country: {
            code: { type: String, trim: true }, // in - This will always set from header provided by cloudflare (cf-ipcountry) at the time of onboarding and will not change later to maintain consistency. This is required to set wallet_currency based on country.
            name: { type: String, trim: true }, // India
            dial_country_code: { type: String, trim: true }, // in
            dial_code: { type: String, trim: true } // +91
        },

        free_consultation_minutes: { type: String, trim: true },

        web_fcm_token: { type: String },
        app_fcm_token: { type: String },

        wallet_balance: { type: Number, default: 0 },
        wallet_currency: { type: String, enum: ['INR', 'USD'], required: true }, //* wallet_currency === (country.code === 'in' ? 'INR' : 'USD')

        first_login_source: { type: String, enum: ['app', 'web'] },
        last_login_time: { type: Date },
        login_count: { type: Number, default: 0 }, // 0 --> Never logged in | 1 --> First time login |  2	--> Returning user |  3+ --> Old active user
        status: { type: Boolean, default: true }
    },
    { timestamps: true }
);

// customerSchema.index({ dial_code: 1, phone_number: 1 }, { unique: true });

customerSchema.index({ dial_code: 1, phone_number: 1 }, { unique: true, sparse: true });
customerSchema.index({ email: 1 }, { unique: true, sparse: true });

export default mongoose.model('Customer', customerSchema);
