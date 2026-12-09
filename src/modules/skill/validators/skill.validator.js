import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function requireSkillId(skillId) {
    if (!skillId) throw ApiResponseUtils.createApiError('Skill ID is required', 400);
}

export default { requireSkillId };
