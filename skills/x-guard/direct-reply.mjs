/**
 * Proof that a post is a direct reply to FAMA: X's own search has to return it.
 * Used by guard.mjs for `reply … --replied-to-me` (a further reply in a thread).
 */

/**
 * Search query that only matches direct replies to FAMA by one author in one thread.
 *
 * @param {string} author - Handle of the person, without @.
 * @param {string} threadId - Root tweet id of the conversation.
 * @param {string} ownHandle - FAMA's handle.
 * @returns {string} Query for X's recent search (last 7 days).
 */
export function directReplyQuery(author, threadId, ownHandle) {
  if (!/^\w{1,15}$/.test(author)) throw new Error(`not a valid handle: ${author}`);
  if (!/^\d{1,25}$/.test(String(threadId))) throw new Error("--thread must be the root tweet id (digits)");
  return `from:${author} to:${ownHandle} conversation_id:${threadId}`;
}

/**
 * Whether Kolibri's search output lists a tweet ("[<id>] @author …" at the start of a line).
 *
 * @param {string} output - Stdout of `kolibri.mjs search`.
 * @param {string} tweetId - Tweet id to look for.
 * @returns {boolean} True if the tweet is in the results.
 */
export function listsTweet(output, tweetId) {
  return output.split("\n").some((line) => line.startsWith(`[${tweetId}] @`));
}
