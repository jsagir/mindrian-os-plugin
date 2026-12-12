# Theo recipes in Desktop chat

Use this file only in chat without MindrianOS tools. When suggest_next or brain_ask is available, skip this file: those tool results carry the method material and its rules.

1. Act only when the person states what they want to get done. Map that to exactly one job tag from glossary_taxonomy with vocabulary job_tags, and say which job you chose. With no stated goal, offer no recipe.
2. Call theo_find_job with that one job tag, and the problem type when you know it.
3. Offer the first recipe it returns once in the conversation. When the person declines, do not offer it again.
4. On yes, call theo_method_step with that recipe_id and action view, and show one step.
5. For one warning, call theo_explain_method with the method name.
6. Show every step only when the person asks.
7. Call theo_search_sources only with method, never with the person's words.
8. Voice the result with the source phrases of the skill section "Sourced Claims from Theo in chat".
