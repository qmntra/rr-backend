import JwtService from '../services/jwt.service.js';

const optionalAuthMiddleware = () => {
    return async (req, res, next) => {
        try {
            const authHeader = req.headers.authorization;
            if (!authHeader || !authHeader.startsWith('Bearer ')) return next();

            const token = authHeader.split(' ')[1];
            if (!token) return next();

            const decoded = await JwtService.verify(token);
            req.user = decoded;
            next();
        } catch (error) {
            next();
        }
    };
};

export default optionalAuthMiddleware;
