# Data model (skeleton)

Entities, names only. Fields and database changes wait for Joy's permission (no live database changes without asking).

- parent: signs up, owns children
- child: pen name, rabbit avatar, owned by one parent
- work: a book or drawing made by a child; status: draft, in review, public, taken down
- review: AI first pass; flagged items go to human review. Checks: sexual content, violence, advertising (including ads disguised as books), contact details
- reader_note: preset encouraging sentences only; anonymous; shown on the public book page
- collaboration: created by a child; friends join through an invite; members only
- invite: from one child to one friend; the friend's parent signs up

Rules recorded in docs/website-architecture/STATUS.md take priority over this file.
