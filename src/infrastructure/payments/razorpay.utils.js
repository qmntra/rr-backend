

const getPaymentMethodDetails = (paymentDetails = {}) => {
    const method = String(paymentDetails?.method || '').toLowerCase();

    switch (method) {
        case 'upi':
            return {
                payment_method: 'UPI',
                payment_method_detail: paymentDetails?.vpa || '',
                payment_method_detail_with_name: paymentDetails?.vpa ? `VPA: ${paymentDetails.vpa}` : 'UPI'
            };
        case 'wallet':
            return {
                payment_method: 'Wallet',
                payment_method_detail: paymentDetails?.wallet || '',
                payment_method_detail_with_name: paymentDetails?.wallet ? `Wallet: ${paymentDetails.wallet}` : 'Wallet'
            };
        case 'netbanking':
            return {
                payment_method: 'Net-Banking',
                payment_method_detail: paymentDetails?.bank || '',
                payment_method_detail_with_name: paymentDetails?.bank ? `Bank: ${paymentDetails.bank}` : 'Net-Banking'
            };
        case 'card': {
            const network = paymentDetails?.card?.network || '';
            const last4 = paymentDetails?.card?.last4 || '';
            const detail = [network, last4 ? `********${last4}` : ''].filter(Boolean).join(' ');

            return { payment_method: 'Card', payment_method_detail: detail || 'Card', payment_method_detail_with_name: detail ? `Card: ${detail}` : 'Card' };
        }
        case 'paylater':
            return {
                payment_method: 'Pay-Later',
                payment_method_detail: paymentDetails?.wallet || '',
                payment_method_detail_with_name: paymentDetails?.wallet ? `Pay-Later: ${paymentDetails.wallet}` : 'Pay-Later'
            };
        default:
            return {
                payment_method: paymentDetails?.method || 'Unknown',
                payment_method_detail: paymentDetails?.method || '',
                payment_method_detail_with_name: paymentDetails?.method || 'Unknown'
            };
    }
};

const setPaymentMethod = (document, paymentDetails) => {
    const methodDetails = getPaymentMethodDetails(paymentDetails);

    document.payment_method = methodDetails.payment_method;
    document.payment_method_detail = methodDetails.payment_method_detail;
    document.payment_method_detail_with_name = methodDetails.payment_method_detail_with_name;

    return document;
};

const RazorpayUtils = { getPaymentMethodDetails, setPaymentMethod };

export default RazorpayUtils;
