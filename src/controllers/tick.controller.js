const crypto = require("crypto");
const decide = require("../services/decision.service");
const store = require("../store/memory.store");

const tick = (req, res) => {
    const actions = [];

    const availableTriggers = req.body.available_triggers || [];

    availableTriggers.forEach((triggerId) => {
        const trigger = store.trigger.get(triggerId);

        if (!trigger) return;

        const merchant = store.merchant.get(trigger.merchant_id);

        if (!merchant) return;

        const message = decide(triggerId);

        if (!message) return;

        actions.push({
            conversation_id: crypto.randomUUID(),
            merchant_id: trigger.merchant_id,
            customer_id: trigger.customer_id || null,
            trigger_id: trigger.id,
            template_name: message.template_name,
            template_params: [],
            body: message.body,
            cta: message.cta,
            send_as: message.send_as,
            suppression_key: message.suppression_key,
            rationale: message.rationale
        });
    });

    return res.status(200).json({
        actions
    });
};

module.exports = {
    tick
};