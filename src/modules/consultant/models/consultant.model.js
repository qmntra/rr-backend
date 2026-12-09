import mongoose from 'mongoose';

const consultantSchema = new mongoose.Schema(
    {
        role: { type: String, default: 'Consultant', trim: true, lowercase: true },
        is_enquiry: { type: Boolean, default: false },
        name: { type: String, required: true, trim: true, lowercase: true, index: true },
        display_name: { type: String, trim: true },
        slug: { type: String, trim: true, lowercase: true, index: true, sparse: true, unique: true },
        meta_title: { type: String, trim: true },
        meta_description: { type: String, trim: true },
        heading_title: { type: String, trim: true },
        tagline: { type: String, trim: true },
        image: { type: String, trim: true },
        email: { type: String, trim: true, lowercase: true, unique: true, index: true },
        password: { type: String },
        phone_number: { type: Number, unique: true, index: true },
        profession: { type: String, trim: true, lowercase: true },
        purpose_of_enquiry: { type: String, enum: ['joining_revive_readings', 'partnership', 'other'], trim: true, lowercase: true },
        languages_known: { type: String, trim: true },
        about: { type: String, trim: true },
        language: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Language', index: true }],
        gender: { type: String, trim: true, lowercase: true },
        date_of_birth: { type: Date },
        time_of_birth: { type: String, trim: true },
        experience: { type: Number },
        celebrity: { type: Boolean, default: false },

        country: { type: String, trim: true, lowercase: true },
        state: { type: String, trim: true, lowercase: true },
        city: { type: String, trim: true, lowercase: true },
        address: { type: String, trim: true, lowercase: true },
        pincode: { type: Number },
        achievement_doc_one: { type: String, trim: true },
        achievement_doc_two: { type: String, trim: true },

        web_fcm_token: { type: String },
        app_fcm_token: { type: String },
        last_heartbeat: { type: Date, default: null },

        bank_name: { type: String, trim: true, lowercase: true },
        bank_account: { type: String, trim: true },
        account_type: { type: String, enum: ['Saving', 'Current'] },
        ifsc_code: { type: String, trim: true, uppercase: true },
        wallet_balance: { type: Number, default: 0 },
        wallet_currency: { type: String, enum: ['INR', 'USD'] },

        aadhar_card_number: { type: String, trim: true },
        pan_card_number: { type: String, trim: true, uppercase: true },
        id_proof: { type: String, trim: true },

        chat_status: { type: String, enum: ['online', 'offline', 'busy'] },
        voice_call_status: { type: String, enum: ['online', 'offline', 'busy'] },
        video_call_status: { type: String, enum: ['online', 'offline', 'busy'] },
        live_streaming_status: { type: String, enum: ['online', 'offline', 'busy'] },

        //! INR pricing (default for India users)
        chat_price: { type: Number }, // No need to add (inr) - We assumed this is in INR by default as this system is primarily for Indian users and in production
        voice_call_price: { type: Number },
        video_call_price: { type: Number },
        live_streaming_price: { type: Number },

        //! USD pricing (for international users)
        chat_price_usd: { type: Number },
        voice_call_price_usd: { type: Number },
        video_call_price_usd: { type: Number },
        live_streaming_price_usd: { type: Number },

        instant_consultation_commission: { type: Number, default: null },
        scheduled_consultation_commission: { type: Number, default: null },

        skill: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Skill', index: true }],
        remedies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Remedies', index: true }],
        expertise: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Expertise', index: true }],

        first_login_source: { type: String, enum: ['app', 'web'] },
        last_login_time: { type: Date },
        login_count: { type: Number, default: 0 }, // 0 --> Never logged in | 1 --> First time login |  2	--> Returning user |  3+ --> Old active user
        status: { type: Boolean, default: true }
    },
    { timestamps: true }
);

export default mongoose.model('Consultant', consultantSchema);
