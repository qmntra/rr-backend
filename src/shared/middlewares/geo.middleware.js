

const geoMiddleware = () => {
    return (req, res, next) => {

        //* Country (Cloudflare)
        let countryCode = String(req.headers['cf-ipcountry'] || '')
            .trim()
            .toUpperCase();

        //* IP Extraction Logic
        let ip = req.headers['cf-connecting-ip'] || req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || req.ip || req.socket?.remoteAddress || '';
        ip = ip.split(',')[0].replace('::ffff:', '').trim();

        //*  Ignore private IP
        if (
            !ip ||
            ip === '::1' ||
            ip === 'localhost' ||
            ip.startsWith('127.') ||
            ip.startsWith('10.') ||
            ip.startsWith('192.168.') ||
            /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip)
        ) {
            ip = '';
        }

        let source = '';

        if (countryCode && countryCode !== 'XX' && countryCode !== 'ZZ') {
            source = 'cloudflare:cf-ipcountry';
        } else {
            countryCode = '';
            source = 'cloudflare-header-missing';
        }

        //* Currency (business rule)
        const currency = countryCode === 'IN' ? 'INR' : 'USD';

        //* Real currency (mapping)
        let realCurrency = 'USD';

        if (countryCode === 'IN') realCurrency = 'INR';
        else if (countryCode === 'US') realCurrency = 'USD';
        else if (countryCode === 'AE') realCurrency = 'AED';
        else if (countryCode === 'GB') realCurrency = 'GBP';
        else if (countryCode === 'CA') realCurrency = 'CAD';
        else if (countryCode === 'AU') realCurrency = 'AUD';

        //* Attach geo context to request
        req.geoContext = { ip, countryCode, currency, realCurrency, source };

        next();
    };
};

export default geoMiddleware;
