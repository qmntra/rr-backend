import { Consultant, ConsultantWallet, Customer, CustomerWallet, ConsultationHistory, Recharge } from '../../../shared/models/index.js';

const SystemService = {

    //! Admin
    async fullSystemReset() {
        await Customer.updateMany({}, { $set: { wallet_balance: 0 } });
        await Consultant.updateMany({}, { $set: { wallet_balance: 0, chat_price: 1, voice_call_price: 1, video_call_price: 1, live_streaming_price: 1 } });
        await CustomerWallet.deleteMany({});
        await ConsultantWallet.deleteMany({});
        await ConsultationHistory.deleteMany({});
        await Recharge.deleteMany({});
        return { success: true, message: 'System reset complete: wallets zeroed, prices updated, and all wallet/history collections wiped.' };
    }
};

export default SystemService;
