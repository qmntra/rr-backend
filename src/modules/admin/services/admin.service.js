import AdminListPaginationUtils from '../../../shared/utils/admin-list-pagination.js';
import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import { Admin } from '../../../shared/models/index.js';

import AdminValidator from '../validators/admin.validator.js';

const AdminService = {

    //! Admin
    async getAdmin({ requestUser, filters }) {
        if (requestUser?.role !== 'Superadmin') throw ApiResponseUtils.createApiError("You don't have access to see the user", 403);
        const pageData = await AdminListPaginationUtils.paginateAdminQuery(Admin.find({ is_super_admin: false }), filters);
        const { result } = pageData;
        return { status: true, message: 'Users fetched successfully.', result, ...(pageData.pagination ? { pagination: pageData.pagination } : {}) };
    },

    async createAdmin({ requestUser, payload }) {
        if (requestUser?.role !== 'Superadmin') throw ApiResponseUtils.createApiError("You don't have access to create user", 403);
        const { name, email, phone_number, password, permissions } = payload;
        const required_field = ['name', 'email', 'phone_number', 'password', 'permissions'];
        const missing_field = required_field.filter((field) => !payload[field]);
        AdminValidator.validateCreateAdminRequiredFields(missing_field);
        const existingUser = await Admin.findOne({ email: email.trim().toLowerCase() });
        if (existingUser) throw ApiResponseUtils.createApiError('User with this email already exists.', 409);
        const result = await new Admin({ name, phone_number, email, password, permissions }).save();
        return { status: true, message: 'User created successfully.', result };
    },

    async updateAdmin({ requestUser, filters, payload }) {
        if (requestUser?.role !== 'Superadmin') throw ApiResponseUtils.createApiError("You don't have access to update user", 403);
        const { userId } = filters;
        const { name, email, phone_number, password, permissions } = payload;
        const required_field = ['name', 'email', 'phone_number', 'permissions'];
        const missing_field = required_field.filter((field) => !payload[field]);
        AdminValidator.validateCreateAdminRequiredFields(missing_field);
        const user = await Admin.findById(userId);
        if (!user) throw ApiResponseUtils.createApiError('User not found.', 404);
        if (email && email.trim().toLowerCase() !== user.email) {
            const existingUser = await Admin.findOne({ email: email.trim().toLowerCase() });
            if (existingUser) throw ApiResponseUtils.createApiError('User with this email already exists.', 409);
        }
        user.name = name || user.name;
        user.email = email ? email.trim().toLowerCase() : user.email;
        user.phone_number = phone_number || user.phone_number;
        user.permissions = permissions || user.permissions;
        if (password) user.password = password;
        const result = await user.save();
        return { status: true, message: 'User updated successfully.', result };
    },

    async deleteAdmin({ filters }) {
        const { userId } = filters;
        AdminValidator.requireUserId(userId);
        const result = await Admin.findByIdAndDelete(userId);
        if (!result) throw ApiResponseUtils.createApiError('User not found', 404);
        return { status: true, message: 'User deleted successfully', result };
    }
};

export default AdminService;
