

var sourceDB = db.getSiblingDB('revivereadings');
var backupDB = db.getSiblingDB('revivereadings-development');

var matched = 0;
var mismatched = 0;
var totalDocuments = 0;

function normalize(value) {
    if (Array.isArray(value)) {
        return value.map(normalize);
    }

    if (value !== null && typeof value === 'object' && value.constructor === Object) {
        return Object.fromEntries(
            Object.keys(value)
                .sort()
                .map((key) => [key, normalize(value[key])])
        );
    }

    return value;
}

function isEqual(a, b) {
    return EJSON.stringify(normalize(a), null, 0, { relaxed: false }) === EJSON.stringify(normalize(b), null, 0, { relaxed: false });
}

print('\n========== FULL BACKUP VERIFICATION ==========');

var sourceCollections = sourceDB.getCollectionInfos().sort((a, b) => a.name.localeCompare(b.name));

var backupCollections = backupDB.getCollectionInfos().sort((a, b) => a.name.localeCompare(b.name));

var sourceNames = sourceCollections.map((c) => c.name);
var backupNames = backupCollections.map((c) => c.name);

if (!isEqual(sourceNames, backupNames)) {
    print('WARNING: Collection names differ!');
    print('Source:', sourceNames);
    print('Backup:', backupNames);
    mismatched++;
}

for (const info of sourceCollections) {
    const name = info.name;
    const backupInfo = backupCollections.find((c) => c.name === name);

    if (!backupInfo) {
        print(`MISSING COLLECTION: ${name}`);
        mismatched++;
        continue;
    }

    const issues = [];

    if (info.type !== backupInfo.type) {
        issues.push('Collection type mismatch');
    }

    if (!isEqual(info.options || {}, backupInfo.options || {})) {
        issues.push('Collection options mismatch');
    }

    if (info.type !== 'view' && backupInfo.type !== 'view') {
        const sourceCol = sourceDB.getCollection(name);
        const backupCol = backupDB.getCollection(name);

        const sourceCount = sourceCol.countDocuments({});
        const backupCount = backupCol.countDocuments({});

        totalDocuments += sourceCount;

        if (sourceCount !== backupCount) {
            issues.push(`Document count: ${sourceCount} vs ${backupCount}`);
        }

        const sourceDocs = sourceCol.find({}).sort({ _id: 1 }).toArray();

        const backupDocs = backupCol.find({}).sort({ _id: 1 }).toArray();

        if (sourceDocs.length !== backupDocs.length) {
            issues.push('Document array length mismatch');
        } else {
            for (let i = 0; i < sourceDocs.length; i++) {
                if (!isEqual(sourceDocs[i], backupDocs[i])) {
                    issues.push(`Document content mismatch at index ${i}`);
                    break;
                }
            }
        }

        const sourceIndexes = sourceCol
            .getIndexes()
            .map(({ v, ns, ...index }) => index)
            .sort((a, b) => a.name.localeCompare(b.name));

        const backupIndexes = backupCol
            .getIndexes()
            .map(({ v, ns, ...index }) => index)
            .sort((a, b) => a.name.localeCompare(b.name));

        if (!isEqual(sourceIndexes, backupIndexes)) {
            issues.push('Index definitions mismatch');
        }
    }

    if (issues.length === 0) {
        matched++;
        print(`MATCH: ${name}`);
    } else {
        mismatched++;
        print(`MISMATCH: ${name}`);
        issues.forEach((issue) => print(`  - ${issue}`));
    }
}

print('\n========== FINAL RESULT ==========');
print(`Total source collections: ${sourceCollections.length}`);
print(`Total backup collections: ${backupCollections.length}`);
print(`Total source documents checked: ${totalDocuments}`);
print(`Matched collections: ${matched}`);
print(`Mismatched checks: ${mismatched}`);

if (mismatched === 0) {
    print('\nSUCCESS: All checked documents, indexes and metadata match!');
} else {
    print('\nWARNING: Backup differences detected!');
}
