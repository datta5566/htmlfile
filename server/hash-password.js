"use strict";
const crypto = require("node:crypto");
const readline = require("node:readline");
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.question("Enter the new login password (input is hidden by your terminal only if supported): ", (password) => {
  if (!password || password.length < 10) {
    console.error("Choose a password with at least 10 characters.");
    rl.close();
    process.exitCode = 1;
    return;
  }
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  console.log("\nSet this value as Render environment variable ADMIN_PASSWORD_HASH:\n");
  console.log("scrypt$" + salt.toString("hex") + "$" + hash.toString("hex"));
  rl.close();
});