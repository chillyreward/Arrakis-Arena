import type { Lesson, Path } from "./types";
import { code, order, quiz, read, type } from "./dsl";

/** CMT 209 Web Development, plus the HTML and CSS and JavaScript tracks. */
const L: Lesson[] = [
  {
    id: "web-1", title: "How a page arrives", blurb: "HTTP requests, responses and status codes.",
    steps: [
      read("Request and response", "Typing a URL makes the browser look up the server's address (**DNS**), open a connection (usually **TLS** for https), and send an **HTTP request**: a method, a path, headers and sometimes a body. The server sends back a **response**: a status code, headers and a body (HTML, JSON, an image). Every image, script and stylesheet on the page is another request.\n\nHTTP is **stateless**: each request stands alone. Logins work because the server sets a **cookie** that the browser sends back with later requests.", { code: [code("http", `
GET /games/reversi HTTP/1.1
Host: arrakis-arena.vercel.app
Accept: text/html

HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Cache-Control: public, max-age=0, must-revalidate

<!DOCTYPE html>...`, "A request, then its response")] }),
      quiz("Which status code means 'not found'?", ["404", "200", "301", "500"], 0, "4xx codes are client errors; 404 means nothing is at that path. 200 is success, 301 a permanent redirect, 500 a server error.", undefined, true),
      quiz("A login form should send the password with which method?", ["POST", "GET", "HEAD", "Either, it does not matter"], 0, "GET puts form data in the URL, which ends up in history, logs and referrer headers. POST sends it in the body (and https encrypts it in transit)."),
      quiz("What makes a user stay logged in across requests if HTTP is stateless?", ["A cookie (or token) the browser sends with each request", "The TCP connection stays open forever", "The server remembers the IP address", "The HTML page stores the password"], 0, "The server issues a session cookie or token after login; later requests carry it."),
      type("Which status code range means 'server error'? Type like 5xx.", ["5xx", "500s", "5XX"], "5xx codes are server errors: the request may be fine, but the server failed.", ["Starts with 5."]),
    ],
  },
  {
    id: "web-2", title: "HTML that means something", blurb: "Semantic elements, forms, and accessibility.",
    steps: [
      read("Semantics", "HTML describes **what things are**, not how they look. Use `<header>`, `<nav>`, `<main>`, `<article>`, `<section>`, `<footer>`, `<button>`, `<a>` for what they mean. Screen readers, search engines and keyboard users depend on it. A `<div onclick>` is not a button: it cannot be focused with Tab or pressed with Enter unless you rebuild all that by hand.\n\nEvery input needs a **label** linked by `for` and `id`. Every meaningful image needs **alt** text (and decorative ones `alt=\"\"`). Headings go in order, h1 then h2, without skipping levels for style.", { code: [code("html", `
<form action="/login" method="post">
  <label for="email">Email</label>
  <input id="email" name="email" type="email" autocomplete="email" required>
  <label for="pw">Password</label>
  <input id="pw" name="password" type="password" autocomplete="current-password" required>
  <button type="submit">Log in</button>
</form>`, "A form a screen reader can read and a password manager can fill")] }),
      quiz("Why use <button> rather than <div onclick>?", ["A button is focusable, works with Enter and Space, and is announced as a button", "Divs cannot be styled", "Buttons load faster", "Divs cannot have click handlers"], 0, "Native elements bring keyboard and assistive-technology behaviour for free.", undefined, true),
      quiz("What alt text should a purely decorative image have?", ["alt=\"\" (empty)", "alt=\"image\"", "No alt attribute at all", "alt=\"decorative image\""], 0, "An empty alt tells screen readers to skip it. A missing alt makes many read out the file name."),
      quiz("A text input has a placeholder 'Email' but no label. What is wrong?", ["The placeholder disappears when typing and is not a reliable accessible name", "Nothing, placeholders are labels", "Inputs cannot have placeholders", "It breaks the form submission"], 0, "Use a visible <label>; placeholders are hints at most."),
    ],
  },
  {
    id: "web-3", title: "The cascade and the box", blurb: "Specificity, inheritance, and how wide a box really is.",
    steps: [
      read("Which rule wins", "When several rules set the same property on an element, CSS decides by: **origin and importance**, then **cascade layers**, then **specificity**, then **order** (later wins). Specificity counts (IDs, classes and attributes and pseudo-classes, elements and pseudo-elements). Compare left to right: one ID beats any number of classes.\n\n`#nav a` is (1, 0, 1). `.menu .item a` is (0, 2, 1). The first wins, whatever the order."),
      quiz("Which selector is more specific: `.card p.title` or `#main p`?", ["#main p", ".card p.title", "They are equal", "Whichever comes last"], 0, "#main p is (1, 0, 1); .card p.title is (0, 2, 1). The ID column decides.", ["Count IDs first."], true),
      read("The box model", "Every element is a box: **content**, then **padding**, then **border**, then **margin**. By default (`box-sizing: content-box`) `width` sets only the content, so padding and border are added on top. With `box-sizing: border-box`, `width` includes padding and border, which is why nearly every stylesheet sets it on all elements."),
      quiz("width: 200px; padding: 20px; border: 1px solid. With content-box, how wide is the box on screen (excluding margin)?", ["242px", "200px", "220px", "240px"], 0, "200 + 20 + 20 + 1 + 1 = 242.", undefined, true),
      quiz("Same rule with box-sizing: border-box?", ["200px", "242px", "158px", "222px"], 0, "Border-box makes width include padding and border, so the content shrinks to 158px and the box stays 200px."),
      quiz("When should you reach for Grid instead of Flexbox?", ["When you lay out in two dimensions, rows and columns together", "Never, Flexbox does everything", "Only for tables", "When you need animations"], 0, "Flexbox distributes items along one axis; Grid controls rows and columns at once. Many layouts use both: Grid for the page, Flexbox inside components."),
    ],
  },
  {
    id: "web-4", title: "JavaScript's event loop", blurb: "Why setTimeout(0) runs after a promise.",
    steps: [
      read("One thread, three queues", "JavaScript in a page runs on **one thread**. Code runs to completion on the **call stack**. When it finishes, the engine first runs **all microtasks** (promise callbacks, `await` continuations, `queueMicrotask`), then **one task** from the task queue (timers, events, messages), then microtasks again, and so on. Rendering happens between tasks. A long synchronous loop freezes the page because nothing else can run until it ends; heavy work belongs in a **Web Worker**, as Arena's Reversi engine does.", { code: [code("js", `
console.log("A");
setTimeout(() => console.log("B"), 0);
Promise.resolve().then(() => console.log("C"));
console.log("D");`, "What order does this print?")] }),
      quiz("In what order does the snippet print?", ["A D C B", "A B C D", "A C D B", "A D B C"], 0, "A and D run synchronously. Then microtasks: C. Then the timer task: B.", ["Synchronous first, then microtasks, then tasks."], true),
      quiz("A click handler runs a loop that takes 3 seconds. What happens to the page?", ["It freezes: no rendering or other events until the loop ends", "It keeps animating smoothly", "The browser runs it on another thread automatically", "The loop is paused for clicks"], 0, "One thread. Split the work, or move it to a Web Worker."),
      order("Order one turn of the event loop after the stack empties.", ["run all microtasks", "render if needed", "run one task", "run all microtasks again"], "Microtasks drain completely before the browser renders or takes the next task.", ["Promises jump the queue."]),
      quiz("What does `await` do inside an async function?", ["Pauses that function until the promise settles, letting other code run meanwhile", "Blocks the whole page until the promise settles", "Runs the promise on another thread", "Turns the promise into a callback"], 0, "The rest of the function becomes a microtask continuation. The thread is free in between."),
    ],
  },
  {
    id: "web-5", title: "Security basics", blurb: "Injection, XSS and CSRF, and the habits that stop them.",
    steps: [
      read("Three classic holes", "**SQL injection**: building SQL by gluing in user input lets an attacker change the query. Fix: **parameterised queries** (prepared statements), always. **Cross-site scripting (XSS)**: putting user text into a page as HTML lets an attacker run script in other users' browsers. Fix: escape output (React does this for text by default), never use innerHTML with user data, add a Content-Security-Policy. **Cross-site request forgery (CSRF)**: another site makes the victim's browser send a request with their cookies. Fix: SameSite cookies and CSRF tokens on state-changing forms.\n\nAnd store passwords with a slow, salted hash (bcrypt, Argon2), never plain or with a fast hash like SHA-256 alone.", { code: [code("php", `
// Vulnerable: the input becomes part of the SQL
$db->query("SELECT * FROM users WHERE email = '$email'");

// Safe: the input is sent separately as data
$stmt = $db->prepare("SELECT * FROM users WHERE email = ?");
$stmt->execute([$email]);`, "PHP with PDO: the same query, unsafe and safe")] }),
      quiz("Which fix actually prevents SQL injection?", ["Parameterised queries", "Hiding the error messages", "Checking the input length", "Using POST instead of GET"], 0, "Only parameters guarantee input is treated as data, never as SQL.", undefined, true),
      quiz("Why hash passwords with bcrypt or Argon2 rather than SHA-256?", ["They are deliberately slow and salted, so guessing leaked hashes is expensive", "SHA-256 is reversible", "bcrypt encrypts the password so it can be recovered", "They make passwords shorter"], 0, "Fast hashes let attackers try billions of guesses per second. Slow, salted hashes cut that by orders of magnitude, and salts defeat precomputed tables."),
      quiz("A comment box shows user text with element.innerHTML = comment. What is the risk?", ["Stored XSS: a comment containing script or event-handler HTML runs in every reader's browser", "SQL injection", "CSRF", "None, browsers block it"], 0, "Use textContent, or a framework that escapes by default."),
    ],
  },
];

export const WEB_PATH: Path = { id: "web", name: "The web", tagline: "CMT 209 with the HTML, CSS and JavaScript tracks: HTTP, semantics, the cascade, the event loop, security.", lessons: L };
