import AdminListPaginationUtils from '../../../shared/utils/admin-list-pagination.js';
import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import { Skill } from '../../../shared/models/index.js';

import SkillValidator from '../validators/skill.validator.js';

const SkillService = {

    //! Public
    async getSkills({ filters }) {
        const pageData = await AdminListPaginationUtils.paginateAdminQuery(Skill.find(), filters);
        const { result } = pageData;
        return { status: true, message: 'Skill fetched successfully', result, ...(pageData.pagination ? { pagination: pageData.pagination } : {}) };
    },

    //! Admin
    async createSkill({ payload }) {
        const { title } = payload;
        const newSkill = new Skill({ title });
        const result = await newSkill.save();
        return { status: true, message: 'Skill created successfully', result };
    },

    async updateSkill({ filters, payload }) {
        const { skillId } = filters;
        const { title } = payload;
        SkillValidator.requireSkillId(skillId);
        const existingSkill = await Skill.findById(skillId);
        if (!existingSkill) throw ApiResponseUtils.createApiError('Skill not found', 404);
        existingSkill.title = title || existingSkill.title;
        const result = await existingSkill.save();
        return { status: true, message: 'Skill updated successfully', result };
    },

    async deleteSkill({ filters }) {
        const { skillId } = filters;
        SkillValidator.requireSkillId(skillId);
        const result = await Skill.findByIdAndDelete(skillId);
        if (!result) throw ApiResponseUtils.createApiError('Skill not found', 404);
        return { status: true, message: 'Skill deleted successfully', result };
    },

    async changeSkillStatus({ filters }) {
        const { skillId } = filters;
        SkillValidator.requireSkillId(skillId);
        const existingSkill = await Skill.findById(skillId);
        if (!existingSkill) throw ApiResponseUtils.createApiError('Skill not found', 404);
        existingSkill.status = !existingSkill.status;
        const result = await existingSkill.save();
        return { status: true, message: 'Skill status updated successfully', result };
    }
};

export default SkillService;
