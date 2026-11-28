// Generated file. Do not edit by hand.
// Regenerate with: node ui/mos-face/scripts/face-jobs.cjs --write
// Source: lib/hmi/jtbd-taxonomy.json, the plugin's own list of jobs (id, one-line want, cues). The
// outcome of each job is the reviewed map of scripts/face-jobs.cjs. The check mode fails on drift.
// A job with shown false is never drawn on the panel (explore is the steady state, not a job).
export const JOBS = [
    {
        "id": "decide-pursue",
        "want": "decide if a venture / opportunity / approach is worth pursuing",
        "cues": [
            "should we pursue",
            "go / no-go",
            "is this worth",
            "kill it or keep it",
            "pivot",
            "double down"
        ],
        "outcome": "I can say go or no-go and write down my reason",
        "shown": true
    },
    {
        "id": "find-problem",
        "want": "find the problem worth solving (not the symptom, the root)",
        "cues": [
            "what's the real problem",
            "why are users",
            "wrong problem",
            "five whys",
            "root cause",
            "first principles"
        ],
        "outcome": "I know the real problem in a sentence I can test",
        "shown": true
    },
    {
        "id": "understand-market",
        "want": "understand the market for this idea - size, structure, dynamics",
        "cues": [
            "market size",
            "TAM SAM SOM",
            "competitors",
            "industry",
            "market dynamics",
            "Porter"
        ],
        "outcome": "I can say how big the market is and who else is in it",
        "shown": true
    },
    {
        "id": "find-bottleneck",
        "want": "find the lagging component (Hughes 1983 reverse salient) blocking progress",
        "cues": [
            "lagging",
            "stuck",
            "reverse salient",
            "blocking",
            "bottleneck",
            "what's slow",
            "what's holding us back"
        ],
        "outcome": "I know which part to fix first",
        "shown": true
    },
    {
        "id": "prepare-pitch",
        "want": "prepare for an investor / partner / customer meeting",
        "cues": [
            "investor",
            "pitch deck",
            "demo day",
            "fundraising",
            "meeting on Tuesday",
            "stakeholder review"
        ],
        "outcome": "I walk in with the story ready and the hard questions covered",
        "shown": true
    },
    {
        "id": "validate-idea",
        "want": "test if an idea / hypothesis / claim holds up under scrutiny",
        "cues": [
            "test if",
            "validate",
            "does this hold up",
            "stress-test",
            "challenge",
            "Devil's Advocate",
            "red team"
        ],
        "outcome": "I know what holds up, what does not and what I still need to find out",
        "shown": true
    },
    {
        "id": "compare-options",
        "want": "compare alternatives across criteria - choose between A/B/C",
        "cues": [
            "compare",
            "A vs B",
            "tradeoffs",
            "options",
            "alternatives",
            "scenarios",
            "decision matrix"
        ],
        "outcome": "I can choose between the options and say why",
        "shown": true
    },
    {
        "id": "connect-domains",
        "want": "find cross-domain analogues - what does this look like in another field",
        "cues": [
            "analogous",
            "similar to",
            "from another domain",
            "cross-domain",
            "biology of",
            "what's the equivalent in"
        ],
        "outcome": "I see what this looks like in another field and what that could teach me",
        "shown": true
    },
    {
        "id": "surface-contradiction",
        "want": "notice and resolve internal contradictions in the room",
        "cues": [
            "contradicts",
            "doesn't match",
            "earlier we said",
            "inconsistent",
            "this conflicts with",
            "challenge our own"
        ],
        "outcome": "I know which claims pull apart and which one I keep",
        "shown": true
    },
    {
        "id": "plan-execution",
        "want": "plan the next 90 days - milestones, owners, dates",
        "cues": [
            "plan",
            "next 90 days",
            "milestones",
            "roadmap",
            "what's next",
            "execution plan",
            "OKRs"
        ],
        "outcome": "I know the next 90 days, with owners and dates",
        "shown": true
    },
    {
        "id": "file-meeting",
        "want": "capture and route meeting intelligence into the room",
        "cues": [
            "transcript",
            "meeting",
            "Velma",
            "spoke with",
            "spoke to",
            "call yesterday"
        ],
        "outcome": "I can see what the meeting changes in my data room",
        "shown": true
    },
    {
        "id": "audit-room",
        "want": "audit Data Room health - gaps, drift, evidence tier, decision quality",
        "cues": [
            "is the room healthy",
            "audit",
            "drift",
            "what's missing",
            "gaps",
            "deep grade"
        ],
        "outcome": "I know where my data room is thin or out of step",
        "shown": true
    },
    {
        "id": "explore",
        "want": "no specific job - general thinking, talking, ranging",
        "cues": [],
        "outcome": "I notice what is worth following",
        "shown": false
    }
];
export const GOALS = [
    {
        "id": "audit-room",
        "label": "Audit Data Room health",
        "sentence": "When my room has grown and I am not sure it still holds together, I want to check it for gaps, drift, weak evidence and shaky decisions, so I can fix the weak spots before I build on them."
    },
    {
        "id": "build",
        "label": "Build or extend the room or the method surface itself",
        "sentence": "When my work needs a room or a method that does not exist yet, I want to create it, so I can work inside a structure that fits my venture."
    },
    {
        "id": "compare-options",
        "label": "Compare alternatives across criteria",
        "sentence": "When I have several options in front of me and must pick one, I want to compare them against the same criteria, so I can choose with the trade-offs in plain view."
    },
    {
        "id": "connect-domains",
        "label": "Find cross-domain analogues",
        "sentence": "When my thinking is stuck inside my own field, I want to find how other fields have solved a similar problem, so I can borrow a proven idea instead of starting from scratch."
    },
    {
        "id": "decide-pursue",
        "label": "Decide if a venture / opportunity / approach is worth pursuing.",
        "sentence": "When an opportunity is in front of me and pursuing it would cost me months, I want to judge whether it is worth pursuing, so I can commit to it or let it go with a clear reason."
    },
    {
        "id": "design-solution",
        "label": "Design the solution",
        "sentence": "When I know the need and must shape what to build, I want to design the solution and show how it meets that need, so I can commit to one design before I spend money building it."
    },
    {
        "id": "file-meeting",
        "label": "Capture and route meeting intelligence into the room.",
        "sentence": "When a meeting just ended and its insights sit only in my notes, I want to capture what was said and route it into the room, so I can keep that knowledge from getting lost."
    },
    {
        "id": "find-bottleneck",
        "label": "Find the lagging component",
        "sentence": "When progress stalls even though most parts of the venture move forward, I want to find the lagging part that holds the rest back, so I can put my effort where it unblocks the whole system."
    },
    {
        "id": "find-problem",
        "label": "Find the problem worth solving",
        "sentence": "When I see symptoms but am not sure what the real problem is, I want to dig past the symptoms to the root cause, so I can spend my effort on a problem worth solving."
    },
    {
        "id": "model-business",
        "label": "Model the business",
        "sentence": "When I have an idea but not yet a way to make it a business, I want to model how it creates, delivers and captures value, so I can see whether the business can stand on its own."
    },
    {
        "id": "model-finances",
        "label": "Hold the numbers",
        "sentence": "When I need to know whether the money side of my venture works, I want to lay out costs, revenue, funding and runway, so I can plan how long the money lasts and what it must pay for."
    },
    {
        "id": "navigate",
        "label": "Steer the conversation",
        "sentence": "When the conversation drifts or an earlier thought goes stale, I want to steer my thinking partner back by changing its stance or pulling from the room memory, so I can get back on a useful track."
    },
    {
        "id": "plan-execution",
        "label": "Plan the next 90 days",
        "sentence": "When I know what comes next but not who does it or by when, I want to plan the next three months with milestones, owners and dates, so I can turn the plan into work that gets done."
    },
    {
        "id": "prepare-pitch",
        "label": "Prepare for an investor / partner / customer meeting.",
        "sentence": "When a meeting with an investor, a partner or a customer is coming up, I want to prepare what I will say and what they will ask, so I can walk in ready and leave with a next step."
    },
    {
        "id": "protect-assets",
        "label": "Protect what is ours",
        "sentence": "When my venture holds ideas, rights or know-how that others could copy, I want to protect my intellectual property and my defensibility, so I can keep the value I create as mine."
    },
    {
        "id": "surface-contradiction",
        "label": "Notice and resolve internal contradictions in the room.",
        "sentence": "When parts of my room say things that do not agree, I want to notice the contradictions and resolve them, so I can trust what the room tells me."
    },
    {
        "id": "temporal-correction",
        "label": "Correct the room's reference date when the known date and the recorded date disagree.",
        "sentence": "When the date I know and the date my room recorded disagree, I want to correct the reference date of the room, so I can read every entry against the right point in time."
    },
    {
        "id": "understand-market",
        "label": "Understand the market for this idea",
        "sentence": "When I have an idea and do not yet know the market around it, I want to learn the size, structure and dynamics of that market, so I can judge whether the market can carry my idea."
    },
    {
        "id": "validate-idea",
        "label": "Test if an idea / hypothesis / claim holds up under scrutiny.",
        "sentence": "When I hold an idea, a hypothesis or a claim that I have not tested, I want to test whether it holds up under scrutiny, so I can build on evidence instead of hope."
    }
];
