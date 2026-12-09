import fs from 'node:fs';

function removeFileIfExists(filePath) {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
}

export default { removeFileIfExists };
