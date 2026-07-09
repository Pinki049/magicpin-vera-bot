const store = require("../store/memory.store");

const context = (req, res) => {
    const {
        scope,
        context_id,
        version,
        payload
    } = req.body;

    const validScopes = ["category", "merchant", "customer", "trigger"];

    // 1. Validate Scope
    if (!validScopes.includes(scope)) {
        return res.status(400).json({
            accepted: false,
            reason: "invalid_scope",
            details: `Scope must be one of: ${validScopes.join(", ")}`
        });
    }

    const versionKey = `${scope}_${context_id}`;
    const currentVersion = store.versions.get(versionKey);

    // 2. Handle Versioning
    if (currentVersion !== undefined) {
        // Lower version = HTTP 409 Conflict
        if (version < currentVersion) {
            return res.status(409).json({
                accepted: false,
                reason: "stale_version",
                current_version: currentVersion
            });
        }
        
        // Same version = Idempotent (Accept, no changes)
        if (version === currentVersion) {
            return res.status(200).json({
                accepted: true,
                ack_id: `ack_${Date.now()}`,
                stored_at: new Date().toISOString()
            });
        }
    }

    // 3. Higher version or new context = Replace/Store
    store[scope].set(context_id, payload);
    store.versions.set(versionKey, version);

    // 4. Return Success
    return res.status(200).json({
        accepted: true,
        ack_id: `ack_${Date.now()}`,
        stored_at: new Date().toISOString()
    });
};

module.exports = {
    context
};