const store = require("../store/memory.store");

const startedAt = Date.now();

const health = (req, res) => {
    res.status(200).json({
        status: "ok",
        uptime_seconds: Math.floor((Date.now() - startedAt) / 1000),
        contexts_loaded: {
            category: store.category.size,
            merchant: store.merchant.size,
            customer: store.customer.size,
            trigger: store.trigger.size
        }
    });
};

module.exports = { health };