import test from "node:test";
import assert from "node:assert/strict";
import {
  validEmail,
  validName,
  validPassword,
  validTargets,
  destination,
  permitted,
} from "../src/features/account/rules.ts";
test("only fixed destinations", () => {
  for (const path of [
    "//example.invalid",
    "https://example.invalid",
    "/login",
    "/%2F",
    "/settings?redirect=/",
    "/dashboard#x",
    null,
    ["/profile"],
  ])
    assert.equal(destination(path), "/dashboard");
  assert.equal(destination("/profile"), "/profile");
});
test("names, addresses and password bounds", () => {
  assert.ok(validName("ଛାତ୍ର") && validEmail("reader@example.invalid"));
  assert.ok(!validName(" ") && !validName("a\nb") && !validEmail("a@b"));
  assert.ok(
    !validPassword("x".repeat(11)) &&
      validPassword("x".repeat(12)) &&
      !validPassword("ଓ".repeat(25)),
  );
});
test("optional target UUIDs", () => {
  assert.ok(validTargets([]) && validTargets([crypto.randomUUID()]));
  assert.ok(!validTargets(["demo"]) && !validTargets("all"));
});
test("least privilege", () => {
  for (const role of ["student", "unknown"])
    assert.equal(permitted([role], "staff"), false);
  for (const role of ["translator", "support", "editor", "subject_expert"])
    assert.ok(permitted([role], "staff") && !permitted([role], "publish"));
  assert.ok(
    permitted(["admin"], "publish") && !permitted(["support"], "draft"),
  );
});
