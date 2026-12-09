import ApiResponseUtils from '../utils/api-response.utils.js';

import JwtService from '../services/jwt.service.js';

const authMiddleware = () => {
    return async (req, res, next) => {
        try {
            let authHeader = req.headers.authorization;
            if (!authHeader) return ApiResponseUtils.sendResult(res, 401, { status: false, message: 'No token provided' }, null);

            const token = authHeader.split(' ')[1];
            const decoded = await JwtService.verify(token);
            req.user = decoded;
            next();
        } catch (error) {
            if (error.name === 'JsonWebTokenError') {
                return ApiResponseUtils.sendResult(res, 401, { status: false, message: 'Authentication failed. Please log in again.' }, null); //* Invalid Token
            } else if (error.name === 'TokenExpiredError') {
                return ApiResponseUtils.sendResult(res, 401, { status: false, message: 'Your session has expired. Please log in again.' }, null);
            } else {
                return ApiResponseUtils.sendResult(
                    res,
                    401,
                    { status: false, message: 'Access denied. You do not have permission to perform this action.' },
                    null
                );
            }
        }
    };
};

export default authMiddleware;
