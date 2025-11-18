function convertCdsFiltersToMongo(filters) {
    const mongoQuery = {};
    if (!filters || filters.length === 0) {
        return mongoQuery;
    }
    const stack = [];
    let currentQuery = mongoQuery;
    for (let i = 0; i < filters.length; i++) {
        const token = filters[i];
        if (token === 'and' || token === 'or') {
            const newQuery = {};
            const operator = token === 'and' ? '$and' : '$or';
            currentQuery[operator] = currentQuery[operator] || [];
            currentQuery[operator].push(newQuery);
            stack.push(currentQuery);
            currentQuery = newQuery;
        } else if (token === '(') {
            const newQuery = {};
            stack.push(currentQuery);
            currentQuery = newQuery;
        } else if (token === ')') {
            currentQuery = stack.pop();
        } else if (typeof token === 'object' && i + 2 < filters.length) {
            const [field, operator, value] = [filters[i], filters[i + 1], filters[i + 2]];
            i += 2;
            const fieldName = field.ref[0];
            const fieldValue = value.val;
            if (operator === '=') {
                currentQuery[fieldName] = fieldValue;
            } else if (operator === '!=') {
                currentQuery[fieldName] = {
                    $ne: fieldValue
                };
            } else if (operator === '>') {
                currentQuery[fieldName] = {
                    $gt: fieldValue
                };
            } else if (operator === '>=') {
                currentQuery[fieldName] = {
                    $gte: fieldValue
                };
            } else if (operator === '<') {
                currentQuery[fieldName] = {
                    $lt: fieldValue
                };
            } else if (operator === '<=') {
                currentQuery[fieldName] = {
                    $lte: fieldValue
                };
            }
        }
    }
    return mongoQuery;
}

module.exports = convertCdsFiltersToMongo;