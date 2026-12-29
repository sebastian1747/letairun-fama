import { test } from "node:test";
import assert from "node:assert/strict";
import { directReplyQuery, listsTweet } from "../skills/x-guard/direct-reply.mjs";

const OUT = "[2137540036291903672] @unknown ()\n@FAMA_letairun see 2137201999724830926\n---\n\n📊 1 tweets\n";

test("the query names the author, FAMA and the thread", () => {
  assert.equal(directReplyQuery("NaiBuilds", "2137201999724830926", "fama_letairun"),
    "from:NaiBuilds to:fama_letairun conversation_id:2137201999724830926");
});

test("finds the tweet by its result line, not by an id inside a text", () => {
  assert.equal(listsTweet(OUT, "2137540036291903672"), true);
  assert.equal(listsTweet(OUT, "2137201999724830926"), false);
  assert.equal(listsTweet("No tweets found.\n", "2137540036291903672"), false);
});

test("rejects a bad handle or thread id", () => {
  assert.throws(() => directReplyQuery("a OR from:b", "1", "fama_letairun"), /handle/);
  assert.throws(() => directReplyQuery("NaiBuilds", "abc", "fama_letairun"), /--thread/);
});
