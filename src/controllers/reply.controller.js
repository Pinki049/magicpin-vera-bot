const store = require("../store/memory.store");
//const { buildContext } = require("../engine/contextBuilder");
const autoReplyStreaks = new Map(); // conversation_id -> consecutive auto-reply count

/**
 * Deterministic Reply Controller for Magicpin Vera
 * Handles merchant/customer responses without AI calls.
 */
const reply = (req, res) => {
    const {
        conversation_id,
        merchant_id,
        customer_id,
        from_role,
        message,
        turn_number
    } = req.body;

    // 1. Update Conversation State in Memory Store
    if (!store.conversations.has(conversation_id)) {
        store.conversations.set(conversation_id, []);
    }
    const history = store.conversations.get(conversation_id);
    history.push({
        role: from_role,
        content: message,
        turn: turn_number,
        timestamp: new Date().toISOString()
    });

    // 2. Build Context for Personalization
  const merchant = store.merchant.get(merchant_id);

const customer = customer_id
    ? store.customer.get(customer_id)
    : null;

const owner =
    merchant?.identity?.owner_first_name || "Owner";

const bizName =
    merchant?.identity?.name || "your business";

const city =
    merchant?.identity?.city || "your city";
    
    const msgLower = message.toLowerCase();

    // 3. Deterministic State Machine for Actions
    let response = {
        action: "send",
        rationale: ""
    };

    if (!msgLower.includes("automated assistant") && 
        !msgLower.includes("thank you for contacting") && 
        !msgLower.includes("will respond shortly") &&
        !msgLower.includes("busy right now")) {
        autoReplyStreaks.delete(conversation_id);
    }

    // A. Handle Opt-out / Hostility
    if (
        msgLower.includes("stop") || 
        msgLower.includes("not interested") || 
        msgLower.includes("unsubscribe") || 
        msgLower.includes("spam") ||
        msgLower.includes("useless")
    ) {
        response.action = "end";
        response.rationale = "Merchant/Customer expressed explicit opt-out or negative intent.";
    } 
    // B. Handle Auto-replies (Heuristic)
   else if (
        msgLower.includes("automated assistant") || 
        msgLower.includes("thank you for contacting") || 
        msgLower.includes("will respond shortly") ||
        msgLower.includes("busy right now")
    ) {
        const streak = (autoReplyStreaks.get(conversation_id) || 0) + 1;
        autoReplyStreaks.set(conversation_id, streak);

        if (streak === 1) {
            response.action = "wait";
            response.wait_seconds = 14400; // 4 hours
            response.rationale = "Detected canned business auto-reply. Backing off to avoid turn pollution.";
        } else {
            response.action = "end";
            response.rationale = "Repeated auto-reply detected (2nd consecutive canned response). Ending conversation to avoid wasting turns.";
        }
    }
    // C. Handle Commitment / Affirmation
    else if (
        msgLower.includes("yes") || 
        msgLower.includes("ok") || 
        msgLower.includes("confirm") || 
        msgLower.includes("do it") || 
        msgLower.includes("go ahead") ||
        msgLower.includes("sure")
    ) {
        response.body = `Perfect, ${owner}. I am finalizing the draft for ${bizName} now. It usually takes 2 minutes to sync with Google. Should I send you the confirmation link once it's ready?`;
        response.cta = "Reply YES";
        response.rationale = "Affirmative intent detected. Moving to execution/confirmation phase.";
    } 
    // D. Handle Questions / Curiosities
    else if (
        msgLower.includes("how") || 
        msgLower.includes("what") || 
        msgLower.includes("?") || 
        msgLower.includes("why") ||
        msgLower.includes("price")
    ) {
        response.body = `I'll get those exact details for you, ${owner}. While I pull that up, I noticed peers in ${city} are seeing high engagement this week. Want to see your relative ranking?`;
        response.cta = "Reply YES";
        response.rationale = "User asked a question. Providing immediate value and pivoting to social proof.";
    } 
    // E. Default Acknowledgment
    else {
        response.body = `Got it. Let me process that for you, ${owner}. Is there anything else about ${bizName} I can help you with in the meantime?`;
        response.cta = "Reply YES";
        response.rationale = "General acknowledgment to maintain conversation flow.";
    }

    res.json(response);
};

module.exports = {
    reply
};