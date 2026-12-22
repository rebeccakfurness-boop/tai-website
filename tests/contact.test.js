import test, { beforeEach, mock } from "node:test";
import assert from "node:assert/strict";
import { POST } from "../api/contact.js";

const good = { name: "Test Person", phone: "09 123 4567", email: "test@example.com", company: "Example Ltd", subject: "Hello", message: "", website: "", elapsed: "9000" };
const post = (fields = {}, headers = {}) =>
  POST(new Request("https://www.tai.co.nz/api/contact", {
    method: "POST",
    headers: { accept: "application/json", host: "www.tai.co.nz", origin: "https://www.tai.co.nz", ...headers },
    body: new URLSearchParams({ ...good, ...fields }),
  }));

let send;
beforeEach(() => {
  mock.restoreAll();
  mock.method(console, "error", () => {});
  send = mock.method(globalThis, "fetch", async () => new Response("{}"));
  process.env.RESEND_API_KEY = "test";
  process.env.CONTACT_FROM = "TAI website <website@tai.co.nz>";
  delete process.env.CONTACT_TO;
});

test("emails a valid enquiry, with replies going to the sender", async () => {
  assert.equal((await post()).status, 200);
  const mail = JSON.parse(send.mock.calls[0].arguments[1].body);
  assert.deepEqual(mail.to, ["jonathong@tai.co.nz"]);
  assert.equal(mail.reply_to, "test@example.com");
});
test("redirects to the thank-you page without JavaScript", async () => {
  const response = await post({ elapsed: "" }, { accept: "text/html" });
  assert.equal(response.status, 303);
  assert.equal(response.headers.get("location"), "/contact-us/thank-you/");
});
test("reports missing and invalid fields", async () => {
  const response = await post({ name: " ", email: "nope", phone: "abc" });
  assert.equal(response.status, 400);
  assert.deepEqual(Object.keys((await response.json()).errors).sort(), ["email", "name", "phone"]);
  assert.equal(send.mock.callCount(), 0);
});
test("blocks spam: hidden field, instant submit, many links, other sites", async () => {
  assert.equal((await post({ website: "x" })).status, 200);
  assert.equal((await post({ elapsed: "100" })).status, 429);
  assert.equal((await post({ message: "http://a http://b http://c http://d" })).status, 400);
  assert.equal((await post({}, { origin: "https://evil.example" })).status, 403);
  assert.equal(send.mock.callCount(), 0);
});
test("never claims success when the email fails or is not configured", async () => {
  send.mock.mockImplementation(async () => new Response("no", { status: 422 }));
  assert.equal((await post()).status, 502);
  delete process.env.RESEND_API_KEY;
  assert.equal((await post()).status, 500);
});
