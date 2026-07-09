const compose = require("./compose");
const store = require("../store/memory.store");

function decide(triggerId) {
    const trigger = store.trigger.get(triggerId);

    if (!trigger) {
        return null;
    }

    const merchant = store.merchant.get(trigger.merchant_id);

    if (!merchant) {
        return null;
    }

    const category = store.category.get(merchant.category_slug);

    const customer = trigger.customer_id
        ? store.customer.get(trigger.customer_id)
        : null;

    return compose(
        category,
        merchant,
        trigger,
        customer
    );
}

module.exports = decide;