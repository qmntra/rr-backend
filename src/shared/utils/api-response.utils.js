

// Preserve RR response contracts while keeping HTTP serialization in one place.
const responseDetails = new WeakMap();

function createApiError(message, statusCode, details = {}, status = false) {
    const error = Object.assign(new Error(message), { status_code: statusCode });
    responseDetails.set(error, { statusCode, body: { ...(status === null ? {} : { status }), message, ...details } });
    return error;
}

// A null status preserves legacy bodies without injecting a status field.
function sendResult(res, statusCode, body, status = true) {
    return res.status(statusCode).json(status === null ? body : { status, ...body });
}

function sendSuccess(res, statusCode, message, result, details = {}) {
    return sendResult(res, statusCode, { message, ...(arguments.length > 3 ? { result } : {}), ...details });
}

function sendError(res, statusCode, message, details = {}) {
    return sendResult(res, statusCode, { message, ...details }, false);
}

function sendControllerError(res, error, { statusCode = 500, details = {}, duplicate } = {}) {
    const response = responseDetails.get(error);
    if (response) return sendResult(res, response.statusCode, response.body, null);
    if (error.code === 11000 && duplicate) return sendError(res, duplicate.statusCode, duplicate.message);
    return sendError(res, statusCode, error.message, details);
}

export default { createApiError, sendResult, sendSuccess, sendError, sendControllerError };
