-- Enforce that every like targets exactly one post OR one comment.
ALTER TABLE "Like"
ADD CONSTRAINT "Like_single_target_check"
CHECK (
  (("postId" IS NOT NULL) AND ("commentId" IS NULL))
  OR
  (("postId" IS NULL) AND ("commentId" IS NOT NULL))
);
