import moment from 'moment';

import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import { Profile, MatchingProfile } from '../../../shared/models/index.js';

import ProfileValidator from '../validators/profile.validator.js';

const ProfileService = {

    //! Customer
    async getProfiles({ requestUser }) {
        const customerId = requestUser._id;
        const result = await Profile.find({ customerId });
        if (!result) return { status: false, message: 'Profiles not found.', result: [] };
        return { status: true, message: 'Profiles tched successfully.', result };
    },

    async getProfileDetail({ filters }) {
        const { profileId } = filters;
        ProfileValidator.requireProfileId(profileId);
        const result = await Profile.findById(profileId);
        if (!result) return { status: false, message: 'Profile not found.', result: {} };
        return { status: true, message: 'Profile tched successfully.', result };
    },

    async createProfile({ requestUser, payload }) {
        const customerId = requestUser._id;
        let { name, gender, date_of_birth, time_of_birth, place_of_birth, latitude, longitude } = payload;
        const required_field = ['name', 'gender', 'date_of_birth', 'time_of_birth', 'place_of_birth'];
        const missing_field = required_field.filter((field) => !payload[field]);
        ProfileValidator.validateCreateProfileRequiredFields(missing_field);
        if (date_of_birth) date_of_birth = moment.utc(date_of_birth, 'YYYY-MM-DDTHH:mm');
        const newProfile = new Profile({ customerId, name, gender, date_of_birth, time_of_birth, place_of_birth, latitude, longitude });
        const result = await newProfile.save();
        return { status: true, message: 'Profile created successfully.', result };
    },

    async updateProfile({ filters, payload }) {
        const { profileId } = filters;
        const { name, gender, date_of_birth, time_of_birth, place_of_birth, latitude, longitude } = payload;
        ProfileValidator.requireProfileId(profileId);
        const existingProfile = await Profile.findById(profileId);
        if (!existingProfile) throw ApiResponseUtils.createApiError('Profile not found.', 404);
        existingProfile.name = name || existingProfile.name;
        existingProfile.gender = gender || existingProfile.gender;
        existingProfile.date_of_birth = date_of_birth || existingProfile.date_of_birth;
        existingProfile.time_of_birth = time_of_birth || existingProfile.time_of_birth;
        existingProfile.place_of_birth = place_of_birth || existingProfile.place_of_birth;
        existingProfile.latitude = latitude || existingProfile.latitude;
        existingProfile.longitude = longitude || existingProfile.longitude;
        const result = await existingProfile.save();
        return { status: true, message: 'Profile updated successfully.', result };
    },

    async deleteProfile({ filters }) {
        const { profileId } = filters;
        ProfileValidator.requireProfileId(profileId);
        const result = await Profile.findByIdAndDelete(profileId);
        if (!result) throw ApiResponseUtils.createApiError('Profile not found.', 404);
        return { status: true, message: 'Profile deleted successfully.', result };
    },

    async getMatchingProfiles({ requestUser }) {
        const customerId = requestUser._id;
        const result = await MatchingProfile.find({ customerId });
        if (!result) return { status: false, message: 'Matching profiles not found.', result: [] };
        return { status: true, message: 'Matching profiles fetched successfully.', result };
    },

    async getMatchingProfileDetail({ filters }) {
        const { profileId } = filters;
        ProfileValidator.requireProfileId(profileId);
        const result = await MatchingProfile.findById(profileId);
        if (!result) return { status: false, message: 'Matching profile not found.', result: {} };
        return { status: true, message: 'Matching profile fetched successfully.', result };
    },

    async createMatchingProfile({ requestUser, payload }) {
        const customerId = requestUser._id;
        let {
            male_name,
            male_date_of_birth,
            male_time_of_birth,
            male_place_of_birth,
            male_latitude,
            male_longitude,
            female_name,
            female_date_of_birth,
            female_time_of_birth,
            female_place_of_birth,
            female_latitude,
            female_longitude
        } = payload;
        const required_field = [
            'male_name',
            'male_date_of_birth',
            'male_time_of_birth',
            'male_place_of_birth',
            'female_name',
            'female_date_of_birth',
            'female_time_of_birth',
            'female_place_of_birth'
        ];
        const missing_field = required_field.filter((field) => !payload[field]);
        ProfileValidator.validateCreateProfileRequiredFields(missing_field);
        if (male_date_of_birth) male_date_of_birth = moment.utc(male_date_of_birth, 'YYYY-MM-DDTHH:mm');
        if (female_date_of_birth) female_date_of_birth = moment.utc(female_date_of_birth, 'YYYY-MM-DDTHH:mm');
        const newMatchingProfile = new MatchingProfile({
            customerId,
            male_name,
            male_date_of_birth,
            male_time_of_birth,
            male_place_of_birth,
            male_latitude,
            male_longitude,
            female_name,
            female_date_of_birth,
            female_time_of_birth,
            female_place_of_birth,
            female_latitude,
            female_longitude
        });
        const result = await newMatchingProfile.save();
        return { status: true, message: 'Matching profile created successfully.', result };
    },

    async updateMatchingProfile({ filters, payload }) {
        const { profileId } = filters;
        const {
            male_name,
            male_date_of_birth,
            male_time_of_birth,
            male_place_of_birth,
            male_latitude,
            male_longitude,
            female_name,
            female_date_of_birth,
            female_time_of_birth,
            female_place_of_birth,
            female_latitude,
            female_longitude
        } = payload;
        ProfileValidator.requireProfileId(profileId);
        const existingProfile = await MatchingProfile.findById(profileId);
        if (!existingProfile) throw ApiResponseUtils.createApiError('Matching profile not found.', 404);
        existingProfile.male_name = male_name || existingProfile.male_name;
        existingProfile.male_date_of_birth = moment.utc(male_date_of_birth, 'YYYY-MM-DDTHH:mm') || existingProfile.male_date_of_birth;
        existingProfile.male_time_of_birth = male_time_of_birth || existingProfile.male_time_of_birth;
        existingProfile.male_place_of_birth = male_place_of_birth || existingProfile.male_place_of_birth;
        existingProfile.male_latitude = male_latitude || existingProfile.male_latitude;
        existingProfile.male_longitude = male_longitude || existingProfile.male_longitude;
        existingProfile.female_name = female_name || existingProfile.female_name;
        existingProfile.female_date_of_birth = moment.utc(female_date_of_birth, 'YYYY-MM-DDTHH:mm') || existingProfile.female_date_of_birth;
        existingProfile.female_time_of_birth = female_time_of_birth || existingProfile.female_time_of_birth;
        existingProfile.female_place_of_birth = female_place_of_birth || existingProfile.female_place_of_birth;
        existingProfile.female_latitude = female_latitude || existingProfile.female_latitude;
        existingProfile.female_longitude = female_longitude || existingProfile.female_longitude;
        const result = await existingProfile.save();
        return { status: true, message: 'Matching profile updated successfully.', result };
    },

    async deleteMatchingProfile({ filters }) {
        const { profileId } = filters;
        ProfileValidator.requireProfileId(profileId);
        const result = await MatchingProfile.findByIdAndDelete(profileId);
        if (!result) throw ApiResponseUtils.createApiError('Matching profile not found.', 404);
        return { status: true, message: 'Matching profile deleted successfully.', result };
    }
};

export default ProfileService;
