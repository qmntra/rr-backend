import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import SkillService from '../services/skill.service.js';

const skillController = {

    //! Public
    async getSkills(req, res) {
        try {
            const outcome = await SkillService.getSkills({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Admin
    async createSkill(req, res) {
        try {
            const outcome = await SkillService.createSkill({ payload: req.body });
            return ApiResponseUtils.sendResult(res, 201, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async updateSkill(req, res) {
        try {
            const outcome = await SkillService.updateSkill({ filters: req.query, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async deleteSkill(req, res) {
        try {
            const outcome = await SkillService.deleteSkill({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async changeSkillStatus(req, res) {
        try {
            const outcome = await SkillService.changeSkillStatus({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default skillController;
