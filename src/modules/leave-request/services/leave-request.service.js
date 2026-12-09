import moment from 'moment';

import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';
import ListPaginationUtils from '../../../shared/utils/list-pagination.js';

import { LeaveRequest } from '../../../shared/models/index.js';

import LeaveRequestValidator from '../validators/leave-request.validator.js';

const LeaveRequestService = {

    //! Consultant
    async getLeaveRequest({ requestUser, filters }) {
        const consultantId = requestUser._id;
        const pageData = await ListPaginationUtils.paginateQuery(LeaveRequest.find({ consultantId }), filters, { createdAt: -1, _id: -1 });
        const { result } = pageData;

        if (!pageData.pagination && !result.length) throw ApiResponseUtils.createApiError('No leave requests found.', 404);

        return { status: true, message: 'Leave requests fetched successfully', ...pageData };
    },

    async getPastLeaveRequest({ requestUser, filters }) {
        const id = requestUser._id;
        const today = moment.utc().startOf('day'); // Today at midnight UTC

        const pageData = await ListPaginationUtils.paginateQuery(
            LeaveRequest.find({ consultantId: id, end_date_time: { $lt: today } }).sort({ end_date_time: -1 }),
            filters,
            { end_date_time: -1, _id: -1 }
        );
        const { result } = pageData;

        return { status: true, message: 'Past leave requests fetched successfully', ...pageData };
    },

    async getAppliedLeaveRequest({ requestUser, filters }) {
        const id = requestUser._id;
        const today = moment.utc().startOf('day'); // Today at midnight UTC

        const pageData = await ListPaginationUtils.paginateQuery(
            LeaveRequest.find({ consultantId: id, end_date_time: { $gte: today } }).sort({ end_date_time: -1 }),
            filters,
            { end_date_time: -1, _id: -1 }
        );
        const { result } = pageData;

        return { status: true, message: 'Applied leave requests fetched successfully', ...pageData };
    },

    async createLeaveRequest({ requestUser, payload }) {
        const id = requestUser._id;

        const { leave_reason, start_date_time, end_date_time } = payload;
        const required_field = ['start_date_time', 'end_date_time'];
        const missing_field = required_field.filter((field) => !payload[field]);
        LeaveRequestValidator.validateCreateLeaveRequestRequiredFields(missing_field);

        const startDate = moment.utc(start_date_time);
        const endDate = moment.utc(end_date_time);

        const today = moment.utc().startOf('day'); // Today’s date at midnight UTC
        const tomorrow = moment.utc().add(1, 'days').startOf('day'); // Tomorrow’s date at midnight UTC

        //* Check if start date is in the future (not today or past)
        LeaveRequestValidator.validateCreateLeaveRequestStartDate(startDate, tomorrow, endDate, today);

        //* Check if end date is greater than start date
        LeaveRequestValidator.validateCreateLeaveRequestEndDate(endDate, startDate, today, tomorrow);

        //* Check if an Consultant has a pending request
        const pendingRequest = await LeaveRequest.findOne({ consultantId: id, status: 'Pending' });
        if (pendingRequest) throw ApiResponseUtils.createApiError('You already have a pending leave request.', 400);

        //* Check last accepted request and validate start_date_time
        const lastAcceptedRequest = await LeaveRequest.findOne({ consultantId: id, status: 'Accepted' }).sort({ createdAt: -1 });
        if (lastAcceptedRequest && moment(startDate).isSameOrBefore(lastAcceptedRequest.end_date_time))
            throw ApiResponseUtils.createApiError('Your leave start date must be after your last accepted leave end date.', 400);

        //* Generate leaveId
        const count = await LeaveRequest.countDocuments();
        const leaveId = `Leave-${moment.utc().format('YYYYMMDD')}-${String(count + 1).padStart(5, '0')}`;

        const result = await new LeaveRequest({ leaveId, consultantId: id, leave_reason, start_date_time: startDate, end_date_time: endDate }).save();

        return { status: true, message: 'Leave request created successfully', result };
    },

    async deleteLeaveRequest({ filters }) {
        const { leaverequestId } = filters;
        LeaveRequestValidator.requireLeaverequestId(leaverequestId);

        const result = await LeaveRequest.findByIdAndDelete(leaverequestId);
        if (!result) throw ApiResponseUtils.createApiError('Leave request not found.', 404);

        return { status: true, message: 'Leave request deleted successfully', result };
    }
};

export default LeaveRequestService;
