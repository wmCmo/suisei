-- The agent function can now edit a form (PUT /agent/forms/<id>): its
-- markdown, title and whether it is published. Nothing else on the row.
-- Only adds.
grant update (doc, title, published) on public.forms to service_role;
