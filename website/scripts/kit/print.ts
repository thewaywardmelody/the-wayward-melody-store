// Open the print proof in the reader's own browser.
//
//   bun scripts/kit/print.ts --url http://localhost:1314/print/
//
// Deliberately does not drive a headless browser. The proof is printed with
// the browser's dialog and checked by eye for clipped text, at A4 and Letter.

const argv = process.argv.slice(2);
const index = argv.indexOf("--url");
const url = index === -1 ? "http://localhost:1314/print/" : argv[index + 1];

if (!/^https?:\/\//i.test(url)) {
  console.error("FAIL print — --url must be an http(s) URL.");
  process.exit(1);
}

console.log(`Opening ${url}`);
console.log("Print with the browser dialog (A4 and Letter) and check for clipped text.");
console.log("The automated gate cannot see the printed page; this check is manual.");

let command: string[];
if (process.platform === "win32") {
  command = ["cmd", "/c", "start", "", url];
} else if (process.platform === "darwin") {
  command = ["open", url];
} else {
  command = ["xdg-open", url];
}

const child = Bun.spawn(command, {
  stdin: "ignore",
  stdout: "ignore",
  stderr: "ignore",
});

const code = await child.exited;
if (code !== 0) {
  console.error(`Could not open a browser (exit ${code}). Open the URL by hand.`);
  process.exit(1);
}
