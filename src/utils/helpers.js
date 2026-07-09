function safeNumber(value) {

    if (value === undefined || value === null)
        return 0;

    return Number(value);

}

function percentChange(oldValue, newValue) {

    if (!oldValue)
        return 0;

    return ((newValue - oldValue) / oldValue) * 100;

}

module.exports = {

    safeNumber,

    percentChange

};