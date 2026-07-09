const metadata = (req, res) => {
    res.json({
        team_name: "Pinki",
        team_members: ["Pinki"],
        model: "Deterministic Rule Engine",
        approach:
            "Deterministic context-aware message composer using merchant, category, trigger and customer state.",
        contact_email: "pinki015nov@gmail.com",
        version: "1.0.0",
        submitted_at: new Date().toISOString()
    });
};

module.exports = { metadata };