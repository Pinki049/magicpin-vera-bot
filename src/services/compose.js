/**
 * Deterministic Message Engine for Magicpin Vera
 * Optimized for Specificity, Category Fit, Merchant Fit, and Engagement levers.
 */
function compose(category, merchant, trigger, customer) {
    const kind = trigger.kind;
    const scope = trigger.scope;

    // --- Context Extraction ---
    const owner = merchant?.identity?.owner_first_name || "";
    const bizName = merchant?.identity?.name || "";
    const city = merchant?.identity?.city || "";
    const locality = merchant?.identity?.locality || "";
   const perf = merchant?.performance || {};
const peer = category?.peer_stats || {};
const sub = merchant?.subscription || {};
const payload = trigger?.payload || {};

// const views = views ?? "recent";
// const calls = calls ?? "recent";
// const ctr = ctr ?? "N/A";

// const peerCtr = peerCtr ?? "N/A";
// const peerRating = peerRating ?? "high";
    
    // --- Category Specifics ---
    const catSlug = category?.slug || "";
    const isDentist = catSlug === "dentists";
    const isPharma = catSlug === "pharmacies";
    const isRestaurant = catSlug === "restaurants";
    const prefix = isDentist ? `Dr. ${owner}` : owner;

    // --- Offer Resolution ---
    const merchantOffer = merchant?.offers?.find(o => o.status === "active");
    const catOffer = category?.offer_catalog?.[0];
    const bestOfferTitle = merchantOffer?.title || catOffer?.title || "our latest services";

    // --- Result Template ---
    const result = {
        body: "",
        cta: "none",
        send_as: scope === "customer" ? "merchant_on_behalf" : "vera",
        suppression_key: trigger.suppression_key || trigger.id,
        rationale: "",
        template_name: ""
    };

    // --- Logic Dispatcher ---
    switch (kind) {
        case "research_digest":
        case "regulation_change": {
            const item = category?.digest?.find(d => d.id === payload.top_item_id) || category?.digest?.[0];
            result.template_name = "vera_knowledge_digest_v1";
            result.body = `${prefix}, ${item?.title || "industry update"}. Based on your ${perf.views} views in ${locality}, this is highly relevant. Peer median CTR for ${catSlug} in ${city} is ${peer.avg_ctr}. Want me to pull the abstract + draft a summary for your profile? — ${item?.source || "Research"}`;
            result.cta = "Reply YES";
            result.rationale = `Leverages social proof (peer CTR ${peer.avg_ctr}) and authority (${item?.source}) to drive professional curiosity.`;
            break;
        }

        case "recall_due":
        case "chronic_refill_due": {
            const pName = customer?.identity?.name || "there";
            const slots = payload.available_slots?.map(s => s.label).join(" or ") || "";
            const meds = payload.molecule_list?.join(", ") || "";
            const interval = payload.last_service_date || "your last visit";
            
            result.template_name = isPharma ? "pharma_refill_v1" : "merchant_recall_v1";
            if (isPharma) {
                result.body = `Namaste, ${bizName} ${locality} here. Refill for ${meds} is due. We have your saved address in ${city}. ${bestOfferTitle} applied. Reply CONFIRM to dispatch today.`;
                result.cta = "Reply CONFIRM";
            } else {
                result.body = `Hi ${pName}, ${bizName} here. It's been a while since ${interval} — your ${payload.service_due || "checkup"} is due. Available in ${locality}: ${slots}. ${bestOfferTitle}. Reply 1 or 2 to book.`;
                result.cta = "Reply 1 or 2";
            }
            result.rationale = `Customer-facing personalization using ${pName} and specific ${locality} availability to minimize friction.`;
            break;
        }

        case "perf_dip": {
            const metric = payload.metric || "views";
            const dip = payload.delta_pct ? `${Math.abs(payload.delta_pct * 100)}%` : "";
            result.template_name = "vera_performance_dip_v1";
            result.body = `Hi ${owner}, noticed a ${dip} dip in ${metric} for ${bizName}. Your CTR of ${perf.ctr} is currently trailing the ${city} peer average of ${peer.avg_ctr}. We are missing out on potential footfall in ${locality}. Want me to optimize your Google posts to recover?`;
            result.cta = "Reply YES";
            result.rationale = `Loss aversion framing. Uses exact merchant CTR ${perf.ctr} vs peer average ${peer.avg_ctr} to justify action.`;
            break;
        }

        case "perf_spike": {
            const metric = payload.metric || "calls";
            const spike = payload?.delta_pct ? `${(payload.delta_pct * 100)}%` : "";
            result.template_name = "vera_performance_spike_v1";
            result.body = `Great momentum ${owner}! ${bizName} saw a ${spike} spike in ${metric} this week. Your ${perf.views} views are outperforming many in ${locality}. Should we turn this into a Google Ad to dominate ${city}? I have a 2-min setup ready.`;
            result.cta = "Reply YES";
            result.rationale = `Reciprocity lever. Highlights the ${spike} growth and ${perf.views} views to upsell performance tools.`;
            break;
        }

        case "renewal_due": {
            const days = payload.days_remaining || sub.days_remaining || "0";
            result.template_name = "vera_renewal_v1";
            result.body = `Hi ${owner}, your Vera ${sub.plan || "Pro"} plan expires in ${days} days. Your listing in ${locality} currently averages ${perf.views} views and ${perf.calls} calls. Don't lose this momentum against ${city} peers. Should I generate the renewal link?`;
            result.cta = "Reply YES";
            result.rationale = `Retention logic focusing on preserving ${perf.views} views and ${perf.calls} calls.`;
            break;
        }

        case "ipl_match_today":
        case "festival_upcoming": {
            const event = payload.match || payload.festival || "the event";
            const impact = isRestaurant ? "shift delivery volume" : "impact footfall";
            result.template_name = "vera_event_nudge_v1";
            result.body = `${owner}, ${event} in ${city} today! Events like this usually ${impact} in ${locality}. With your ${peer.avg_rating}★ rating, let's push: ${bestOfferTitle}. Want me to draft the ${isRestaurant ? "Swiggy banner" : "Google post"}? Takes 5 min.`;
            result.cta = "Reply YES";
            result.rationale = `Contextual relevance. Uses ${event} and ${peer.avg_rating} rating to externalize effort for the merchant.`;
            break;
        }

        case "competitor_opened": {
            const comp = payload.competitor_name || "A new business";
            const dist = payload.distance_km ? `${payload.distance_km}km` : "nearby";
            result.template_name = "vera_competitor_alert_v1";
            result.body = `${prefix}, ${comp} just opened ${dist} from ${bizName} in ${locality}. They are active in ${city}. Your current CTR is ${perf.ctr} while the peer average is ${peer.avg_ctr}. Want to protect your ${perf.views} views?`;
            result.cta = "Reply YES";
            result.rationale = `Competitive threat using proximity ${dist} and comparative CTR data to drive engagement.`;
            break;
        }

        //         case "milestone_reached": {
        //     const metric = payload.metric || "reviews";
        //     const current = payload.value_now || "";
        //     const target = payload.milestone_value || "";

        //     result.template_name = "vera_milestone_v1";
        //     result.body = `${owner}, you're at ${current} ${metric}. Only ${target - current} more to reach ${target}! A quick Google post asking happy customers for reviews could help you cross the milestone this week. Want me to draft it?`;
        //     result.cta = "Reply YES";
        //     result.rationale = "Encourages merchant using milestone proximity and review growth.";
        //     break;
        // }

        // case "review_theme_emerged": {
        //     const theme = payload.theme || "customer feedback";
        //     const count = payload.occurrences_30d || 0;

        //     result.template_name = "vera_review_theme_v1";
        //     result.body = `${owner}, I noticed ${count} recent reviews mentioning '${theme.replace(/_/g," ")}'. Addressing this now can improve future ratings. Want me to draft a professional response and improvement plan?`;
        //     result.cta = "Reply YES";
        //     result.rationale = "Highlights emerging review trend with actionable suggestion.";
        //     break;
        // }

        // case "active_planning_intent": {
        //     const topic = payload.intent_topic || "new campaign";

        //     result.template_name = "vera_planning_v1";
        //     result.body = `${owner}, based on your interest in ${topic.replace(/_/g," ")}, I've prepared a campaign outline tailored for ${bizName}. Want me to generate it now?`;
        //     result.cta = "Reply YES";
        //     result.rationale = "Continues an active merchant planning conversation.";
        //     break;
        // }

        // case "dormant_with_vera": {
        //     const days = payload.days_since_last_merchant_message || 0;

        //     result.template_name = "vera_dormant_v1";
        //     result.body = `Hi ${owner}, it's been ${days} days since we last worked together on ${bizName}. I found a few opportunities to improve your Google profile and attract more customers. Want a quick summary?`;
        //     result.cta = "Reply YES";
        //     result.rationale = "Re-engages dormant merchant with personalized opportunity.";
        //     break;
        // }

        //         case "winback_eligible": {
        //     const days = payload.days_since_expiry || 0;
        //     const lapsed = payload.lapsed_customers_added_since_expiry || 0;

        //     result.template_name = "vera_winback_v1";
        //     result.body = `Hi ${owner}, it's been ${days} days since your Vera plan expired. Around ${lapsed} customers have become inactive during this period. Renewing now can help bring them back with automated campaigns. Want me to generate the renewal link?`;
        //     result.cta = "Reply YES";
        //     result.rationale = "Encourages merchant renewal using customer win-back opportunity.";
        //     break;
        // }

        // case "seasonal_perf_dip": {
        //     const metric = payload.metric || "views";
        //     const dip = payload.delta_pct ? `${Math.abs(payload.delta_pct * 100)}%` : "";

        //     result.template_name = "vera_seasonal_dip_v1";
        //     result.body = `Hi ${owner}, your ${metric} dropped by ${dip} due to the current seasonal trend. This is common for ${catSlug}, but we can reduce the impact with fresh Google posts and offers. Want me to prepare one?`;
        //     result.cta = "Reply YES";
        //     result.rationale = "Differentiates seasonal performance changes from unexpected dips.";
        //     break;
        // }

        // case "customer_lapsed_hard": {
        //     const customerName = customer?.identity?.name || "there";
        //     const days = payload.days_since_last_visit || 0;
        //     const focus = payload.previous_focus || "your goals";

        //     result.template_name = "merchant_winback_customer_v1";
        //     result.body = `Hi ${customerName}, we haven't seen you in ${days} days. Last time you were working on ${focus.replace(/_/g," ")}. We'd love to help you continue your progress. Reply YES to book your next visit.`;
        //     result.cta = "Reply YES";
        //     result.rationale = "Personalized customer win-back based on previous engagement.";
        //     break;
        // }

        // case "trial_followup": {
        //     const customerName = customer?.identity?.name || "there";
        //     const slot = payload.next_session_options?.[0]?.label || "this week";

        //     result.template_name = "trial_followup_v1";
        //     result.body = `Hi ${customerName}, thanks for attending your trial session at ${bizName}. We'd love to welcome you back. Our next available session is ${slot}. Reply YES to reserve your spot.`;
        //     result.cta = "Reply YES";
        //     result.rationale = "Converts trial users into regular customers.";
        //     break;
        // }

        // case "wedding_package_followup": {
        //     const customerName = customer?.identity?.name || "there";
        //     const days = payload.days_to_wedding || "";

        //     result.template_name = "bridal_followup_v1";
        //     result.body = `Hi ${customerName}, your wedding is only ${days} days away. This is a great time to begin your recommended bridal skin and hair preparation plan. Shall I reserve your next appointment?`;
        //     result.cta = "Reply YES";
        //     result.rationale = "Wedding timeline reminder with personalized next step.";
        //     break;
        // }

        //         case "curious_ask_due": {
        //     result.template_name = "vera_curious_ask_v1";
        //     result.body = `Hi ${owner}, I noticed we haven't explored new growth ideas for ${bizName} lately. One question: which service is getting the highest demand this week? Your answer will help me suggest better campaigns.`;
        //     result.cta = "Reply YES";
        //     result.rationale = "Keeps merchants engaged by encouraging planning.";
        //     break;
        // }

        // case "category_seasonal": {
        //     const season = payload.season || "this season";
        //     const trends = payload.trends?.slice(0, 2).join(", ") || "seasonal demand";

        //     result.template_name = "vera_category_season_v1";
        //     result.body = `${owner}, demand trends for ${season.replace(/_/g, " ")} are changing. Products seeing increased demand include ${trends}. Want me to suggest a Google post highlighting these?`;
        //     result.cta = "Reply YES";
        //     result.rationale = "Uses category-wide seasonal demand trends.";
        //     break;
        // }

        // case "gbp_unverified": {
        //     const uplift = payload.estimated_uplift_pct
        //         ? `${payload.estimated_uplift_pct * 100}%`
        //         : "more";

        //     result.template_name = "vera_gbp_verify_v1";
        //     result.body = `Hi ${owner}, your Google Business Profile is still unverified. Completing verification could improve visibility by about ${uplift}. Shall I guide you through the verification steps?`;
        //     result.cta = "Reply YES";
        //     result.rationale = "Encourages GBP verification using estimated business impact.";
        //     break;
        // }

        // case "supply_alert": {
        //     const molecule = payload.molecule || "a medicine";

        //     result.template_name = "vera_supply_alert_v1";
        //     result.body = `${owner}, an important supply alert has been issued for ${molecule}. Please review affected inventory and notify customers if required. Would you like a summary of the affected batches?`;
        //     result.cta = "Reply YES";
        //     result.rationale = "Urgent pharmacy inventory notification.";
        //     break;
        // }

        // case "cde_opportunity": {
        //     const credits = payload.credits || "";

        //     result.template_name = "vera_cde_v1";
        //     result.body = `${prefix}, a new continuing education opportunity worth ${credits} credit(s) is available for your specialty. It's free for eligible members. Want me to share the registration details?`;
        //     result.cta = "Reply YES";
        //     result.rationale = "Professional development recommendation for healthcare merchants.";
        //     break;
        // }

        default: {
            result.template_name = "vera_generic_v1";
            result.body = `Hi ${owner}, reviewing ${bizName} in ${locality}. You have ${perf.views} views and ${perf.calls} calls this month. Your CTR is ${perf.ctr}. Should we highlight ${bestOfferTitle} to beat the ${city} average?`;
            result.cta = "Reply YES";
            result.rationale = `Fallback utilizing ${perf.views} views and ${perf.ctr} CTR for data-backed engagement.`;
        }
    }

    return result;
}

module.exports = compose;