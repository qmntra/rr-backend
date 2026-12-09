

const socketIOMiddleware = (io) => {
    return (req, res, next) => {

        //! Attach io to req
        req.io = io || null;
        next();
    };
};

export default socketIOMiddleware;
