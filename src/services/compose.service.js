const store = require("../store/memory.store");

function getContext(scope, id) {
    if (!store[scope]) return null;

    return store[scope].get(id) || null;
}

function buildContext(input) {

    const context = {};

    context.category = getContext(
        "category",
        input.category_id
    );

    context.merchant = getContext(
        "merchant",
        input.merchant_id
    );

    context.customer = input.customer_id
        ? getContext("customer", input.customer_id)
        : null;

    context.trigger = input.trigger_id
        ? getContext("trigger", input.trigger_id)
        : null;

    return context;
}

module.exports = {
    buildContext
};